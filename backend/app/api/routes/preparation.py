"""Preparation and replay views for a synthetic case."""
from uuid import UUID
from fastapi import APIRouter, Response
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select

from app.api.routes.journey import DB, get_case
from app.catalogue import SCHEMES
from app.models.journey import AuditEvent
from app.schemas.journey import as_utc
from app.services.cases import OPEN, case_view
from app.services.preparation import preparation_plan
from app.services.passport import passport_pdf

router = APIRouter(tags=["preparation"])


class Selection(BaseModel):
    model_config = ConfigDict(extra="forbid")
    schemes: list[str] = Field(min_length=1, max_length=len(SCHEMES))

    @field_validator("schemes")
    @classmethod
    def known(cls, value):
        if set(value) - SCHEMES.keys():
            raise ValueError("Unknown scheme")
        return list(dict.fromkeys(value))


@router.post("/cases/{case_id}/preparation")
def prepare(case_id: UUID, body: Selection, db: DB):
    view = case_view(db, get_case(db, case_id))
    return preparation_plan(view.profile, body.schemes, any(c.status in OPEN for c in view.conflicts))


@router.get("/cases/{case_id}/replay")
def replay(case_id: UUID, db: DB):
    get_case(db, case_id)
    events = db.scalars(select(AuditEvent).where(AuditEvent.case_id == case_id)
                        .order_by(AuditEvent.created_at.desc(), AuditEvent.id.desc()).limit(100)).all()
    return [{"id": str(event.id), "at": as_utc(event.created_at), "action": event.action,
             **event.after["eligibility_replay"]} for event in reversed(events) if event.after.get("eligibility_replay")]

@router.post("/cases/{case_id}/passport")
def passport(case_id: UUID, body: Selection, db: DB):
    view = case_view(db, get_case(db, case_id))
    pdf = passport_pdf(view.profile, body.schemes, any(c.status in OPEN for c in view.conflicts), view.case_ref, view.conflicts)
    return Response(pdf, media_type="application/pdf",
                    headers={"Content-Disposition": 'attachment; filename="nagriksetu-passport.pdf"'})
