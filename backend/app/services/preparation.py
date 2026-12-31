"""Build preparation tasks and clarification priorities from evaluated catalogue rules."""
from collections import defaultdict

from app.catalogue import CATALOGUE, SCHEMES
from app.schemas.journey import JourneyInput
from app.services.journey import evaluate
from app.services.rule_engine import Status


def preparation_plan(profile: JourneyInput, slugs: list[str], unresolved: bool = False) -> dict:
    tasks = {}
    questions = {}
    for slug in dict.fromkeys(slugs):
        scheme = SCHEMES[slug]
        result = evaluate(scheme, profile, unresolved)
        docs = {doc["id"]: doc for doc in scheme["requiredDocuments"]}
        for key in result.ordered_documents:
            doc = docs[key]
            task = tasks.setdefault(key, {
                "id": key, "name": doc["name"], "issuer": doc["issuingAuthority"],
                "guidance": doc["whyNeeded"], "status": profile.document_states.get(key, "NOT_REQUESTED"),
                "required_by": [], "conditional_for": [], "prerequisites": [], "checks": [],
            })
            task["conditional_for" if key in result.conditional_documents else "required_by"].append(slug)
            for edge in scheme.get("verifiedEdges", []):
                if edge["target"] == key and edge["verification_status"] == "VERIFIED" and edge.get("source_document_id"):
                    if edge["prerequisite"] not in task["prerequisites"]:
                        task["prerequisites"].append(edge["prerequisite"])
        rules = {rule["code"]: rule for rule in scheme["eligibilityCriteria"]}
        for row in result.results:
            raw = rules[row.code]
            if row.status != Status.UNKNOWN:
                continue
            condition = raw.get("appliesWhen")
            field = condition["field"] if condition and condition["field"] in row.input_snapshot and row.input_snapshot[condition["field"]] is None else (
                "parentAnnualIncome" if raw.get("incomeBasis") == "parent" else raw["fieldKey"]
            )
            if field in profile.unsure_fields:
                continue
            prompt = row.follow_up
            if not prompt:
                continue
            item = questions.setdefault(field, {"field": field, "prompt": prompt, "schemes": [], "rules": []})
            if slug not in item["schemes"]:
                item["schemes"].append(slug)
            item["rules"].append(row.rule_id)
        for row in result.results:
            raw = rules[row.code]
            if row.status == Status.NEEDS_EVIDENCE and raw.get("evidence") in tasks:
                tasks[raw["evidence"]]["checks"].append(row.rule_id)
    for task in tasks.values():
        task["unresolved_requirements"] = (len(task["required_by"]) + len(task["conditional_for"]) +
                                           len(task["checks"])) if task["status"] != "AVAILABLE" else 0
    return {
        "tasks": sorted(tasks.values(), key=lambda t: (-t["unresolved_requirements"], t["name"])),
        "questions": sorted(questions.values(), key=lambda q: (-len(q["rules"]), q["field"])),
    }


def replay_delta(previous: dict, current: dict, was_open: bool, is_open: bool) -> dict | None:
    if not previous:
        return None
    before, after = JourneyInput.model_validate(previous), JourneyInput.model_validate(current)
    answers = []
    for key in sorted(set(previous) | set(current)):
        if key in {"language", "actor_mode", "consent_flag", "conflict_sample", "answers", "document_states"}:
            continue
        if previous.get(key) != current.get(key):
            answers.append({"field": key, "before": previous.get(key), "after": current.get(key)})
    for group in ("answers", "document_states"):
        for key in sorted(set(previous.get(group, {})) | set(current.get(group, {}))):
            a, b = previous.get(group, {}).get(key), current.get(group, {}).get(key)
            if a != b:
                answers.append({"field": key, "before": a, "after": b})
    if was_open != is_open:
        answers.append({"field": "income_conflict", "before": was_open, "after": is_open})
    if not answers:
        return None
    changes = []
    for scheme in CATALOGUE:
        old, new = evaluate(scheme, before, was_open), evaluate(scheme, after, is_open)
        criteria = [{"code": b.code, "label": b.label, "source": b.source_document_id,
                     "before": a.status.value, "after": b.status.value}
                    for a, b in zip(old.results, new.results, strict=True)
                    if a.status != b.status or a.input_snapshot != b.input_snapshot]
        if criteria or old.aggregate_status != new.aggregate_status:
            changes.append({"slug": new.scheme_slug, "version": new.scheme_version_id,
                            "before": old.candidate_status, "after": new.candidate_status,
                            "readiness_before": old.aggregate_status, "readiness_after": new.aggregate_status,
                            "criteria": criteria})
    return {"answers": answers, "changes": changes}
