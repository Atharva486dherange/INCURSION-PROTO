"""Shared official-source catalogue. Only declared prompts can enter the rule engine."""

import json
from pathlib import Path

CATALOGUE = json.loads(Path(__file__).with_suffix(".json").read_text(encoding="utf-8"))
SCHEMES = {scheme["slug"]: scheme for scheme in CATALOGUE}
LEGACY_SLUGS = {
    slug + "-demo": slug for slug in (
        "mh-post-matric-freeship-sc", "in-pm-kisan", "mh-majhi-ladki-bahin",
    )
}
DOCUMENT_IDS = {doc["id"] for scheme in CATALOGUE for doc in scheme["requiredDocuments"]}
# These fields have their own strict typed entries in JourneyInput. Nested answers must
# never shadow a typed field, a document state or the consent flag.
PROFILE_KEYS = {
    "ageYears", "state", "categoryGroup", "annualHouseholdIncome", "parentAnnualIncome",
    "sscPassed", "institutionInMaharashtra", "currentlyEnrolledPostMatric",
    "professionalCourse", "admittedThroughCap", "farmerCultivableLand",
    "incomeTaxPayerInHousehold", "hasEligibleBankAccount",
}
FOLLOW_UP_KEYS = {
    rule["fieldKey"] for scheme in CATALOGUE for rule in scheme["eligibilityCriteria"]
    if rule.get("question") and rule["operator"] in {"is_true", "is_false"}
} | {
    condition["field"] for scheme in CATALOGUE
    for item in [*scheme["requiredDocuments"], *scheme["eligibilityCriteria"]]
    if (condition := item.get("appliesWhen")) and condition.get("question")
}
FOLLOW_UP_KEYS -= PROFILE_KEYS
