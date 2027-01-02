"""Five fictional teaching examples, plus measured synthetic catalogue regressions."""

from app.catalogue import FOLLOW_UP_KEYS, SCHEMES
from app.schemas.journey import JourneyInput
from app.services.demo_profiles import CHECKLISTS, PROFILES, passing_profile
from app.services.document_graph import preparation_order
from app.services.journey import evaluate
from app.services.rule_engine import Predicate, Rule, Status, aggregate

DEMO_DOCUMENTS = {
    "profile": "Sample residence statement",
    "proof": "Sample residence certificate",
}
DEMO_RULE = Rule(Predicate("resident", "is_true"), evidence="residence_certificate")
CASES = (
    ("complete", "Complete answers", True, "AVAILABLE", False, Status.PASS, "READY_FOR_OFFICIAL_HANDOVER"),
    ("different", "Condition does not match", False, None, False, Status.FAIL, "NOT_A_MATCH_BASED_ON_KNOWN_FACTS"),
    ("incomplete", "Answer is missing", None, None, False, Status.UNKNOWN, "MORE_INFORMATION_REQUIRED"),
    ("proof", "Proof is missing", True, None, False, Status.NEEDS_EVIDENCE, "MORE_INFORMATION_REQUIRED"),
    ("conflict", "Two records disagree", True, "AVAILABLE", True, Status.MANUAL_REVIEW, "MANUAL_REVIEW_REQUIRED"),
)
NEXT = {
    Status.PASS: "The sample checklist is complete.",
    Status.FAIL: "Review the sample residence answer before proceeding.",
    Status.UNKNOWN: "Does the sample applicant live in the district?",
    Status.NEEDS_EVIDENCE: "Is the sample residence certificate available?",
    Status.MANUAL_REVIEW: "The sample profile says yes and the comparison record says no. Ask the applicant to review both records.",
}


def catalogue_metrics() -> dict:
    matches = handled = listed = expected_count = 0
    ordered = True
    for slug, (_, _, mismatch) in PROFILES.items():
        scheme = SCHEMES[slug]
        profile = passing_profile(slug)
        match = evaluate(scheme, JourneyInput(**profile), False)
        matches += match.candidate_status == "POTENTIAL_MATCH"
        expected = [f"doc-{key}" for key in CHECKLISTS[slug].split()]
        expected_count += len(expected)
        listed += len(set(expected).intersection(match.ordered_documents))
        ordered &= match.ordered_documents == expected and not match.conditional_documents

        # Change one labelled fact, then withhold that same fact.
        (field, value), = mismatch.items()
        answers = profile["answers"] if field in FOLLOW_UP_KEYS else profile
        answers[field] = value
        failed = evaluate(scheme, JourneyInput(**profile), False)
        matches += failed.candidate_status == "NOT_A_MATCH_BASED_ON_KNOWN_FACTS"
        del answers[field]
        partial = evaluate(scheme, JourneyInput(**profile), False)
        handled += partial.candidate_status == "MORE_INFORMATION_REQUIRED" and any(
            row.status == Status.UNKNOWN and row.follow_up_field == field and row.follow_up
            for row in partial.results
        )

    slug = "mh-sanjay-gandhi"
    conflict = evaluate(SCHEMES[slug], JourneyInput(**passing_profile(slug)), True)
    handled += (
        conflict.candidate_status == "MANUAL_REVIEW"
        and conflict.aggregate_status == "MANUAL_REVIEW_REQUIRED"
        and any(row.status == Status.MANUAL_REVIEW and row.follow_up_field == "annualHouseholdIncome" and row.follow_up
                for row in conflict.results)
    )
    return {
        "eligibility_accuracy": {"passed": matches, "total": len(PROFILES) * 2},
        "checklist_completeness": {"passed": listed, "total": expected_count, "order_passed": ordered},
        "uncertainty_handling": {"passed": handled, "total": len(PROFILES) + 1},
    }


def run_demo_exercise() -> dict:
    # This checked dependency and the rule below belong only to a fictional test exercise.
    edges = [{"prerequisite": "profile", "target": "proof",
              "verification_status": "VERIFIED", "source_document_id": "synthetic-exercise-v1"}]
    order = preparation_order(list(DEMO_DOCUMENTS), edges)
    scenarios = []
    for key, label, resident, evidence, conflict, expected_status, expected_outcome in CASES:
        facts = {"resident": resident, "residence_certificate": evidence}
        status = DEMO_RULE.check(facts, {"resident"} if conflict else set())
        docs_ready = resident is not None and evidence == "AVAILABLE" and not conflict
        outcome = aggregate("VERIFIED", [status], conflicts=conflict, documents_ready=docs_ready)
        scenarios.append({
            "id": key, "label": label, "status": status, "expected_status": expected_status,
            "outcome": outcome, "expected_outcome": expected_outcome, "next": NEXT[status],
            "facts": facts,
            "documents": [
                {"name": DEMO_DOCUMENTS[item], "available": resident is not None and not conflict
                 if item == "profile" else evidence == "AVAILABLE"}
                for item in order
            ],
        })

    return {"scenarios": scenarios, **catalogue_metrics()}
