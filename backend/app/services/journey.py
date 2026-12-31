"""Evaluate published screening conditions separately from official decision readiness."""

from datetime import UTC, datetime

from app.catalogue import CATALOGUE
from app.schemas.journey import JourneyInput, RuleResult, SchemeEvaluation
from app.services.document_graph import preparation_order
from app.services.rule_engine import Predicate, Rule, Status, aggregate

DISCLAIMER = (
    "NagrikSetu is an independent informational guide and is not affiliated with or endorsed "
    "by any government. Only the official authority determines eligibility, receives applications, "
    "and approves benefits."
)


def predicate(condition: dict) -> Predicate:
    return Predicate(condition["field"], condition["operator"], condition.get("value"))


def load_rule(raw: dict) -> Rule:
    return Rule(
        Predicate(raw["fieldKey"], raw["operator"], raw.get("value")),
        predicate(raw["appliesWhen"]) if raw.get("appliesWhen") else None,
        raw.get("evidence"),
        Status(raw.get("missingStatus", "UNKNOWN")),
    )


RULES = {
    scheme["slug"]: [(raw, load_rule(raw)) for raw in scheme["eligibilityCriteria"]]
    for scheme in CATALOGUE
}

TYPED_PROMPTS = {
    "ageYears": "How old is the applicant in completed years?",
    "state": "Which state does the applicant live in?",
    "categoryGroup": "What is the applicant’s social category?",
    "annualHouseholdIncome": "What is the household’s total annual income in rupees?",
    "parentAnnualIncome": "What is the parent or guardian’s annual income in rupees?",
}

TYPED_QUESTIONS = {
    "ageYears": "How old is the applicant in completed years?",
    "state": "Does the applicant live in Maharashtra or another state?",
    "categoryGroup": "What is the applicant’s social category?",
    "annualHouseholdIncome": "What is the annual household income?",
    "parentAnnualIncome": "What is the annual parent or guardian income?",
}

EXPLANATIONS = {
    Status.PASS: "Your answer meets this condition.",
    Status.FAIL: "Your answer falls outside this condition.",
    Status.UNKNOWN: "We need another answer to check this.",
    Status.NEEDS_EVIDENCE: "Your answer fits. The supporting record is still pending.",
    Status.MANUAL_REVIEW: "Check this condition with the issuing authority.",
    Status.NOT_APPLICABLE: "This check does not apply to your answers.",
}


def screening(results: list[RuleResult]) -> tuple[str, str]:
    """Explain what the answers indicate. Document readiness is a separate question."""
    for status, code, description in (
        (Status.FAIL, "NOT_A_MATCH_BASED_ON_KNOWN_FACTS", "Does not meet"),
        (Status.MANUAL_REVIEW, "MANUAL_REVIEW", "Needs confirmation"),
        (Status.UNKNOWN, "MORE_INFORMATION_REQUIRED", "Still to check"),
    ):
        remaining = [row for row in results if row.status == status]
        if remaining:
            first, *rest = remaining
            suffix = f" and {len(rest)} more" if rest else ""
            return code, f"{description} — {first.label}{suffix}."
    return "POTENTIAL_MATCH", "Your answers fit the listed checks. The authority makes the final decision."


def documents(scheme: dict, facts: dict) -> tuple[list[str], list[str], bool]:
    applicable, conditional = [], []
    for doc in scheme["requiredDocuments"]:
        condition = doc.get("appliesWhen")
        applies = predicate(condition).check(facts) if condition else Status.PASS
        if applies is Status.FAIL:
            continue
        applicable.append(doc["id"])
        if applies is not Status.PASS:
            conditional.append(doc["id"])
    ready = not conditional and all(facts.get(doc_id) == "AVAILABLE" for doc_id in applicable)
    return preparation_order(applicable, scheme.get("verifiedEdges", [])), conditional, ready


def evaluate(scheme: dict, profile: JourneyInput, unresolved: bool) -> SchemeEvaluation:
    facts = {**profile.model_dump(), **profile.answers, **profile.document_states}
    sources = {ref["sourceId"]: ref for ref in scheme["sourceReferences"]}
    version_id = f'{scheme["slug"]}:{scheme["versionLabel"]}'
    evaluated_at = datetime.now(UTC)
    conflicts = {"annualHouseholdIncome"} if unresolved else set()
    results = []
    for raw, rule in RULES[scheme["slug"]]:
        field = rule.predicate.field
        answers = facts
        if raw.get("incomeBasis") == "parent":
            answers = {**facts, field: profile.parentAnnualIncome}
            status = rule.check(answers, conflicts - {field})
        else:
            status = rule.check(answers, conflicts)
        trigger_unknown = rule.applies_when and rule.applies_when.check(answers) is Status.UNKNOWN
        label = raw["label"]
        snapshot = {field: answers.get(field)}
        if rule.evidence:
            snapshot[rule.evidence] = facts.get(rule.evidence)
        if isinstance(rule.applies_when, Predicate):
            trigger = rule.applies_when.field
            snapshot[trigger] = facts.get(trigger)
        if status in {Status.PASS, Status.FAIL, Status.NEEDS_EVIDENCE} and answers.get(field) in raw.get("reviewValues", []):
            status = Status.MANUAL_REVIEW
        explanation = EXPLANATIONS[status]
        if status is Status.MANUAL_REVIEW and field in conflicts:
            explanation = "The income records disagree. Resolve the conflict before relying on this check."
        question_field = "parentAnnualIncome" if raw.get("incomeBasis") == "parent" else field
        if trigger_unknown:
            question_field = raw["appliesWhen"]["field"]
        field_for_question = "parentAnnualIncome" if raw.get("incomeBasis") == "parent" else field
        prompt = raw["appliesWhen"].get("question") if trigger_unknown else raw.get("question")
        prompt = prompt or TYPED_QUESTIONS.get(field_for_question)
        prompt = prompt or TYPED_PROMPTS.get(question_field)
        source = sources[raw["sourceRef"]]
        results.append(RuleResult(
            rule_id=f'{version_id}:{raw["code"]}', scheme_version_id=version_id,
            source_document_id=source["sourceId"], code=raw["code"], label=label,
            expected_condition=raw["expectedCondition"], status=status, input_snapshot=snapshot,
            explanation=explanation, source_url=source["officialUrl"],
            follow_up_field=question_field if status is Status.UNKNOWN else None,
            follow_up=(prompt or f"Check {label.lower()}.") if status is Status.UNKNOWN else None,
            evaluated_at=evaluated_at,
        ))
    ordered, conditional, ready = documents(scheme, facts)
    outcome = aggregate(
        scheme["verificationStatus"], [row.status for row in results],
        conflicts=unresolved, documents_ready=ready,
    )
    candidate, reason = screening(results)
    return SchemeEvaluation(
        scheme_slug=scheme["slug"], scheme_version_id=version_id, review_status=scheme["verificationStatus"],
        aggregate_status=outcome, candidate_status=candidate, reason=reason, results=results,
        ordered_documents=ordered, conditional_documents=conditional, documents_ready=ready,
    )
