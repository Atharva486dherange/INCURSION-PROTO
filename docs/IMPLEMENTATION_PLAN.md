# NagrikSetu — Implementation Plan

**Project:** NagrikSetu — From Scheme Discovery to Benefit Readiness (INCURSION 2027 · GW-2)  
**Architecture Style:** Modular Monolith (React + TypeScript SPA, FastAPI REST API, PostgreSQL + SQLAlchemy 2 + Alembic, Deterministic Python Rule Engine + NetworkX Document Graph).

---

## 1. Development Phases

| Phase | Name | Primary Deliverables | Exit Criteria |
| --- | --- | --- | --- |
| **Phase 0** *(Current)* | **Initialization & Contracts** | `AGENTS.md`, `README.md`, `docs/*`, monorepo layout, `.env.example`, `docker-compose.yml`, FastAPI `/api/health`, React+TS+Tailwind shell | Backend health endpoint passes tests; frontend compiles cleanly (`vite build`) and passes smoke test; zero secrets committed. |
| **Phase 1** | **Frontend Foundation & Design System** | Civic portal layout shell, header/footer disclaimers, responsive `1440px`/`390px` navigation, Home, Guided Profile Questionnaire, Profile Review, Scheme Catalogue/Detail stubs (mock typed data), Help page | All primary routes render without console errors or horizontal overflow at `1440px` and `390px`; client-side Zod validation works; "Not sure / I don't know" options work cleanly. |
| **Phase 2** | **Database Schema, Migrations & Seed Loader** | 13 SQLAlchemy 2 models, initial Alembic migration from empty DB, Pydantic v2 schemas, repository layer, idempotent JSON seed loader for `sample-data/`, CRUD endpoints for schemes & citizen cases | `alembic upgrade head` succeeds on clean PostgreSQL DB; seed script loads initial candidate schemes (`NEEDS_REVIEW`) and synthetic profiles; API CRUD & validation tests pass. |
| **Phase 3** | **Deterministic Rule Engine & Explainable Ledger** | Pure deterministic rule engine (`rule_engine.py`), `scheme_discovery.py`, single-transaction evaluation persistence, Explainable Eligibility Ledger UI + "Why this result?" drawer, curator review-status gate | Unit tests pass for all 12 operators (`eq`..`is_false`), `ALL`/`ANY`, `applies_when`, boundaries (`20,21,65,66`), `UNKNOWN`, `NEEDS_EVIDENCE`, `MANUAL_REVIEW`, `SUPERSEDED`, and deterministic repeatability. |
| **Phase 4** | **Document Dependency Graph & Conflict Resolution** | NetworkX dependency graph service (`document_graph.py`) with cycle detection & topological ordering, Document Checklist UI, Conflict Detection & Audit Trail (`conflict_detection.py`), Conflict Resolution UI | Cycle tests block cyclic required graphs; unverified edges never marked mandatory; seeded conflict flow (`TC-04`) creates, displays, resolves/keeps unresolved with audit events. |
| **Phase 5** | **Readiness Report, Assisted Mode & Curator Gate** | Readiness aggregation (`readiness.py`), print-ready HTML + ReportLab PDF endpoint (`POST /api/cases/{id}/report`), Readiness Report UI, Assisted CSC/Helper consent/handover flow, Curator verification screen | PDF exports reliably with case ref, Asia/Kolkata timestamp, rule ledger, doc order, conflicts, sources & disclaimer; no percentage scores anywhere. |
| **Phase 6** | **End-to-End QA, Browser Walkthrough & Demo Freeze** | `TC-01`–`TC-08` regression suite, 30+ synthetic test cases, offline/no-LLM test, browser screenshot audit (`1440px` & `390px`), `DEMO_SCRIPT.md` rehearsal | All backend & frontend tests pass; zero console/500 errors during 5–7 min GW-2 demo walkthrough. |

---

## 2. Module Dependencies

