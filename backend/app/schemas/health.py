"""Health-check response schema."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Standard health-check payload returned by GET /api/health."""

    status: Literal["ok", "degraded"]
    service: str = Field(default="nagriksetu-api")
    version: str
    database: Literal["connected", "disconnected"]
    ai_enabled: bool
    timestamp_utc: datetime
    notice: str = Field(
        default="Independent informational pre-application readiness prototype. Not an official government portal."
    )
