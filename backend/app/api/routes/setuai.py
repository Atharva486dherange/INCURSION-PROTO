"""Local SetuAI explanations for catalogue records and synthetic cases."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.routes.journey import DB, get_case
from app.schemas.setuai import ExplainRequest, Explanation
from app.services.cases import OPEN, case_view
from app.services.setuai import explain

router = APIRouter(tags=["SetuAI"])


@router.post("/setuai/explain", response_model=Explanation)
def explain_scheme(body: ExplainRequest, db: DB):
    profile, unresolved = None, False
    if body.case_id:
        view = case_view(db, get_case(db, body.case_id))
        profile = view.profile
        unresolved = any(row.status in OPEN for row in view.conflicts)
    return explain(body, profile, unresolved)