```text
frontend/
  src/styles/tokens.css
    └─> src/components/ui/* (badges, tables, alerts, layout)
          └─> src/lib/api-client.ts + src/lib/types.ts (synced with docs/API_SPECIFICATION.md)
                └─> src/features/{profile,schemes,eligibility,documents,conflicts,reports}/
                      └─> src/pages/* -> src/app/router.tsx

backend/
  app/core/config.py + app/core/database.py
    └─> app/models/* (SQLAlchemy 2 declarative models)
          ├─> app/schemas/* (Pydantic v2 contracts)
          └─> app/repositories/* (DB queries & transaction boundaries)
                └─> app/services/
                      ├─> rule_engine.py (pure Python; zero DB/HTTP/LLM dependencies)
                      ├─> scheme_discovery.py (depends on repositories + rule_engine)
                      ├─> document_graph.py (NetworkX; depends on repositories)
                      ├─> conflict_detection.py (depends on repositories)
                      └─> readiness.py (orchestrates rule_engine + document_graph + conflict_detection + ReportLab)
                            └─> app/api/routes/* (thin HTTP handlers)
```

**Key Boundary Rule:** `backend/app/services/rule_engine.py` must remain a pure Python module with zero database, HTTP, or LLM imports so every operator and edge case can be tested deterministically in isolation.

---

## 3. Database Implementation Sequence

1. **Enums & Core Reference Tables:**
   - `source_documents` (provenance, official URLs, publication date, accessed_at, verification status)
   - `schemes` (catalogue metadata, jurisdiction, department, official & application URLs)
   - `documents` (reusable canonical document definitions & issuing authorities)
2. **Versioned Rule & Document Mapping Tables:**
   - `scheme_versions` (immutable rule pack snapshots linked to `schemes` and `source_documents`; `review_status`, `is_current`)
   - `eligibility_rules` (atomic rule records linked to `scheme_versions` and `source_documents`)
   - `scheme_documents` (required / conditional / alternative evidence linked to `scheme_versions`, `documents`, `source_documents`)
   - `document_dependencies` (directed edges `REQUIRED_FOR`, `PREREQUISITE_OF`, `ISSUED_BY`, `SUPPORTS_CRITERION`, `ALTERNATIVE_TO` with `source_document_id` and `verification_status`)
3. **Citizen Case, Evaluation & Audit Tables:**
   - `citizen_cases` (synthetic/consented profile snapshot, `case_ref`, language, consent flag)
   - `case_facts` (fact-level value, `value_source`, `evidence_state`, updater provenance)
   - `evaluations` (one evaluation per case + `scheme_version_id` + `aggregate_status` + `engine_version`)
   - `evaluation_rule_results` (inserted in the same DB transaction as `evaluations`)
   - `case_conflicts` (`value_a_json`/`source_a` vs `value_b_json`/`source_b`, status, resolution note)
   - `audit_events` (append-only trail of profile edits, fact corrections, conflict actions, and curator approvals)

---

## 4. API Implementation Sequence

1. **Health & Metadata:** `GET /api/health`
2. **Schemes & Sources:** `GET /api/schemes`, `GET /api/schemes/{scheme_id}`, `GET /api/schemes/{scheme_id}/documents`
3. **Cases & Profile Facts:** `POST /api/cases`, `GET /api/cases/{case_id}`, `PATCH /api/cases/{case_id}/profile`
4. **Discovery & Evaluation:** `POST /api/cases/{case_id}/discover`, `POST /api/cases/{case_id}/evaluate/{scheme_id}`, `GET /api/evaluations/{evaluation_id}`
5. **Conflicts & Audit:** `GET /api/cases/{case_id}/conflicts`, `POST /api/cases/{case_id}/conflicts/{conflict_id}/resolve`
6. **Readiness Report:** `POST /api/cases/{case_id}/report` (JSON summary + print HTML / ReportLab PDF stream)
7. **Curator / Admin Governance (Phase 5):** `GET /api/curator/schemes`, `POST /api/curator/scheme-versions/{version_id}/verify`, `POST /api/curator/scheme-versions/{version_id}/test-cases`

---

## 5. Frontend Implementation Sequence

