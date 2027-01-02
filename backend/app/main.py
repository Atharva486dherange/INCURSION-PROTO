"""FastAPI entrypoint for the NagrikSetu demo."""
from base64 import b64encode
from hashlib import sha256
from os import environ
from pathlib import Path
import re
from time import monotonic

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import SQLAlchemyError
from starlette.datastructures import Headers, MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.api.router import api_router
from app.core.config import get_settings

MAX_BODY = 64 * 1024
API_PER_MINUTE = 120
AI_PER_MINUTE = 10


def page_policy(index: Path | None) -> str:
    # Vite keeps the theme bootstrap inline. Only trust scripts in the built index.
    source = index.read_text(encoding="utf-8") if index else ""
    scripts = re.findall(r"<script>(.*?)</script>", source, re.DOTALL)
    hashes = " ".join("'sha256-" + b64encode(sha256(s.encode()).digest()).decode() + "'" for s in scripts)
    return (
        f"default-src 'self'; script-src 'self' {hashes}; style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data:; font-src 'self' data:; media-src 'self' data:; "
        "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"
    )


class NativeBoundary:
    """Bounds for the single-process native demo. The Pages worker has no network listener."""

    def __init__(self, app: ASGIApp, policy: str):
        self.app = app
        self.policy = policy
        self.minute = -1
        self.counts: dict[tuple[str, bool], int] = {}

    def limited(self, scope: Scope) -> int:
        # ponytail: per-process buckets. Enforce shared quotas upstream before scaling out.
        now = int(monotonic())
        if now // 60 != self.minute:
            self.minute = now // 60
            self.counts.clear()
        host = (scope.get("client") or ("unknown",))[0]
        ai = scope["path"].rstrip("/") == "/api/setuai/explain"
        key = (host, ai)
        if key not in self.counts and len(self.counts) >= 4096:
            return 60 - now % 60
        self.counts[key] = self.counts.get(key, 0) + 1
        return 60 - now % 60 if self.counts[key] > (AI_PER_MINUTE if ai else API_PER_MINUTE) else 0

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        api = scope["path"].startswith("/api/")

        async def respond(message: Message):
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                headers["X-Content-Type-Options"] = "nosniff"
                headers["Referrer-Policy"] = "no-referrer"
                headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
                headers["X-Frame-Options"] = "DENY"
                if api:
                    headers["Cache-Control"] = "no-store"
                docs = scope["path"] in {"/docs", "/redoc", "/docs/oauth2-redirect"}
                if headers.get("content-type", "").startswith("text/html") and not docs:
                    headers["Content-Security-Policy"] = self.policy
            await send(message)

        if not api:
            return await self.app(scope, receive, respond)
        if retry := self.limited(scope):
            error = JSONResponse({"detail": "Please retry later"}, 429, headers={"Retry-After": str(retry)})
            return await error(scope, receive, respond)
        if len(scope.get("query_string", b"")) > 2048:
            return await JSONResponse({"detail": "Query too long"}, 414)(scope, receive, respond)

        length = Headers(scope=scope).get("content-length", "0")
        if not length.isascii() or not length.isdecimal() or len(length) > 10 or int(length) > MAX_BODY:
            return await JSONResponse({"detail": "Request too large"}, 413)(scope, receive, respond)

        consumed = 0

        async def bounded_receive():
            nonlocal consumed
            message = await receive()
            consumed += len(message.get("body", b""))
            if consumed > MAX_BODY:
                raise HTTPException(413, "Request too large")
            return message

        await self.app(scope, bounded_receive, respond)


def create_app() -> FastAPI:
    settings = get_settings()
    docs = settings.app_env == "development"
    application = FastAPI(
        title="NagrikSetu API",
        description=(
            "Independent informational welfare-scheme discovery and pre-application "
            "readiness API (INCURSION 2027 GW-2)."
        ),
        version=settings.app_version,
        docs_url="/docs" if docs else None,
        redoc_url="/redoc" if docs else None,
        openapi_url="/openapi.json" if docs else None,
    )

    static_dir = environ.get("NAGRIKSETU_STATIC_DIR")
    index = Path(static_dir) / "index.html" if static_dir else None
    if index and not index.is_file():
        raise RuntimeError("NAGRIKSETU_STATIC_DIR must point to the built frontend")
    if settings.app_env != "browser":
        application.add_middleware(NativeBoundary, policy=page_policy(index))
        application.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origin_list,
            allow_methods=["GET", "POST", "PATCH"],
            allow_headers=["Authorization", "Content-Type"],
        )

    @application.exception_handler(RequestValidationError)
    async def invalid_input(request, exc):
        # Validation details can otherwise echo the rejected field names and raw values.
        return JSONResponse({"detail": "Check the supplied fields and try again."}, 422)

    @application.exception_handler(SQLAlchemyError)
    async def database_unavailable(request, exc):
        return JSONResponse({"detail": "Case service unavailable. Please retry."}, 503)

    application.include_router(api_router)

    if index:
        application.mount("/assets", StaticFiles(directory=index.parent / "assets"), name="frontend-assets")

        audio_dir = index.parent / "audio"
        if audio_dir.is_dir():
            application.mount("/audio", StaticFiles(directory=audio_dir), name="voice-guide-audio")

        @application.get("/{path:path}", include_in_schema=False)
        def frontend(path: str):
            if path.split("/", 1)[0] in {"api", "audio", "docs", "redoc", "openapi.json"}:
                raise HTTPException(404)
            return FileResponse(index, headers={"Cache-Control": "no-cache"})

        return application

    @application.get("/", tags=["meta"])
    def root() -> dict[str, str]:
        return {
            "service": "nagriksetu-api",
            "version": settings.app_version,
            "health": "/api/health",
            **({"docs": "/docs"} if docs else {}),
        }

    return application


app = create_app()
