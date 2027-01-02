"""Build preparation tasks and clarification priorities from evaluated catalogue rules."""
from app.catalogue import CATALOGUE, SCHEMES
from app.schemas.journey import JourneyInput
from app.services.document_graph import preparation_order
from app.services.journey import TYPED_QUESTIONS, evaluate
from app.services.rule_engine import Status


def preparation_plan(profile: JourneyInput, slugs: list[str], unresolved: bool = False) -> dict:
    tasks = {}
    questions = {}
    edges = []

    def ask(field: str, prompt: str, slug: str, check: str):
        if field in profile.unsure_fields:
            return
        item = questions.setdefault(field, {"field": field, "prompt": prompt, "schemes": [], "rules": []})
        if slug not in item["schemes"]:
            item["schemes"].append(slug)
        item["rules"].append(check)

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
            if key in result.conditional_documents:
                condition = doc["appliesWhen"]
                field = condition["field"]
                prompt = condition.get("question") or TYPED_QUESTIONS.get(field)
                if prompt:
                    ask(field, prompt, slug, f"{result.scheme_version_id}:{key}")
            for edge in scheme.get("verifiedEdges", []):
                if edge["target"] == key and edge["verification_status"] == "VERIFIED" and edge.get("source_document_id"):
                    if edge["prerequisite"] not in task["prerequisites"]:
                        task["prerequisites"].append(edge["prerequisite"])
                        edges.append(edge)
        rules = {rule["code"]: rule for rule in scheme["eligibilityCriteria"]}
        for row in result.results:
            raw = rules[row.code]
            if row.status == Status.UNKNOWN and row.follow_up_field and row.follow_up:
                ask(row.follow_up_field, row.follow_up, slug, row.rule_id)
            if row.status == Status.NEEDS_EVIDENCE and raw.get("evidence") in tasks:
                tasks[raw["evidence"]]["checks"].append(row.rule_id)
    for task in tasks.values():
        task["unresolved_requirements"] = (len(task["required_by"]) + len(task["conditional_for"]) +
                                           len(task["checks"])) if task["status"] != "AVAILABLE" else 0
    priority = sorted(tasks, key=lambda key: (-tasks[key]["unresolved_requirements"], tasks[key]["name"]))
    return {
        "tasks": [tasks[key] for key in preparation_order(priority, edges)],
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
