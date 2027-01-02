"""Independently authored applicant examples for each published screening route."""

from urllib.parse import urlparse

import pytest

from app.catalogue import CATALOGUE, DOCUMENT_IDS, FOLLOW_UP_KEYS, SCHEMES
from app.schemas.journey import JourneyInput
from app.services.demo_profiles import CHECKLISTS, PROFILES, passing_profile
from app.services.journey import evaluate


def test_all_schemes_have_independent_examples_and_sources():
    assert set(PROFILES) == set(CHECKLISTS) == set(SCHEMES)
    assert len(SCHEMES) == len(CATALOGUE)
    assert FOLLOW_UP_KEYS.isdisjoint(JourneyInput.model_fields)
    assert len(DOCUMENT_IDS) < 200
    for scheme in CATALOGUE:
        assert "demo" not in scheme["slug"]
        assert scheme["eligibilityCriteria"] and scheme["requiredDocuments"] and scheme["applicationProcedure"]
        sources = {src["sourceId"] for src in scheme["sourceReferences"]}
        documents = [doc["id"] for doc in scheme["requiredDocuments"]]
        assert len(set(documents)) == len(documents)
        assert len({rule["code"] for rule in scheme["eligibilityCriteria"]}) == len(scheme["eligibilityCriteria"])
        for rule in scheme["eligibilityCriteria"]:
            assert rule["sourceRef"] in sources
            assert "evidence" not in rule or rule["evidence"] in documents
        for url in [scheme["officialUrl"], *(item["officialUrl"] for item in scheme["sourceReferences"])]:
            assert urlparse(url).scheme == "https"
            host = urlparse(url).hostname
            assert host.endswith((".gov.in", ".nic.in")) or host in {"mahabocw.in", "pfrda.org.in", "maandhan.in"}


@pytest.mark.parametrize("slug", PROFILES)
def test_matching_missing_failing_and_ready(journey_api, slug):
    client, _ = journey_api
    assert client.get(f"/api/schemes/{slug}").json()["slug"] == slug
    documents = client.get(f"/api/schemes/{slug}/documents").json()["documents"]
    profile = passing_profile(slug)
    created = client.post("/api/cases", json=profile)
    assert created.status_code == 201
    client.headers["Authorization"] = "Bearer " + created.json()["case_token"]
    path = "/api/cases/" + created.json()["case_id"]
    result = client.post(f"{path}/evaluate/{slug}").json()
    assert result["candidate_status"] == "POTENTIAL_MATCH"
    assert not result["documents_ready"]
    assert result["ordered_documents"]
    assert not result["conditional_documents"]
    assert set(result["ordered_documents"]) <= {doc["id"] for doc in documents}
    assert result["aggregate_status"] == "MANUAL_REVIEW_REQUIRED"
    assert all(row["source_url"] for row in result["results"])
    profile["document_states"] = {key: "AVAILABLE" for key in result["ordered_documents"]}
    assert client.patch(path + "/profile", json=profile).status_code == 200
    report = client.post(path + "/report", params={"slug": slug}).json()
    assert report["evaluation"]["documents_ready"]
    assert [doc["id"] for doc in report["documents"]] == result["ordered_documents"]
    assert all(doc["status"] == "AVAILABLE" for doc in report["documents"])
    assert all(row["status"] in {"PASS", "NOT_APPLICABLE"} for row in report["evaluation"]["results"])
    assert client.post(path + "/report", params={"slug": slug, "format": "pdf"}).content.startswith(b"%PDF")
    assert client.post(path + "/report", params={"slug": slug, "format": "html"}).status_code == 200
    for key, value in PROFILES[slug][2].items():
        (profile["answers"] if key in FOLLOW_UP_KEYS else profile)[key] = value
    assert client.patch(path + "/profile", json=profile).status_code == 200
    failed = client.post(f"{path}/evaluate/{slug}").json()
    assert failed["candidate_status"] == "NOT_A_MATCH_BASED_ON_KNOWN_FACTS"
    empty = evaluate(SCHEMES[slug], JourneyInput(consent_flag=True), False)
    assert empty.candidate_status == "MORE_INFORMATION_REQUIRED"
    assert all(row.follow_up for row in empty.results if row.status == "UNKNOWN")


def test_conditional_documents_and_exceptions():
    profile = passing_profile("mh-post-matric-freeship-sc")
    scheme = SCHEMES["mh-post-matric-freeship-sc"]
    assert "doc-cap" not in evaluate(scheme, JourneyInput(**profile), False).ordered_documents
    profile["professionalCourse"] = None
    assert "doc-cap" in evaluate(scheme, JourneyInput(**profile), False).conditional_documents
    profile["professionalCourse"] = True
    profile["admittedThroughCap"] = True
    result = evaluate(scheme, JourneyInput(**profile), False)
    assert "doc-cap" in result.ordered_documents and not result.conditional_documents
    assert result.results[-1].status == "NEEDS_EVIDENCE"
    profile = passing_profile("mh-shravan-bal")
    profile["annualHouseholdIncome"] = 21000
    scheme = SCHEMES["mh-shravan-bal"]
    assert evaluate(scheme, JourneyInput(**profile), False).candidate_status == "MANUAL_REVIEW"
    profile["answers"]["listedBpl"] = True
    profile["annualHouseholdIncome"] = None
    assert evaluate(scheme, JourneyInput(**profile), False).candidate_status == "POTENTIAL_MATCH"


def test_allowlist_and_conflict_scope(journey_api):
    client, _ = journey_api
    for bad in ({"ageYears": True}, {"aadhaar": True}, {"indianCitizen": "yes"}, {"doc-bank": True}):
        assert client.post("/api/cases", json={"consent_flag": True, "answers": bad}).status_code == 422
    assert client.post("/api/cases", json={"consent_flag": True, "document_states": {"other": "AVAILABLE"}}).status_code == 422
    for slug, status in (("mh-sanjay-gandhi", "MANUAL_REVIEW"), ("in-ayushman-70", "POTENTIAL_MATCH")):
        result = evaluate(SCHEMES[slug], JourneyInput(**passing_profile(slug)), True)
        assert result.candidate_status == status


def test_discovery_and_search(journey_api):
    client, _ = journey_api
    assert len(client.get("/api/schemes").json()) == len(PROFILES)
    assert len(client.get("/api/schemes", params={"jurisdiction": "Central"}).json()) == 11
    assert client.get("/api/schemes", params={"q": "pmkisan"}).json()[0]["slug"] == "in-pm-kisan"
    case = client.post("/api/cases", json=passing_profile("in-sukanya")).json()
    client.headers["Authorization"] = "Bearer " + case["case_token"]
    response = client.post(f'/api/cases/{case["case_id"]}/discover?persist=false')
    assert len(response.json()) == len(PROFILES)
    assert all(row["evaluation_id"] is None for row in response.json())
