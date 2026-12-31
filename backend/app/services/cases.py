"""Synthetic case updates and explicit conflict resolution."""

from datetime import UTC, datetime

from sqlalchemy.orm import Session

from app.services.preparation import replay_delta
from app.models.journey import CaseConflict, CitizenCase
from app.repositories.journey import append_audit, conflicts_for
from app.schemas.journey import CaseView, ConflictDecision, ConflictView, JourneyInput

OPEN = {"UNRESOLVED", "KEPT_FOR_MANUAL_REVIEW"}


def case_view(db: Session, case: CitizenCase) -> CaseView:
    return CaseView(
        case_id=case.id, case_ref=f"NS-{case.id.hex[:12].upper()}",
        profile=JourneyInput.model_validate(case.profile_json),
        conflicts=[ConflictView.model_validate(row, from_attributes=True) for row in conflicts_for(db, case.id)],
        created_at_utc=case.created_at.replace(tzinfo=UTC),
    )


def save_profile(db: Session, profile: JourneyInput, case: CitizenCase | None = None) -> CitizenCase:
    now = datetime.now(UTC)
    previous = case.profile_json if case else {}
    snapshot = profile.model_dump()
    if case is None:
        case = CitizenCase(profile_json=snapshot, created_at=now, updated_at=now)
        db.add(case)
        db.flush()
    elif snapshot == previous:
        return case
    else:
        case.profile_json = snapshot
        case.updated_at = now
    was_open = bool(case.id and any(row.status in OPEN for row in conflicts_for(db, case.id)))
    replay = replay_delta(previous, snapshot, was_open, was_open)
    append_audit(db, case, "PROFILE_SAVED", previous, {**snapshot, **({"eligibility_replay": replay} if replay else {})})
    income = profile.annualHouseholdIncome
    if profile.conflict_sample == "income" and income is not None and income != 180000:
        existing = conflicts_for(db, case.id)
        if not any(row.value_a == income for row in existing):
            conflict = CaseConflict(
                case_id=case.id, value_a=income, value_b=180000,
                source_a="Entered demo profile", source_b="Synthetic sample record",
                source_a_date=now, source_b_date=datetime(2026, 11, 4, 9, tzinfo=UTC),
                status="UNRESOLVED",
            )
            db.add(conflict)
            append_audit(db, case, "CONFLICT_DETECTED", {}, {"entered": income, "sample": 180000})
    db.flush()
    return case


def resolve(db: Session, case: CitizenCase, conflict: CaseConflict, decision: ConflictDecision) -> None:
    if conflict.status not in OPEN:
        raise ValueError("This conflict has already been resolved")
    actions = {
        "CONFIRM_A": ("RESOLVED_CONFIRMED_A", conflict.value_a),
        "CONFIRM_B": ("RESOLVED_CONFIRMED_B", conflict.value_b),
        "CORRECTED_VALUE": ("RESOLVED_CORRECTED", decision.corrected_value),
        "KEEP_UNRESOLVED": ("KEPT_FOR_MANUAL_REVIEW", None),
    }
    status, value = actions[decision.action]
    before = {"entered": conflict.value_a, "sample": conflict.value_b, "status": conflict.status}
    conflict.status = status
    conflict.resolved_value = value
    previous_profile = dict(case.profile_json)
    if value is not None:
        case.profile_json = {**case.profile_json, "annualHouseholdIncome": value, "conflict_sample": None}
        case.updated_at = datetime.now(UTC)
    replay = replay_delta(previous_profile, case.profile_json, True, value is None)
    append_audit(db, case, decision.action, before, {"status": status, "resolved_value": value,
                 **({"eligibility_replay": replay} if replay else {})})
