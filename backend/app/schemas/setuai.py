"""Narrow public explanation and private inference contracts."""
from typing import Literal
from uuid import UUID
import re

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.catalogue import SCHEMES

Language = Literal["en", "hi", "mr"]
Intent = Literal["question", "next", "document"]
FactState = Literal[
    "CATALOGUE", "PASS", "FAIL", "UNKNOWN", "NEEDS_EVIDENCE", "MANUAL_REVIEW", "NOT_APPLICABLE",
    "AVAILABLE", "NOT_AVAILABLE", "IN_PROGRESS", "NEED_HELP", "NOT_REQUESTED", "CONDITIONAL",
]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Query(StrictModel):
    scheme: str = Field(min_length=1, max_length=80)
    language: Language = "en"
    intent: Intent = "question"
    question: str = Field(default="", max_length=200)

    @field_validator("scheme")
    @classmethod
    def known_scheme(cls, value):
        if value not in SCHEMES:
            raise ValueError("Choose a catalogue scheme")
        return value

    @field_validator("question")
    @classmethod
    def question_without_identifiers(cls, value):
        if re.search(r"(?:\d[ -]?){8,}|\S+@\S+|https?://", value, re.I) or any(ord(c) < 32 for c in value):
            raise ValueError("Use a short scheme question without personal numbers, email or links")
        return value

    @model_validator(mode="after")
    def has_question(self):
        if self.intent == "question" and not self.question:
            raise ValueError("Enter a question or choose a suggested topic")
        return self


class ExplainRequest(Query):
    scenario: Literal["catalogue", "case", "student", "farmer", "conflict"] = "catalogue"
    case_id: UUID | None = None

    @model_validator(mode="after")
    def valid_context(self):
        if (self.scenario == "case") != (self.case_id is not None):
            raise ValueError("A saved case is required only for the case option")
        return self


class ModelRequest(Query):
    version: str = Field(max_length=80)
    states: dict[str, FactState] = Field(min_length=1, max_length=32)


class Choice(StrictModel):
    reference: str = Field(max_length=96)
    emphasis: Literal["meaning", "next_step"]


class Citation(StrictModel):
    title: str
    url: str
    checked_on: str
    review_status: str


class Explanation(StrictModel):
    mode: Literal["gemma", "template"]
    reason: Literal["model", "offline", "disabled", "busy", "invalid_output", "unavailable"]
    language: Language
    scheme: str
    version: str
    model: str | None = None
    reference: str | None
    subject: str | None
    fact: str | None
    original: str | None
    status: FactState | None
    explanation: str
    next_step: str
    emphasis: Literal["meaning", "next_step"] = "meaning"
    sources: list[Citation]
