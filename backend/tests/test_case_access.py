"""Only the tab holding the case token can use a stored synthetic case."""
from hashlib import sha256
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.journey import CitizenCase


def test_case_access(journey_api):
    client, engine = journey_api
    profile = {"consent_flag": True, "annualHouseholdIncome": 120000, "conflict_sample": "income"}
    data = client.post("/api/cases", json=profile).json()
    case_id = data["case_id"]
    path = f"/api/cases/{case_id}"
    assert client.get(path).status_code == 404
    token = data["case_token"]
    with Session(engine) as db:
        case = db.get(CitizenCase, UUID(case_id))
        assert case.access_digest == sha256(token.encode()).hexdigest()
        assert token not in str(case.profile_json)
    owner = {"Authorization": "Bearer " + token}
    read = client.get(path, headers=owner)
    assert read.status_code == 200 and token not in read.text
    assert read.json()["conflicts"][0]["source_b_date"].endswith("09:00:00Z")
    slug = "in-pm-kisan"
    result = client.post(path + "/evaluate/" + slug, headers=owner).json()
    evaluation = "/api/evaluations/" + result["evaluation_id"]
    assert client.get(evaluation, headers=owner).status_code == 200
    other = client.post("/api/cases", json=profile).json()
    client.headers["Authorization"] = "Bearer " + other["case_token"]
    for url in [path, path + "/conflicts", path + "/replay", evaluation]:
        assert client.get(url).status_code == 404
    assert client.patch(path + "/profile", json=profile).status_code == 404
    for suffix in ["/discover", "/evaluate/" + slug, "/report?slug=" + slug]:
        assert client.post(path + suffix).status_code == 404
    for suffix in ["/passport", "/preparation"]:
        assert client.post(path + suffix, json={"schemes": [slug]}).status_code == 404
    resolve = path + "/conflicts/" + data["conflicts"][0]["id"] + "/resolve"
    assert client.post(resolve, json={"action": "CONFIRM_A"}).status_code == 404
    query = {"scheme": slug, "scenario": "case", "case_id": case_id, "question": "Documents?"}
    assert client.post("/api/setuai/explain", json=query).status_code == 404
    assert client.get(path, headers=owner).json() == read.json()
