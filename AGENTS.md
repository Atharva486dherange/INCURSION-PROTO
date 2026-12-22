# NagrikSetu Project Rules (`AGENTS.md`)

Persistent engineering, governance, UX, and safety rules for **NagrikSetu — From Scheme Discovery to Benefit Readiness** (INCURSION 2027 · Glass Wall · Problem Statement GW-2).

---

## 1. Product Boundaries & Ethics
- Build an **independent informational pre-application readiness assistant** for Maharashtra and selected Central Government welfare schemes.
- **Never claim or imply** that NagrikSetu is an official government portal, is endorsed by the Government of India or Government of Maharashtra, can approve benefits, or submits official applications in the MVP.
- Include a clear non-affiliation / informational-guidance notice in the UI footer, near official application links, and on every readiness report.
- **Use synthetic citizen data only** during development, testing, and demonstration. Never upload or store real citizen data or real certificates.
- **Never collect sensitive identifiers or credentials**: no Aadhaar numbers, PAN numbers, bank account numbers, IFSC/banking passwords, OTPs, or exact street addresses. For a bank-account requirement, ask only a boolean such as `"Do you have an eligible active bank account?"`.

## 2. Eligibility Correctness & Deterministic Engine
- The **deterministic Python backend rule evaluator** (`backend/app/services/rule_engine.py`) is the sole eligibility authority. Never put eligibility evaluation logic in React components or FastAPI route handlers.
- Supported rule operators: `eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `between_inclusive`, `in`, `not_in`, `exists`, `is_true`, `is_false`, plus explicit `ALL` / `ANY` boolean groups and optional `applies_when` conditions. Unknown operators must be rejected at load time.
- **Never collapse evaluation statuses**. Preserve distinct semantics:
  - `PASS`
  - `FAIL`
  - `UNKNOWN`
  - `NEEDS_EVIDENCE`
  - `MANUAL_REVIEW`
  - `NOT_APPLICABLE`
- **Missing facts must never default to `false` or `0`**. Missing required facts must evaluate to the rule's configured `missing_status` (default `UNKNOWN`) and trigger a targeted follow-up question.
- If a self-declared value passes a rule that requires documentary proof not yet marked available, return `NEEDS_EVIDENCE` (not `PASS`).
- Any scheme version whose `review_status != "VERIFIED"` (or whose source is stale/ambiguous) must return `MANUAL_REVIEW` / `MANUAL_REVIEW_REQUIRED` at the aggregate level and must never present a definitive match.
- Every rule result persisted in `evaluation_rule_results` must capture: `rule_id`, `scheme_version_id`, `source_document_id`, `input_snapshot_json`, `status`, `explanation`, and `evaluated_at`.
- **No fabricated readiness scores or percentages** (e.g. "95% ready"). Aggregate readiness must use named states only:
  - `READY_FOR_OFFICIAL_HANDOVER`
  - `MORE_INFORMATION_REQUIRED`
  - `MANUAL_REVIEW_REQUIRED`
  - `NOT_A_MATCH_BASED_ON_KNOWN_FACTS`
- Aggregate scheme evaluation results must use cautious wording such as `"Potential match based on the information entered"`, never `"You are eligible"`.

## 3. AI Boundaries & Offline Capability
- The core application must work **100% offline from external government APIs and without any LLM API key**, using deterministic templates.
- Optional LLM integration (post-MVP P2 only, after the deterministic rule engine passes all tests) may **only** rewrite deterministic outputs in plain English/Marathi/Hindi, summarize already-generated reports, suggest follow-up prompts for missing fields, or explain general terminology with source citations.
- **An LLM must NEVER**:
  - Invent thresholds, eligibility conditions, exclusions, or document requirements.
  - Modify a rule outcome (`PASS` / `FAIL` / `UNKNOWN` / `NEEDS_EVIDENCE` / `MANUAL_REVIEW`) or aggregate status.
  - Fill missing values, infer household facts, or auto-resolve conflicts.
  - Present itself as a government advisor or decision maker.
- If AI output conflicts with deterministic rule results, discard AI output and fall back to approved deterministic templates.

## 4. Scheme Data, Sources & Document Graph Governance
- **Never fabricate government scheme eligibility rules.** Every active scheme, rule, and mandatory document edge must cite an official `source_document_id` with `title`, `issuing_authority`, `official_url` (full official URL, never a search-result URL), `publication_date` (where stated), `accessed_at`, and `verification_status` (`DRAFT`, `NEEDS_REVIEW`, `VERIFIED`, `SUPERSEDED`).
- **Never scrape myScheme or government portals**, and never assume API Setu / DigiLocker credentials without explicit publisher authorization. Use manually curated, source-linked JSON rule packs.
- **Scheme versions are immutable**: never overwrite a published/existing `scheme_version`. When rules change, create a new version and mark the prior version `SUPERSEDED`.
- Only scheme versions with `review_status = "VERIFIED"` (passing the B4 activation gate) may participate in definitive candidate results; unverified packs must surface `MANUAL_REVIEW`.
- **Document Dependency Intelligence**:
  - Do not infer prerequisites merely because they seem administratively common; every mandatory dependency edge requires `source_document_id` and `verification_status = "VERIFIED"`.
  - Validate directed graphs for cycles using NetworkX; block publication if a required dependency graph contains a cycle.
  - Present preparation tasks in deterministic topological order.

## 5. Conflict Detection, Data Quality & Audit Trail
- Reject malformed inputs via both client-side (Zod) and server-side (Pydantic v2) validation; never persist malformed inputs as accepted facts.
- When user-entered facts differ from synthetic/auxiliary records, create a `case_conflicts` record preserving both `value_a` (`source_a`, timestamp) and `value_b` (`source_b`, timestamp).
- **Never auto-select a winning value.** Require explicit user review (`CONFIRM_A`, `CONFIRM_B`, `CORRECTED_VALUE`, or `KEEP_UNRESOLVED`).
- Unresolved conflicts must keep affected rules in `UNKNOWN` or `MANUAL_REVIEW`, block `READY_FOR_OFFICIAL_HANDOVER`, and remain visible in the Readiness Report.
- Preserve the originally submitted value when a user corrects a fact; record every change and conflict decision in the append-only `audit_events` table.

## 6. Architecture, Database & Security Rules
- Architecture: Modular monolith (`frontend/` React+TS+Vite+Tailwind, `backend/` FastAPI+SQLAlchemy 2+Alembic+Pydantic, PostgreSQL).
- Keep business logic inside `backend/app/services/`, data access in `backend/app/repositories/`, and HTTP validation/routing in `backend/app/api/`.
- Keep typed Pydantic request/response schemas and TypeScript interfaces synchronized with [docs/API_SPECIFICATION.md](docs/API_SPECIFICATION.md).
- Wrap creating an `evaluation` and all of its `evaluation_rule_results` inside a **single database transaction**.
- Store all timestamps in UTC in PostgreSQL; convert and display in `Asia/Kolkata` on the UI and reports.
- Use JSONB only for flexible rule criteria values and synthetic profile snapshots; keep provenance, status, and foreign keys as explicit relational columns.
- Never commit `.env` files, API keys, credentials, or secrets. Commit only `.env.example`.

## 7. UI & Visual Design Standards
- Follow a **restrained Indian government digital-services aesthetic**:
  - Plain white / very light slate background (`#FFFFFF`, `#F8FAFC`).
  - Deep navy headings and primary navigation (`#0F294A` / `#1E3A5F`).
  - Restrained teal-green and semantic status accents (`#0F766E`, `#15803D`, amber/red badges with accessible contrast).
  - Clean 1px dividers, compact rectangular panels, proper forms, tables, filters, and status pills.
- Use a small independent `NagrikSetu` wordmark. **Do not** copy the Ashoka emblem, NIC branding, or official government seals.
- **Avoid**: chatbot-first hero screens, excessive gradients, cartoon/robot mascots, unnecessary animations, decorative stock images, random dashboard KPI cards, and fabricated statistics.
- Every status (`PASS`, `FAIL`, `UNKNOWN`, `NEEDS_EVIDENCE`, `MANUAL_REVIEW`, `NOT_APPLICABLE`) and rule freshness (`Verified`, `Needs review`, `Superseded`) must be visually distinct and accessible.
- Ensure responsive behavior at desktop (`1440px`) and mobile (`390px`), keyboard navigation, and bilingual-ready text structure (English first; clean separation of display strings for Marathi/Hindi readiness).

## 8. Delivery & Verification Discipline
- Work in small, verifiable phases. Do not regenerate or overwrite working modules without inspecting them first.
- Add unit tests for every rule operator, boundary condition, missing-value state, document cycle check, conflict flow, and API contract.
- Do not claim a feature works until relevant tests and checks have been executed and observed passing after the final edit.
- Keep `README.md` setup commands, environment variables, and `docs/` specifications synchronized with actual code.
