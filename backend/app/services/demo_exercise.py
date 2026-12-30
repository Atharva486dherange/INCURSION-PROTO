"""Known-outcome synthetic acceptance exercise, separate from the government catalogue."""

from app.services.document_graph import preparation_order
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


def run_demo_exercise() -> dict:
    # This checked dependency and the rule below belong only to a fictional test exercise.
    edges = [{"prerequisite": "profile", "target": "proof",
              "verification_status": "VERIFIED", "source_document_id": "synthetic-exercise-v1"}]
    order = preparation_order(list(DEMO_DOCUMENTS), edges)
    ordered_checks = ["profile", "proof"]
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

    def outcome_matches(row: dict) -> bool:
        return row["status"] == row["expected_status"] and row["outcome"] == row["expected_outcome"]

    known = [row for row in scenarios if row["id"] in {"complete", "different"}]
    uncertain = [row for row in scenarios if row["id"] not in {"complete", "different"}]
    return {
        "scenarios": scenarios,
        "eligibility_accuracy": {"passed": sum(map(outcome_matches, known)), "total": len(known)},
        "checklist_completeness": {
            "passed": sum(item in order for item in ordered_checks), "total": len(ordered_checks),
            "order_passed": order == ordered_checks,
        },
        "uncertainty_handling": {"passed": sum(map(outcome_matches, uncertain)), "total": len(uncertain)},
    }
