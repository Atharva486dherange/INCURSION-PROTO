"""Database operations for the synthetic journey. Callers own the transaction."""

from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.journey import AuditEvent, CaseConflict, CitizenCase, Evaluation, EvaluationRuleResult
from app.schemas.journey import SchemeEvaluation


def case_by_id(db: Session, case_id: UUID, *, lock: bool = False) -> CitizenCase | None:
    digest = db.info.get("case_digest")
    if not digest:
        return None
    statement = select(CitizenCase).where(CitizenCase.id == case_id, CitizenCase.access_digest == digest)
    return db.scalar(statement.with_for_update() if lock else statement)


def conflicts_for(db: Session, case_id: UUID) -> list[CaseConflict]:
    statement = select(CaseConflict).where(CaseConflict.case_id == case_id)
    return list(db.scalars(statement.order_by(CaseConflict.source_a_date, CaseConflict.id)))


def append_audit(db: Session, case: CitizenCase, action: str, before: dict, after: dict) -> None:
    db.add(AuditEvent(case_id=case.id, actor=case.profile_json["actor_mode"], action=action,
                      before=before, after=after, created_at=datetime.now(UTC)))


def save_evaluation(db: Session, case_id: UUID, result: SchemeEvaluation) -> SchemeEvaluation:
    record = Evaluation(case_id=case_id, scheme_version_id=result.scheme_version_id,
                        aggregate_status=result.aggregate_status, evaluated_at=datetime.now(UTC), outcome={})
    db.add(record)
    db.flush()
    result.evaluation_id = record.id
    record.outcome = result.model_dump(mode="json")
    for row in result.results:
        db.add(EvaluationRuleResult(
            evaluation_id=record.id, rule_id=row.rule_id, scheme_version_id=row.scheme_version_id,
            source_document_id=row.source_document_id, status=row.status, explanation=row.explanation,
            input_snapshot_json=row.input_snapshot, evaluated_at=row.evaluated_at,
        ))
    return result
