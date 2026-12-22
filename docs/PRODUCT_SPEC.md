# NagrikSetu — Product Specification

**Event:** INCURSION 2027 · Glass Wall · Problem Statement GW-2  
**Title:** NagrikSetu — From Scheme Discovery to Benefit Readiness  
**Positioning Statement:** *"NagrikSetu explains what may match, what is missing, what conflicts, what evidence is required and what the citizen can do next."*

---

## 1. Problem & MVP Goal

Citizens often discover welfare schemes via fragmented portals without knowing whether they satisfy every condition, which prerequisite documents must be obtained first, or how to resolve missing or conflicting household details before submitting an application.

**MVP Success Definition:** A synthetic citizen goes from zero awareness to:
1. Guided profile entry (with explicit `"Not sure / I don't know"` support and zero sensitive credential collection),
2. Candidate scheme discovery with verification freshness indicators,
3. Rule-by-rule **Explainable Eligibility Ledger**,
4. Ordered **Document Checklist & Dependency Graph**,
5. Explicit **Conflict & Missing-Data Resolution** (without silent auto-selection),
6. Printable / PDF **Application-Readiness Report** linking to the official portal with a clear non-approval disclaimer.

---

## 2. User Roles

| Role | Responsibilities & Permissions |
| --- | --- |
| **Citizen / Applicant** | Create synthetic/demo profile, answer follow-ups, inspect eligibility ledger, update document checklist progress, resolve conflicts, download readiness report. |
| **Family Helper** | Assist a citizen with explicit consent flag; review values before save; cannot certify official documents. |
| **CSC Operator** | Assisted case workflow, flag unresolved items, generate official handover summary; no official approval authority. |
| **Scheme Curator** | Add immutable scheme versions, attach official sources, verify document dependencies, run test packs before setting `VERIFIED`. |
| **Evaluator / Reviewer** | Inspect deterministic rule trace, source links, test results (`TC-01`–`TC-08`), and readiness report. |

---

## 3. Product Scope Matrix

- **P0 (Must-have MVP):** Citizen questionnaire & review screen, curated Maharashtra + Central scheme catalogue, deterministic discovery & rule engine (`PASS`/`FAIL`/`UNKNOWN`/`NEEDS_EVIDENCE`/`MANUAL_REVIEW`/`NOT_APPLICABLE`), Explainable Eligibility Ledger, Document Checklist, Conflict detection/resolution with audit trail, Printable/PDF Readiness Report.
- **P1 (Strong if time):** Interactive Document Dependency Graph view, CSC / Family Helper handover mode, non-destructive What-If simulator, Curator verification & test runner UI.
- **P2 (Later / Optional):** Grounded LLM plain-language rephrasing (only after rule engine passes all tests), authorized API Setu / DigiLocker integration (only with formal credentials and publisher approval).
- **Explicitly Out of Scope:** Government benefit approval, live application submission, Aadhaar/PAN/bank account/OTP/password collection, real certificate storage/OCR, autonomous agents, blockchain, vector databases, scraping `myScheme`, or fabricated readiness percentages.

---

## 4. Ten Core Screens

1. **Screen 1 — Home / Scheme Discovery Landing:** Independent portal overview, primary `"Check schemes for me"` & secondary `"Browse schemes"` CTAs, three capability summaries, disclaimer footer.
2. **Screen 2 — Guided Citizen Profile:** 5-step intake (`Personal details -> Location -> Household/Occupation -> Scheme-specific -> Review`) with `"I don't know"` option.
3. **Screen 3 — Profile Review & Data Quality:** Missing vs invalid separation, mismatch alerts with source labels, audit-logged edits.
4. **Screen 4 — Scheme Results:** Cautious badges (`Potential match`, `More information required`, `Not a match based on known facts`, `Manual review`) and rule freshness (`Verified`, `Needs review`, `Superseded`).
5. **Screen 5 — Scheme Details:** Tabs (`Overview`, `Eligibility`, `Documents`, `Application steps`, `Sources`) with verified rules separated from descriptive text.
6. **Screen 6 — Explainable Eligibility Ledger:** Rule table + `"Why this result?"` inspection panel.
7. **Screen 7 — Document Preparation / Dependency Map:** Grouped checklist (`Required`, `Conditional`, `Alternative evidence`, `Not yet verified`), user evidence state controls, prerequisite order.
8. **Screen 8 — Conflict Resolution:** Side-by-side comparison (`Source A` vs `Source B`, dates), `Confirm A` / `Confirm B` / `Enter corrected value` / `Keep unresolved`.
9. **Screen 9 — Readiness Report:** Case reference, timestamp (`Asia/Kolkata`), candidate outcomes, rule reasons, missing/conflicting items, ordered documents, official portal link, non-approval disclaimer, print CSS + PDF.
10. **Screen 10 — Curator / Admin:** Scheme status list (`Draft`, `Needs review`, `Verified`, `Superseded`), source metadata, pre-publish rule test runner.

---

## 5. Mandatory Acceptance Test Matrix (`TC-01` – `TC-08`)

| Test ID | Scenario | Expected Deterministic Result |
| --- | --- | --- |
| `TC-01` | Complete passing profile + `VERIFIED` scheme + proofs marked available | `POTENTIAL_MATCH` / `READY_FOR_OFFICIAL_HANDOVER`; every row traceable |
| `TC-02` | Mandatory field missing (e.g. CAP admission `null`) | `UNKNOWN` + targeted follow-up question; never `FAIL` or `PASS` |
| `TC-03` | Numeric income entered, income certificate unconfirmed | `NEEDS_EVIDENCE` on proof criterion; checklist highlights certificate |
| `TC-04` | Profile income differs from synthetic sample record (`120000` vs `180000`) | Conflict flagged (`UNRESOLVED`); no auto-selection; blocks handover |
| `TC-05` | Scheme version marked `NEEDS_REVIEW` or outdated | `MANUAL_REVIEW` / `MANUAL_REVIEW_REQUIRED`; suppresses definitive match |
| `TC-06` | Boundary values (`20, 21, 65, 66` for inclusive `21–65`) | Exact inclusive/exclusive boundary evaluation |
| `TC-07` | Mandatory criterion fails | `NOT_A_MATCH_BASED_ON_KNOWN_FACTS` with cited rule & source |
| `TC-08` | Offline mode (no LLM key, no external government APIs) | Complete core workflow executes via deterministic templates |
