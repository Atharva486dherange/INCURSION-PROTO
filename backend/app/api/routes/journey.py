"""Case workflow and catalogue routes."""

from hashlib import sha256
from secrets import token_urlsafe
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.journey import Evaluation
from app.repositories.journey import case_by_id, conflicts_for, save_evaluation
from app.schemas.journey import CreatedCase, CaseView, ConflictDecision, ConflictView, JourneyInput, SchemeEvaluation
from app.services.cases import OPEN, case_view, resolve, save_profile
from app.services.demo_exercise import run_demo_exercise
from app.catalogue import CATALOGUE, LEGACY_SLUGS, SCHEMES
from app.services.journey import DISCLAIMER, evaluate
from app.services.reports import report_html, report_payload, report_pdf

router = APIRouter(tags=["journey"])


def case_session(request: Request, db: Annotated[Session, Depends(get_db)]) -> Session:
    # Bind the credential to this request's session, never to the connection pool.
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    if scheme.lower() == "bearer" and len(token) == 43:
        db.info["case_digest"] = sha256(token.encode()).hexdigest()
    return db


DB = Annotated[Session, Depends(case_session)]


@router.get("/demo/exercise")
def demo_results():
    return run_demo_exercise()


def get_scheme(slug: str) -> dict:
    scheme = SCHEMES.get(LEGACY_SLUGS.get(slug, slug))
    if scheme is None:
        raise HTTPException(404, "Scheme not found")
    return scheme


def get_case(db: Session, case_id: UUID, *, lock: bool = False):
    case = case_by_id(db, case_id, lock=lock)
    if case is None:
        raise HTTPException(404, "Case not found")
    return case


@router.get("/schemes")
def schemes(q: str = "", jurisdiction: str = "", category: str = "", review_status: str = ""):
    return [
        {key: value for key, value in scheme.items() if key not in {
            "eligibilityCriteria", "requiredDocuments", "documentPrerequisites", "sourceReferences",
        }}
        for scheme in CATALOGUE
        if (not jurisdiction or scheme["jurisdiction"] == jurisdiction)
        and (not category or scheme["category"] == category)
        and (not review_status or scheme["verificationStatus"] == review_status)
        and all(
            term in " ".join(scheme[k] for k in ("name", "category", "department", "shortDescription", "keywords")).casefold()
            for term in q.casefold().split()
        )
    ]


@router.get("/schemes/{slug}")
def scheme_detail(slug: str):
    return {**get_scheme(slug), "disclaimer": DISCLAIMER}


@router.get("/schemes/{slug}/documents")
def scheme_documents(slug: str):
    scheme = get_scheme(slug)
    return {"documents": scheme["requiredDocuments"], "prerequisite_previews": scheme.get("documentPrerequisites", [])}


@router.post("/cases", status_code=201)
def create_case(body: JourneyInput, db: DB) -> CreatedCase:
    with db.begin():
        try:
            case = save_profile(db, body)
            token = token_urlsafe(32)
            case.access_digest = sha256(token.encode()).hexdigest()
        except ValueError as exc:
            raise HTTPException(422, str(exc)) from exc
        return CreatedCase(**case_view(db, case).model_dump(), case_token=token)


@router.get("/cases/{case_id}")
def read_case(case_id: UUID, db: DB) -> CaseView:
    return case_view(db, get_case(db, case_id))


@router.patch("/cases/{case_id}/profile")
def update_profile(case_id: UUID, body: JourneyInput, db: DB) -> CaseView:
    with db.begin():
        case = get_case(db, case_id, lock=True)
        try:
            save_profile(db, body, case)
        except ValueError as exc:
            raise HTTPException(422, str(exc)) from exc
        return case_view(db, case)


@router.get("/cases/{case_id}/conflicts")
def read_conflicts(case_id: UUID, db: DB) -> list[ConflictView]:
    return case_view(db, get_case(db, case_id)).conflicts


@router.post("/cases/{case_id}/conflicts/{conflict_id}/resolve")
def resolve_conflict(case_id: UUID, conflict_id: UUID, body: ConflictDecision, db: DB) -> CaseView:
    with db.begin():
        case = get_case(db, case_id, lock=True)
        conflict = next((item for item in conflicts_for(db, case_id) if item.id == conflict_id), None)
        if conflict is None:
            raise HTTPException(404, "Conflict not found")
        try:
            resolve(db, case, conflict, body)
        except ValueError as exc:
            raise HTTPException(409, str(exc)) from exc
        db.flush()
        return case_view(db, case)


def case_evaluation(view: CaseView, scheme: dict) -> SchemeEvaluation:
    return evaluate(scheme, view.profile, any(row.status in OPEN for row in view.conflicts))


@router.post("/cases/{case_id}/discover")
def discover(case_id: UUID, db: DB, persist: bool = True) -> list[SchemeEvaluation]:
    with db.begin():
        view = case_view(db, get_case(db, case_id, lock=True))
        results = [case_evaluation(view, scheme) for scheme in CATALOGUE]
        if not persist:
            return results
        return [save_evaluation(db, case_id, result) for result in results]


@router.post("/cases/{case_id}/evaluate/{slug}")
def evaluate_one(case_id: UUID, slug: str, db: DB) -> SchemeEvaluation:
    with db.begin():
        view = case_view(db, get_case(db, case_id, lock=True))
        return save_evaluation(db, case_id, case_evaluation(view, get_scheme(slug)))


@router.get("/evaluations/{evaluation_id}")
def read_evaluation(evaluation_id: UUID, db: DB) -> SchemeEvaluation:
    record = db.get(Evaluation, evaluation_id)
    if record is None:
        raise HTTPException(404, "Evaluation not found")
    get_case(db, record.case_id)
    return SchemeEvaluation.model_validate(record.outcome)


@router.post("/cases/{case_id}/report")
def report(case_id: UUID, slug: str, db: DB, format: Literal["json", "html", "pdf"] = "json"):
    with db.begin():
        scheme = get_scheme(slug)
        view = case_view(db, get_case(db, case_id, lock=True))
        result = save_evaluation(db, case_id, case_evaluation(view, scheme))
        payload = report_payload(view, scheme, result)
        if format == "pdf":
            return Response(
                report_pdf(payload), media_type="application/pdf",
                headers={"Content-Disposition": 'attachment; filename="nagriksetu-readiness.pdf"'},
            )
        if format == "html":
            return Response(report_html(payload), media_type="text/html")
        return payload
