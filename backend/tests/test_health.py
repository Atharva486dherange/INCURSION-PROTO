"""Tests for FastAPI bootstrap and /api/health endpoint."""

from fastapi.testclient import TestClient

from app.main import app


def test_root_endpoint_returns_service_metadata() -> None:
    """Root endpoint returns service pointer without crashing."""
    client = TestClient(app)
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["service"] == "nagriksetu-api"
    assert payload["health"] == "/api/health"


def test_health_endpoint_reports_connected_database(monkeypatch) -> None:
    """Health endpoint returns ok when database check succeeds."""
    monkeypatch.setattr("app.api.routes.health.check_database_health", lambda: "connected")
    client = TestClient(app)
    response = client.get("/api/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["database"] == "connected"
    assert payload["ai_enabled"] is False
    assert "timestamp_utc" in payload
    assert "Not an official government portal" in payload["notice"]


def test_health_endpoint_handles_disconnected_database(monkeypatch) -> None:
    """Health endpoint degrades gracefully when database is unreachable."""
    monkeypatch.setattr("app.api.routes.health.check_database_health", lambda: "disconnected")
    client = TestClient(app)
    response = client.get("/api/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "degraded"
    assert payload["database"] == "disconnected"
    assert payload["ai_enabled"] is False
