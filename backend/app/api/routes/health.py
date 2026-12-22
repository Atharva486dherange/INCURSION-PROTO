"""Health-check endpoint."""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import get_settings
from app.core.database import check_database_health
from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, summary="Backend and database health check")
def get_health() -> HealthResponse:
    """Return service readiness, database probe status, and UTC timestamp."""
    settings = get_settings()
    db_status = check_database_health()
    overall_status = "ok" if db_status == "connected" else "degraded"
    return HealthResponse(
        status=overall_status,
        service="nagriksetu-api",
        version=settings.app_version,
        database=db_status,
        ai_enabled=settings.ai_enabled,
        timestamp_utc=datetime.now(timezone.utc),
    )
