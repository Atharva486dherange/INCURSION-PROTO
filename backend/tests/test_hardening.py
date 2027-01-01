"""Local synthetic checks for the native deployment boundary."""
from hashlib import sha256
from base64 import b64encode

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import Settings, get_settings
from app.main import create_app
from app.schemas.setuai import ExplainRequest
from app.services import setuai


@pytest.fixture
def production(monkeypatch, tmp_path):
    monkeypatch.setattr(get_settings(), "app_env", "production")
    monkeypatch.setattr(get_settings(), "cors_origins", "")
    monkeypatch.setenv("NAGRIKSETU_STATIC_DIR", str(tmp_path))
    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text("<script>demo()</script>")
    return TestClient(create_app())


def test_production_surface(production):
    for path in ("/docs", "/redoc", "/openapi.json", "/docs/oauth2-redirect"):
        assert production.get(path).status_code == 404
    page = production.get("/")
    assert page.status_code == 200
    csp = page.headers["content-security-policy"]
    digest = b64encode(sha256(b"demo()").digest()).decode()
    assert f"'sha256-{digest}'" in csp
    assert "frame-ancestors 'none'" in csp
    assert page.headers["x-content-type-options"] == "nosniff"
    assert page.headers["referrer-policy"] == "no-referrer"
    assert "camera=()" in page.headers["permissions-policy"]


def test_explicit_cors_and_no_credentials(production, monkeypatch):
    headers = {"Origin": "https://demo.example", "Access-Control-Request-Method": "PATCH",
               "Access-Control-Request-Headers": "authorization,content-type"}
    assert production.options("/api/cases", headers=headers).status_code == 400
    monkeypatch.setattr(get_settings(), "cors_origins", "https://demo.example")
    response = TestClient(create_app()).options("/api/cases", headers=headers)
    assert response.headers["access-control-allow-origin"] == "https://demo.example"
    assert "access-control-allow-credentials" not in response.headers
    for origin in ("*", "null", "http://remote.example", "https://demo.example/path"):
        with pytest.raises(ValueError):
            Settings(CORS_ORIGINS=origin, _env_file=None).cors_origin_list


def test_api_error_privacy_and_bounds(production, monkeypatch):
    result = production.post("/api/cases", json={"consent_flag": True, "synthetic": "private-placeholder"})
    assert result.status_code == 422 and "private-placeholder" not in result.text
    assert result.headers["cache-control"] == "no-store"
    for payload in (b" " * 65537, iter([b" " * 32768, b" " * 32769])):
        assert production.post("/api/cases", content=payload, headers={"Content-Type": "application/json"}).status_code == 413
    assert production.get("/api/schemes", params={"q": "a" * 3000}).status_code == 414

    def unavailable():
        raise SQLAlchemyError("private-placeholder")

    monkeypatch.setattr("app.api.routes.health.check_database_health", unavailable)
    failure = production.get("/api/health")
    assert failure.status_code == 503 and "private-placeholder" not in failure.text


def test_native_limits_without_network(production, monkeypatch):
    monkeypatch.setattr("app.main.AI_PER_MINUTE", 1)
    monkeypatch.setattr("app.main.monotonic", lambda: 12)
    payload = {"scheme": "in-pm-kisan", "question": "Which documents?"}
    assert production.post("/api/setuai/explain", json=payload).status_code == 200
    limited = production.post("/api/setuai/explain", json=payload)
    assert limited.status_code == 429 and int(limited.headers["retry-after"]) > 0
    assert production.get("/api/schemes").status_code == 200


def test_local_inference_safety(monkeypatch):
    monkeypatch.setattr(get_settings(), "ai_enabled", True)
    query = ExplainRequest(scheme="in-pm-kisan", question="Which documents?")

    def timed_out(url, **options):
        assert url == "http://127.0.0.1:11434/api/generate"
        assert options["trust_env"] is False
        assert options["follow_redirects"] is False
        raise httpx.ReadTimeout("test")

    monkeypatch.setattr(httpx, "post", timed_out)
    assert setuai.explain(query).reason == "offline"
    with setuai.GENERATION_SLOT:
        assert setuai.explain(query).reason == "busy"


def test_no_production_db_fallback(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    with pytest.raises(ValueError):
        Settings(APP_ENV="production", _env_file=None)
