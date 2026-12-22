"""FastAPI entrypoint for NagrikSetu modular monolith backend."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import get_settings


def create_app() -> FastAPI:
    """Construct and configure the FastAPI application."""
    settings = get_settings()

    application = FastAPI(
        title="NagrikSetu API",
        description=(
            "Independent informational welfare-scheme discovery and pre-application "
            "readiness API (INCURSION 2027 GW-2)."
        ),
        version=settings.app_version,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(api_router)

    @application.get("/", tags=["meta"])
    def root() -> dict[str, str]:
        """Provide basic service pointer to API health and docs."""
        return {
            "service": "nagriksetu-api",
            "version": settings.app_version,
            "health": "/api/health",
            "docs": "/docs",
        }

    return application


app = create_app()
