from uuid import UUID

import pytest
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.journey import AuditEvent, Evaluation, EvaluationRuleResult
from app.services.document_graph import preparation_order
from app.services.rule_engine import Group, Predicate, Rule, Status, aggregate


@pytest.mark.parametrize(("operator", "fact", "value", "expected"), [
    ("eq", "MH", "MH", Status.PASS),
    ("ne", "MH", "MH", Status.FAIL),
    ("gt", 250000, 250000, Status.FAIL),
    ("gte", 250000, 250000, Status.PASS),
    ("lt", 250000, 250000, Status.FAIL),
    ("lte", 250000, 250000, Status.PASS),
    ("in", "SC", ["SC", "ST"], Status.PASS),
    ("not_in", "OBC", ["SC", "ST"], Status.PASS),
    ("exists", False, None, Status.PASS),
    ("exists", None, None, Status.UNKNOWN),
    ("is_true", True, None, Status.PASS),
    ("is_true", 1, None, Status.FAIL),
    ("is_false", False, None, Status.PASS),
    ("is_false", None, None, Status.UNKNOWN),
    *[("between_inclusive", age, [21, 65], expected) for age, expected in (
        (20, Status.FAIL), (21, Status.PASS), (65, Status.PASS), (66, Status.FAIL),
    )],
])
def test_operators(operator, fact, value, expected):
    assert Predicate("value", operator, value).check({"value": fact}) is expected


def test_groups_dependencies_evidence_and_governance():
    with pytest.raises(ValueError, match="Unsupported rule operator"):
        Predicate("x", "unsupported")
    yes = Predicate("yes", "is_true")
    missing = Predicate("missing", "is_true")
    assert Group("ALL", (yes, missing)).check({"yes": True}) is Status.UNKNOWN
    assert Group("ANY", (yes, missing)).check({"yes": True}) is Status.PASS
    cap = Rule(Predicate("cap", "is_true"), applies_when=Predicate("professional", "is_true"))
    assert cap.check({"professional": False}, set()) is Status.NOT_APPLICABLE
    assert cap.check({"professional": True}, set()) is Status.UNKNOWN
    income = Rule(Predicate("income", "gt", 250000), evidence="certificate")
    assert income.check({"income": 300000}, set()) is Status.NEEDS_EVIDENCE
    assert income.check({"income": 300000, "certificate": "AVAILABLE"}, {"income"}) is Status.MANUAL_REVIEW
    assert aggregate("VERIFIED", [Status.PASS], conflicts=False, documents_ready=True) == "READY_FOR_OFFICIAL_HANDOVER"
    assert aggregate("VERIFIED", [Status.FAIL], conflicts=False, documents_ready=True) == "NOT_A_MATCH_BASED_ON_KNOWN_FACTS"
    for state in ("NEEDS_REVIEW", "SUPERSEDED", "DRAFT", "DEMO_ONLY"):
        assert aggregate(state, [Status.FAIL], conflicts=False, documents_ready=True) == "MANUAL_REVIEW_REQUIRED"


def test_verified_dependency_cycle():
    edge = {"prerequisite": "z", "target": "a", "verification_status": "VERIFIED", "source_document_id": "fixture"}
    reverse = {**edge, "prerequisite": "a", "target": "z"}
    assert preparation_order(["a", "z"], [edge, {**reverse, "verification_status": "NEEDS_REVIEW"}]) == ["z", "a"]
    with pytest.raises(ValueError, match="cycle"):
        preparation_order(["a", "z"], [edge, reverse])


