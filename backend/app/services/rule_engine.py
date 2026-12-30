"""Deterministic evaluation of source-linked predicates."""

from dataclasses import dataclass
from enum import StrEnum
from operator import eq, ge, gt, le, lt, ne
from typing import Any


class Status(StrEnum):
    PASS = "PASS"
    FAIL = "FAIL"
    UNKNOWN = "UNKNOWN"
    NEEDS_EVIDENCE = "NEEDS_EVIDENCE"
    MANUAL_REVIEW = "MANUAL_REVIEW"
    NOT_APPLICABLE = "NOT_APPLICABLE"


OPERATORS = {
    "eq": eq, "ne": ne, "gt": gt, "gte": ge, "lt": lt, "lte": le,
    "between_inclusive": lambda fact, value: value[0] <= fact <= value[1],
    "in": lambda fact, value: fact in value,
    "not_in": lambda fact, value: fact not in value,
    "exists": lambda fact, _: fact is not None,
    "is_true": lambda fact, _: fact is True,
    "is_false": lambda fact, _: fact is False,
}


@dataclass(frozen=True)
class Predicate:
    field: str
    operator: str
    value: Any = None

    def __post_init__(self):
        if self.operator not in OPERATORS:
            raise ValueError(f"Unsupported rule operator: {self.operator}")

    def check(self, facts: dict) -> Status:
        fact = facts.get(self.field)
        if fact is None:
            return Status.UNKNOWN
        try:
            passed = OPERATORS[self.operator](fact, self.value)
        except (TypeError, IndexError, KeyError):
            return Status.MANUAL_REVIEW
        return Status.PASS if passed else Status.FAIL


@dataclass(frozen=True)
class Group:
    operator: str
    conditions: tuple["Predicate | Group", ...]

    def __post_init__(self):
        if self.operator not in {"ALL", "ANY"} or not self.conditions:
            raise ValueError("A rule group must have an ALL or ANY operator and conditions")

    def check(self, facts: dict) -> Status:
        statuses = [condition.check(facts) for condition in self.conditions]
        if self.operator == "ANY" and Status.PASS in statuses:
            return Status.PASS
        if self.operator == "ALL" and Status.FAIL in statuses:
            return Status.FAIL
        for status in (Status.MANUAL_REVIEW, Status.UNKNOWN, Status.NEEDS_EVIDENCE):
            if status in statuses:
                return status
        return Status.PASS if self.operator == "ALL" else Status.FAIL


@dataclass(frozen=True)
class Rule:
    predicate: Predicate
    applies_when: Predicate | Group | None = None
    evidence: str | None = None
    missing_status: Status = Status.UNKNOWN

    def check(self, facts: dict, conflicts: set[str]) -> Status:
        if self.applies_when is not None:
            condition = self.applies_when.check(facts)
            if condition is Status.FAIL:
                return Status.NOT_APPLICABLE
            if condition is not Status.PASS:
                return condition
        if self.predicate.field in conflicts:
            return Status.MANUAL_REVIEW
        status = self.predicate.check(facts)
        if status is Status.UNKNOWN:
            return self.missing_status
        if status is Status.PASS and self.evidence and facts.get(self.evidence) != "AVAILABLE":
            return Status.NEEDS_EVIDENCE
        return status


def aggregate(review_status: str, statuses: list[Status], *, conflicts: bool, documents_ready: bool) -> str:
    if review_status != "VERIFIED" or conflicts or Status.MANUAL_REVIEW in statuses:
        return "MANUAL_REVIEW_REQUIRED"
    if Status.FAIL in statuses:
        return "NOT_A_MATCH_BASED_ON_KNOWN_FACTS"
    if not statuses or not documents_ready or {Status.UNKNOWN, Status.NEEDS_EVIDENCE}.intersection(statuses):
        return "MORE_INFORMATION_REQUIRED"
    return "READY_FOR_OFFICIAL_HANDOVER"
