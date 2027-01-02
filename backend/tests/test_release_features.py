"""Exercise preparation, replay, passports and multilingual explanations."""
from datetime import datetime, timedelta

from app.core.config import get_settings


def test_preparation_replay_and_passport(journey_api):
    client, _ = journey_api
    profile = {"consent_flag": True, "state": "Maharashtra", "ageYears": 28}
    created = client.post("/api/cases", json=profile).json()
    client.headers["Authorization"] = "Bearer " + created["case_token"]
    case = created["case_id"]
    path = f"/api/cases/{case}"
    selected = {"schemes": ["in-pm-kisan", "mh-post-matric-scholarship-sc"]}
    plan = client.post(path + "/preparation", json=selected)
    assert plan.status_code == 200
    assert plan.json()["questions"]
    assert len({t["id"] for t in plan.json()["tasks"]}) == len(plan.json()["tasks"])
    assert client.post(path + "/preparation", json={"schemes": ["unknown"]}).status_code == 422
    updated = client.patch(path + "/profile", json={**profile, "farmerCultivableLand": True})
    assert updated.status_code == 200
    replay = client.get(path + "/replay").json()
    assert datetime.fromisoformat(replay[0]["at"]).utcoffset() == timedelta(0)
    assert replay and any(e["changes"] for e in replay)
    assert client.post(path + "/passport", json=selected).content.startswith(b"%PDF-")


def test_multilingual_templates(journey_api, monkeypatch):
    client, _ = journey_api
    monkeypatch.setattr(get_settings(), "ai_enabled", False)
    for language in ("en", "hi", "mr"):
        response = client.post("/api/setuai/explain", json={
            "scheme": "mh-post-matric-scholarship-sc", "language": language,
            "question": "Why do I need income proof?",
        })
        assert response.status_code == 200
        answer = response.json()
        assert answer["mode"] == "template"
        assert answer["reference"] == "doc:doc-income-cert"
        assert answer["sources"] and answer["explanation"]
    assert client.post("/api/setuai/explain", json={
        "scheme": "in-pm-kisan", "question": "My number is 123456789012",
    }).status_code == 422
