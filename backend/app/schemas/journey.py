"""Allowlisted inputs and outputs for preliminary scheme checks."""

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StrictBool, StrictInt, model_validator

from app.catalogue import DOCUMENT_IDS, FOLLOW_UP_KEYS, PROFILE_KEYS, PROFILE_KEYS
from app.services.rule_engine import Status

Evidence = Literal["AVAILABLE", "NOT_AVAILABLE", "IN_PROGRESS", "NEED_HELP", "NOT_REQUESTED"]
Readiness = Literal[
    "READY_FOR_OFFICIAL_HANDOVER", "MORE_INFORMATION_REQUIRED",
    "MANUAL_REVIEW_REQUIRED", "NOT_A_MATCH_BASED_ON_KNOWN_FACTS",
]
Category = Literal["SC", "Neo-Buddhist", "ST", "OBC / VJNT / SBC", "EWS", "General"]


class JourneyInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    language: Literal["en", "hi", "mr"] = "en"
    actor_mode: Literal["CITIZEN", "FAMILY_HELPER", "CSC_OPERATOR"] = "CITIZEN"
    consent_flag: Literal[True]
    state: Literal["Maharashtra", "Other"] | None = None
    categoryGroup: Category | None = None
    ageYears: StrictInt | None = Field(default=None, ge=0, le=120)
    annualHouseholdIncome: float | None = Field(default=None, strict=True, ge=0, le=100000000)
    parentAnnualIncome: float | None = Field(default=None, strict=True, ge=0, le=100000000)
    currentlyEnrolledPostMatric: StrictBool | None = None
    sscPassed: StrictBool | None = None
    institutionInMaharashtra: StrictBool | None = None
    professionalCourse: StrictBool | None = None
    admittedThroughCap: StrictBool | None = None
    farmerCultivableLand: StrictBool | None = None
    incomeTaxPayerInHousehold: StrictBool | None = None
    hasEligibleBankAccount: StrictBool | None = None
    unsure_fields: list[str] = Field(default_factory=list, max_length=180)
    unsure_fields: list[str] = Field(default_factory=list, max_length=180)
    answers: dict[str, StrictBool] = Field(default_factory=dict, max_length=180)
    document_states: dict[str, Evidence] = Field(default_factory=dict, max_length=200)
    conflict_sample: Literal["income"] | None = None


    @model_validator(mode="after")
    def check_catalogue_fields(self):
        if set(self.unsure_fields) - FOLLOW_UP_KEYS - PROFILE_KEYS:
            raise ValueError("Unsupported uncertainty field")
        if any(self.answers.get(key) is not None or getattr(self, key, None) is not None
               for key in self.unsure_fields):
            raise ValueError("An uncertain answer must be left unknown")
        if set(self.unsure_fields) - FOLLOW_UP_KEYS - PROFILE_KEYS:
            raise ValueError("Unsupported uncertainty field")
        if any(self.answers.get(key) is not None or getattr(self, key, None) is not None for key in self.unsure_fields):
            raise ValueError("Uncertain answers must remain unknown")
        if self.answers.keys() - FOLLOW_UP_KEYS:
            raise ValueError("Unsupported follow-up answer")
        if self.document_states.keys() - DOCUMENT_IDS:
            raise ValueError("Unknown document ID")
        return self


class ConflictDecision(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["CONFIRM_A", "CONFIRM_B", "CORRECTED_VALUE", "KEEP_UNRESOLVED"]
    corrected_value: float | None = Field(default=None, strict=True, ge=0, le=100000000)

    @model_validator(mode="after")
    def validate_correction(self):
        if (self.action == "CORRECTED_VALUE") != (self.corrected_value is not None):
            raise ValueError("A corrected amount is required only for CORRECTED_VALUE")
        return self


class RuleResult(BaseModel):
    rule_id: str
    scheme_version_id: str
    source_document_id: str
    code: str
    label: str
    expected_condition: str
    status: Status
    input_snapshot: dict[str, str | bool | int | float | None]
    explanation: str
    follow_up: str | None = None
    follow_up_field: str | None = None
    source_url: str | None
    evaluated_at: datetime


class SchemeEvaluation(BaseModel):
    evaluation_id: UUID | None = None
    scheme_slug: str
    scheme_version_id: str
    review_status: str
    aggregate_status: Readiness
    candidate_status: Literal[
        "POTENTIAL_MATCH", "MORE_INFORMATION_REQUIRED", "MANUAL_REVIEW",
        "NOT_A_MATCH_BASED_ON_KNOWN_FACTS",
    ]
    reason: str
    results: list[RuleResult]
    ordered_documents: list[str]
    conditional_documents: list[str] = Field(default_factory=list)
    documents_ready: bool = False


class ConflictView(BaseModel):
    id: UUID
    value_a: float
    value_b: float
    source_a: str
    source_b: str
    source_a_date: datetime
    source_b_date: datetime
    status: str
    resolved_value: float | None


class CaseView(BaseModel):
    case_id: UUID
    case_ref: str
    profile: JourneyInput
    conflicts: list[ConflictView]
    created_at_utc: datetime


class CreatedCase(CaseView):
    case_token: str
