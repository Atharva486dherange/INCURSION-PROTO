"""FastAPI entrypoint for NagrikSetu modular monolith backend."""

from os import environ
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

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

    if static_dir := environ.get("NAGRIKSETU_STATIC_DIR"):
        dist = Path(static_dir)
        if not (dist / "index.html").is_file():
            raise RuntimeError("NAGRIKSETU_STATIC_DIR must point to the built frontend")
        application.mount("/assets", StaticFiles(directory=dist / "assets"), name="frontend-assets")

        @application.get("/{path:path}", include_in_schema=False)
        def frontend(path: str):
            if path == "api" or path.startswith("api/"):
                raise HTTPException(404)
            return FileResponse(dist / "index.html", headers={"Cache-Control": "no-cache"})

        return application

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