def test_synthetic_case_ledger_conflict_report(journey_api):
    client, engine = journey_api
    profile = {
        "consent_flag": True, "state": "Maharashtra", "ageYears": 28, "categoryGroup": "SC",
        "annualHouseholdIncome": 310000, "parentAnnualIncome": 310000, "professionalCourse": True, "sscPassed": True,
        "institutionInMaharashtra": True, "admittedThroughCap": None,
    }
    assert client.post("/api/cases", json={**profile, "aadhaar": "synthetic-placeholder"}).status_code == 422
    assert client.post("/api/cases", json={**profile, "ageYears": True}).status_code == 422
    created = client.post("/api/cases", json=profile)
    assert created.status_code == 201
    client.headers["Authorization"] = "Bearer " + created.json()["case_token"]
    case_id = created.json()["case_id"]
    slug = "mh-post-matric-freeship-sc-demo"
    path = f"/api/cases/{case_id}"
    result = client.post(f"{path}/evaluate/{slug}").json()
    rows = {row["code"]: row for row in result["results"]}
    assert result["aggregate_status"] == "MANUAL_REVIEW_REQUIRED"
    assert rows["CAP_FOR_PROFESSIONAL_COURSE"]["status"] == "UNKNOWN"
    assert rows["CAP_FOR_PROFESSIONAL_COURSE"]["follow_up"]
    assert rows["PARENT_INCOME_ABOVE_250000"]["status"] == "NEEDS_EVIDENCE"
    assert all(row["source_document_id"] == "S2" for row in rows.values())
    assert client.get(f'/api/evaluations/{result["evaluation_id"]}').json() == result
    with Session(engine) as db:
        evaluation_id = UUID(result["evaluation_id"])
        assert db.get(Evaluation, evaluation_id) is not None
        count = db.scalar(select(func.count()).where(EvaluationRuleResult.evaluation_id == evaluation_id))
        assert count == len(rows)
    data = {**profile, "annualHouseholdIncome": 120000, "conflict_sample": "income"}
    conflict = client.patch(f"{path}/profile", json=data).json()["conflicts"][0]
    assert (conflict["value_a"], conflict["value_b"], conflict["status"]) == (120000, 180000, "UNRESOLVED")
    resolution = f'{path}/conflicts/{conflict["id"]}/resolve'
    assert client.post(resolution, json={"action": "KEEP_UNRESOLVED"}).json()["conflicts"][0]["status"] == "KEPT_FOR_MANUAL_REVIEW"
    resolved = client.post(resolution, json={"action": "CONFIRM_B"}).json()
    assert resolved["profile"]["annualHouseholdIncome"] == 180000
    assert resolved["conflicts"][0]["value_a"] == 120000
    assert client.post(resolution, json={"action": "CONFIRM_A"}).status_code == 409
    with Session(engine) as db:
        assert db.scalar(select(func.count()).where(AuditEvent.case_id == UUID(case_id))) == 5
    pdf = client.post(f"{path}/report", params={"slug": slug, "format": "pdf"})
    assert pdf.status_code == 200 and pdf.content.startswith(b"%PDF-")
    assert b"PublicSans" in pdf.content and b"/FontFile2" in pdf.content
    html = client.post(f"{path}/report", params={"slug": slug, "format": "html"})
    assert html.text.count("data:font/ttf;base64,") == 2
    assert "independent informational guide" in html.text
    assert "Manual review required" in html.text
    assert "Source needs review" in html.text
    assert "04 Nov 2026, 14:30 IST" in html.text
    assert client.post(f"{path}/discover").status_code == 200


def test_organizer_demo_measurements(journey_api):
    client, _ = journey_api
    result = client.get("/api/demo/exercise").json()
    assert result["eligibility_accuracy"] == {"passed": 44, "total": 44}
    assert result["checklist_completeness"] == {"passed": 94, "total": 94, "order_passed": True}
    assert result["uncertainty_handling"] == {"passed": 23, "total": 23}
    assert [scenario["status"] for scenario in result["scenarios"]] == [
        "PASS", "FAIL", "UNKNOWN", "NEEDS_EVIDENCE", "MANUAL_REVIEW",
    ]


def test_parent_income_is_not_inferred_from_household_income():
    from app.catalogue import SCHEMES
    from app.schemas.journey import JourneyInput
    from app.services.journey import evaluate
    profile = JourneyInput(consent_flag=True, state="Maharashtra", categoryGroup="SC",
                           annualHouseholdIncome=310000)
    result = evaluate(SCHEMES["mh-post-matric-freeship-sc"], profile, False)
    row = next(r for r in result.results if r.code == "PARENT_INCOME_ABOVE_250000")
    assert row.status == Status.UNKNOWN