1. **Shell & Design System:** App header (`Home`, `Find Schemes`, `How It Works`, `Help`, language switcher), disclaimer banner/footer, responsive mobile drawer, status badge primitives.
2. **Screen 1 — Home / Discovery Landing:** Problem framing, "Check schemes for me" CTA, "Browse schemes" secondary CTA, 3 capability summaries, baseline before/after workflow overview (no fake statistics).
3. **Screen 2 & 3 — Guided Citizen Profile & Profile Review:** 5-step progress (`Personal details -> Location -> Household/Occupation -> Scheme-specific -> Review`), "Not sure / I don't know" support, Zod validation, missing vs invalid separation, mismatch preview.
4. **Screen 4 & 5 — Scheme Results & Scheme Detail:** Candidate table/cards with cautious outcome badges and freshness badges (`Verified`, `Needs review`, `Superseded`), 5-tab scheme detail (`Overview`, `Eligibility`, `Documents`, `Application steps`, `Sources`).
5. **Screen 6 — Explainable Eligibility Ledger:** Rule table + "Why this result?" side panel showing `rule_id`, `rule_version`, `input_snapshot`, `source_url`, and explanation.
6. **Screen 7 — Document Preparation & Dependency Map:** Grouped checklist (`Required`, `Conditional`, `Alternative evidence`, `Not yet verified`), evidence status controls (`Available`, `Not available`, `In progress`, `Need help`), topological prerequisite order & graph view.
7. **Screen 8 — Conflict Resolution:** Side-by-side comparison (`Source A` vs `Source B` with dates), 4 explicit actions (`Confirm A`, `Confirm B`, `Enter corrected value`, `Keep unresolved`), re-evaluation trigger.
8. **Screen 9 & 10 — Readiness Report & Curator Admin:** Print-CSS + PDF download, official application handover notice, and curator verification/test-runner console.

---

## 6. Testing Strategy

- **Unit Tests (Backend `pytest`):**
  - Every operator in `rule_engine.py` (`eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `between_inclusive`, `in`, `not_in`, `exists`, `is_true`, `is_false`), `ALL`/`ANY` groups, `applies_when`.
  - Mandatory test cases `TC-01` through `TC-08` from blueprint Section 14.2 (including boundary tests `20, 21, 65, 66`, missing `null` -> `UNKNOWN`, missing proof -> `NEEDS_EVIDENCE`, stale/unverified rule -> `MANUAL_REVIEW`, superseded exclusion, deterministic repeatability).
  - Document graph tests (`document_graph.py`): cycle detection rejection, unverified edge exclusion, topological ordering.
  - Conflict & audit tests: no silent auto-resolution, original value preservation, audit event creation.
- **API Integration Tests (`pytest` + `httpx`):**
  - Request validation errors (reject malformed values), single-transaction rollback guarantees, full response schema compliance, PDF binary output generation, offline operation with no LLM key.
- **Frontend Tests (`Vitest` + React Testing Library):**
  - Multi-step form validation, "I don't know" behavior, status pill accessibility/rendering, ledger row expansion, conflict resolution controls.
- **Browser & Responsive QA:**
  - Live walkthrough of the mandatory GW-2 demo flow (`NS-DEMO-001` + `NS-DEMO-014` conflict edge case) at `1440px` desktop and `390px` mobile widths with zero console or HTTP 500 errors.

---

## 7. Four-Person Team Integration Plan

| Member | Ownership | Git Branch Pattern | Shared Contract Boundary |
| --- | --- | --- | --- |
| **Member 1 · Frontend / UX** | `frontend/` pages, design system, forms, API wiring | `feat/m1-frontend-*` | Consumes `docs/API_SPECIFICATION.md` and `frontend/src/lib/types.ts` |
| **Member 2 · Backend / Data** | `backend/app/{models,schemas,repositories,api}`, `migrations/`, `database/`, `docker-compose.yml` | `feat/m2-backend-*` | Owns `docs/DATABASE_SCHEMA.md` & FastAPI Pydantic contracts |
| **Member 3 · Rules / Intelligence** | `backend/app/services/{rule_engine,scheme_discovery,document_graph,conflict_detection,readiness}.py` | `feat/m3-engine-*` | Pure service interfaces + unit test suite in `backend/tests/` |
| **Member 4 · Research / QA / Integration** | `sample-data/`, `docs/SOURCE_REGISTER.md`, `tests/`, curator verification, demo script | `feat/m4-data-qa-*` | Curated JSON rule packs (`B4` gate), synthetic cases (`TC-01`..`TC-08`), E2E QA |

**Collaboration Rules:**
- Separate feature branches per member; never allow concurrent edits to the same files across members.
- Merge small, tested PRs daily; freeze schema and API contracts after Phase 2 before parallel feature work accelerates.
- Reserve the final day before submission strictly for defect fixes, offline verification, responsive QA, and demo rehearsal.
