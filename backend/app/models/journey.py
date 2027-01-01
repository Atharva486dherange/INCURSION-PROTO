"""Persist synthetic cases, conflicts and traceable evaluations."""

from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import DateTime, ForeignKey, JSON, String, Text, Uuid
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base

snapshot_type = JSON().with_variant(JSONB(), "postgresql")


class CitizenCase(Base):
    __tablename__ = "citizen_cases"
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    access_digest: Mapped[str | None] = mapped_column(String(64))
    profile_json: Mapped[dict] = mapped_column(snapshot_type)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class CaseConflict(Base):
    __tablename__ = "case_conflicts"
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    case_id: Mapped[UUID] = mapped_column(ForeignKey("citizen_cases.id"), index=True)
    value_a: Mapped[float]
    value_b: Mapped[float]
    source_a: Mapped[str] = mapped_column(String(80))
    source_b: Mapped[str] = mapped_column(String(80))
    source_a_date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    source_b_date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(40))
    resolved_value: Mapped[float | None]


class AuditEvent(Base):
    __tablename__ = "audit_events"
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    case_id: Mapped[UUID] = mapped_column(ForeignKey("citizen_cases.id"), index=True)
    action: Mapped[str] = mapped_column(String(80))
    actor: Mapped[str] = mapped_column(String(32))
    before: Mapped[dict] = mapped_column(snapshot_type)
    after: Mapped[dict] = mapped_column(snapshot_type)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Evaluation(Base):
    __tablename__ = "evaluations"
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    case_id: Mapped[UUID] = mapped_column(ForeignKey("citizen_cases.id"), index=True)
    scheme_version_id: Mapped[str] = mapped_column(String(240), index=True)
    aggregate_status: Mapped[str] = mapped_column(String(48))
    evaluated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    outcome: Mapped[dict] = mapped_column(JSON)


class EvaluationRuleResult(Base):
    __tablename__ = "evaluation_rule_results"
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    evaluation_id: Mapped[UUID] = mapped_column(ForeignKey("evaluations.id"), index=True)
    rule_id: Mapped[str] = mapped_column(String(340))
    scheme_version_id: Mapped[str] = mapped_column(String(240))
    source_document_id: Mapped[str] = mapped_column(String(120))
    status: Mapped[str] = mapped_column(String(24))
    input_snapshot_json: Mapped[dict] = mapped_column(snapshot_type)
    explanation: Mapped[str] = mapped_column(Text)
    evaluated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
