"""Regression checks for measured GW-2 examples and preparation guidance."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.catalogue import SCHEMES
from app.models.journey import AuditEvent
from app.repositories.journey import conflicts_for
from app.schemas.journey import ConflictDecision, JourneyInput
from app.services.cases import resolve, save_profile
from app.services.demo_exercise import run_demo_exercise
from app.services.demo_profiles import passing_profile
from app.services.journey import evaluate
from app.services.preparation import preparation_plan


def test_checklist_metric_detects_missing_item(monkeypatch):
    scheme = SCHEMES["in-pm-kisan"]
    monkeypatch.setitem(scheme, "requiredDocuments", scheme["requiredDocuments"][:-1])
    assert run_demo_exercise()["checklist_completeness"] == {
        "passed": 93, "total": 94, "order_passed": False,
    }


def test_document_followups_respect_uncertainty_and_shared_questions():
    slugs = ["mh-post-matric-freeship-sc", "mh-post-matric-scholarship-sc"]
    profile = JourneyInput(consent_flag=True, unsure_fields=["studyGap"], answers={"fatherRecord": False})
    questions = {q["field"]: q for q in preparation_plan(profile, slugs)["questions"]}
    assert questions["hosteller"]["schemes"] == slugs
    assert "hostel" in questions["hosteller"]["prompt"]
    assert "fatherRecord" not in questions and "studyGap" not in questions


def test_verified_prerequisites_take_priority_over_task_ranking(monkeypatch):
    slug = "in-pm-kisan"
    source, target = "doc-pm-registration", "doc-aadhaar"
    monkeypatch.setitem(SCHEMES[slug], "verifiedEdges", [{
        "prerequisite": source, "target": target, "verification_status": "VERIFIED",
        "source_document_id": "synthetic-test",
    }])
    profile = JourneyInput(consent_flag=True, document_states={source: "AVAILABLE"})
    ids = [task["id"] for task in preparation_plan(profile, [slug])["tasks"]]
    assert ids.index(source) < ids.index(target)


def test_replay_tracks_first_open_and_last_resolved_conflict(journey_api):
    _, engine = journey_api
    with Session(engine, autoflush=False) as db:
        profile = JourneyInput(consent_flag=True, annualHouseholdIncome=10000)
        case = save_profile(db, profile)
        for amount in (10000, 15000):
            save_profile(db, profile.model_copy(update={
                "annualHouseholdIncome": amount, "conflict_sample": "income",
            }), case)
        for row in conflicts_for(db, case.id):
            resolve(db, case, row, ConflictDecision(action="CONFIRM_A"))
            db.flush()
        events = db.scalars(select(AuditEvent).order_by(AuditEvent.created_at))
        changes = [(answer["before"], answer["after"]) for event in events
                   for answer in event.after.get("eligibility_replay", {}).get("answers", [])
                   if answer["field"] == "income_conflict"]
        assert changes == [(False, True), (True, False)]


def test_conflict_requests_explicit_review_and_does_not_reask_as_an_unknown():
    slug = "mh-sanjay-gandhi"
    profile = JourneyInput(**passing_profile(slug))
    result = evaluate(SCHEMES[slug], profile, True)
    row = next(row for row in result.results if row.status == "MANUAL_REVIEW")
    assert row.follow_up_field == "annualHouseholdIncome" and "?" in row.follow_up
    assert not preparation_plan(profile, [slug], True)["questions"]


def test_confirming_income_clears_only_the_resolved_uncertainty(journey_api):
    _, engine = journey_api
    with Session(engine, autoflush=False) as db:
        case = save_profile(db, JourneyInput(
            consent_flag=True, annualHouseholdIncome=15000, conflict_sample="income",
        ))
        conflict = conflicts_for(db, case.id)[0]
        save_profile(db, JourneyInput(
            consent_flag=True, unsure_fields=["annualHouseholdIncome", "ageYears"],
        ), case)
        resolve(db, case, conflict, ConflictDecision(action="CONFIRM_B"))
        profile = JourneyInput.model_validate(case.profile_json)
        assert profile.annualHouseholdIncome == 180000 and profile.unsure_fields == ["ageYears"]
