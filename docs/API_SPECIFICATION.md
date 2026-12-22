# NagrikSetu — REST API Specification

**Base URL:** `/api`  
**Validation:** Pydantic v2 request/response contracts. Reject malformed inputs with HTTP `422` and explicit field-level messages.  
**Authentication:** None required for local GW-2 synthetic prototype demo; all citizen records must remain synthetic.

---

## 1. Common Envelope & Shared Enums

### Standard Error Response
```json
{
  "detail": [
    {
      "loc": ["body", "profile", "household", "parent_guardian_annual_income"],
      "msg": "Input should be greater than or equal to 0",
      "type": "value_error"
    }
  ]
}
```

### Standard Enums
- **Rule Status:** `PASS` | `FAIL` | `UNKNOWN` | `NEEDS_EVIDENCE` | `MANUAL_REVIEW` | `NOT_APPLICABLE`
- **Aggregate Readiness Status:** `READY_FOR_OFFICIAL_HANDOVER` | `MORE_INFORMATION_REQUIRED` | `MANUAL_REVIEW_REQUIRED` | `NOT_A_MATCH_BASED_ON_KNOWN_FACTS`
- **Discovery Badge:** `POTENTIAL_MATCH` | `MORE_INFORMATION_REQUIRED` | `NOT_A_MATCH_BASED_ON_KNOWN_FACTS` | `MANUAL_REVIEW`
- **Verification / Freshness Status:** `DRAFT` | `NEEDS_REVIEW` | `VERIFIED` | `SUPERSEDED`
- **Evidence State:** `NOT_REQUESTED` | `AVAILABLE` | `NOT_AVAILABLE` | `IN_PROGRESS` | `NEED_HELP`

---

## 2. Endpoint Contract

### 2.1 Health Check
`GET /api/health`
- **Purpose:** Verify API availability, version, and database connectivity without failing startup.
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "nagriksetu-api",
  "version": "0.1.0",
  "database": "connected",
  "ai_enabled": false,
  "timestamp_utc": "2026-12-22T18:30:00Z"
}
```
*(When PostgreSQL is not yet running, returns `"database": "disconnected"` with `status: "degraded"` or `"ok"` diagnostic payload so local setup checks clearly report DB readiness.)*

---

### 2.2 List Schemes
`GET /api/schemes`
- **Query Params (optional):** `jurisdiction` (`Maharashtra` | `Central`), `category`, `review_status` (`DRAFT` | `NEEDS_REVIEW` | `VERIFIED` | `SUPERSEDED`), `q`.
- **Response (`200 OK`):** Array of scheme catalogue summaries including `id`, `slug`, `name`, `jurisdiction`, `department`, `category`, `description`, `official_url`, `application_url`, `current_version_label`, `review_status`, and `primary_source`.

---

### 2.3 Get Scheme Detail
`GET /api/schemes/{scheme_id}`
- **Path Param:** `scheme_id` (UUID or `slug`).
- **Response (`200 OK`):** Full scheme details, current `scheme_version`, `review_status`, `effective_from`, `effective_to`, `source_documents[]` (`title`, `issuing_authority`, `official_url`, `publication_date`, `accessed_at`, `verification_status`), structured `rules[]` separated from explanatory notes, and official non-approval disclaimer.

---

### 2.4 Create Synthetic / Assisted Case
`POST /api/cases`
- **Request Body:**
```json
{
  "case_ref": "NS-DEMO-001",
  "language": "en",
  "actor_mode": "CITIZEN",
  "consent_flag": true,
  "profile": {
    "applicant": {
      "age_years": 28,
      "state": "Maharashtra",
      "district": "Pune",
      "category": "SC"
    },
    "household": {
      "parent_guardian_annual_income": 310000
    },
    "education": {
      "ssc_passed": true,
      "institution_mh_recognized": true,
      "professional_course": true,
      "admitted_through_cap": null
    },
    "evidence": {
      "income_certificate": "NOT_REQUESTED"
    }
  }
}
```
- **Validation Rules:** Reject sensitive personal identifiers (`aadhaar`, `pan`, `bank_account_number`, `otp`, `password`) if submitted; preserve `null` as `UNKNOWN`; auto-generate a non-sensitive random `case_ref` if omitted.
- **Response (`201 Created`):** Case summary with `case_id`, `case_ref`, `created_at_utc`, `profile`, `detected_conflicts_count`.

---

### 2.5 Get Case & Update Profile Facts
`GET /api/cases/{case_id}`  
`PATCH /api/cases/{case_id}/profile`
- **Purpose:** Update specific profile facts or evidence statuses while keeping field provenance (`value_source`, `original_value_json`) and creating immutable `audit_events`. Also runs conflict detection against any attached synthetic sample records.
- **Response (`200 OK`):** Updated case profile, `facts[]`, `unresolved_conflicts[]`, and `missing_required_fields[]`.

---

### 2.6 Discover Candidate Schemes
`POST /api/cases/{case_id}/discover`
- **Purpose:** Deterministically filter and evaluate candidate schemes against the case profile without opaque AI ranking.
- **Response (`200 OK`):**
```json
{
  "case_id": "uuid",
  "case_ref": "NS-DEMO-001",
  "candidates": [
    {
      "scheme_id": "uuid",
      "scheme_slug": "mh-post-matric-freeship-sc",
      "scheme_name": "Post-Matric Tuition Fee and Examination Fee (Freeship)",
      "jurisdiction": "Maharashtra",
      "department": "Social Justice and Special Assistance Department",
      "outcome_badge": "MANUAL_REVIEW",
      "scheme_version_label": "source-snapshot-2026-12-needs-review",
      "review_status": "NEEDS_REVIEW",
      "filtering_inputs": ["applicant.state=Maharashtra", "applicant.category=SC"],
      "official_url": "https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AE0CB048159E784170A4F3BD768B3A64E4772B0EF7B9990B2",
      "source_title": "MahaDBT: Post-Matric Tuition Fee and Examination Fee (Freeship)"
    }
  ],
  "disclaimer": "Informational assistance only; department rules and final decision prevail."
}
```
*(Note: No percentage match scores or invented readiness rankings are returned.)*

---

### 2.7 Evaluate One Scheme Version
`POST /api/cases/{case_id}/evaluate/{scheme_id}`
- **Optional Request Body:** `{ "scheme_version": "string" }` (defaults to current version; rejects `SUPERSEDED` unless explicitly requested for historical inspection and forces `MANUAL_REVIEW`).
- **Behavior:** Runs deterministic rule engine, creates one `evaluations` row and all `evaluation_rule_results` rows inside a **single DB transaction**.
- **Response (`200 OK`):**
```json
{
  "evaluation_id": "eval-demo-001",
  "case_id": "uuid",
  "scheme_slug": "mh-post-matric-freeship-sc",
  "scheme_version_label": "source-snapshot-2026-12-needs-review",
  "scheme_version_status": "NEEDS_REVIEW",
  "aggregate_status": "MANUAL_REVIEW_REQUIRED",
  "results": [
    {
      "rule_id": "uuid",
      "code": "STATE_MH",
      "title": "Maharashtra domicile / residence",
      "status": "PASS",
      "input_snapshot": { "applicant.state": "Maharashtra" },
      "expected_condition": "eq 'Maharashtra'",
      "explanation": "Supplied state is Maharashtra.",
      "evidence_status": "NOT_REQUESTED",
      "source": {
        "source_code": "S2",
        "title": "MahaDBT: Post-Matric Tuition Fee and Examination Fee (Freeship)",
        "official_url": "https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AE0CB048159E784170A4F3BD768B3A64E4772B0EF7B9990B2"
      },
      "rule_version": "source-snapshot-2026-12-needs-review"
    }
  ],
  "disclaimer": "Potential match based on information entered does not represent government approval. Final eligibility remains with the competent authority."
}
```

---

### 2.8 Get Evaluation Ledger
`GET /api/evaluations/{evaluation_id}`
- **Purpose:** Retrieve full stored rule-by-rule Explainable Eligibility Ledger, including `input_snapshot_json`, rule version, and source citations.

---

### 2.9 Get Scheme Document Checklist & Dependency Graph
`GET /api/schemes/{scheme_id}/documents`
- **Optional Query Param:** `case_id` (attaches current user evidence states `Available`, `Not available`, `In progress`, `Need help`).
- **Response (`200 OK`):** Grouped documents (`required`, `conditional`, `alternative`, `not_yet_verified`), graph `nodes[]`, `edges[]` (marking `mandatory: true` ONLY when `verification_status == "VERIFIED"` and `source_document_id` exists), `topological_order[]`, and `has_cycle: false`.

---

### 2.10 List & Resolve Case Conflicts
`GET /api/cases/{case_id}/conflicts`  
`POST /api/cases/{case_id}/conflicts/{conflict_id}/resolve`
- **Request Body:**
```json
{
  "action": "CONFIRM_B",
  "corrected_value": null,
  "actor_type": "CITIZEN",
  "resolution_note": "Confirmed synthetic income certificate record value after review."
}
```
- **Allowed `action` values:** `CONFIRM_A` | `CONFIRM_B` | `CORRECTED_VALUE` | `KEEP_UNRESOLVED`.
- **Behavior:** Never deletes prior conflict record or original value. Writes immutable `audit_events` row and re-evaluates affected rules.

---

### 2.11 Generate Readiness Report (JSON / Print HTML / PDF)
`POST /api/cases/{case_id}/report`
- **Query Param:** `format` = `json` (default) | `pdf` | `html`
- **Response (`200 OK`):**
  - `json`: Complete readiness payload (`case_ref`, `generated_at_utc`, `generated_at_ist`, `language`, `candidate_schemes[]`, `ledger_summary[]`, `missing_or_conflicting_facts[]`, `ordered_documents[]`, `official_next_steps[]`, `sources[]`, `disclaimer`).
  - `pdf`: `application/pdf` binary generated offline via ReportLab.
  - `html`: Print-ready HTML document.

---

### 2.12 Curator / Admin Endpoints (Phase 5)
- `GET /api/curator/schemes` — list all schemes and rule versions with verification status.
- `POST /api/curator/scheme-versions/{version_id}/test-cases` — execute deterministic regression test cases before publication.
- `POST /api/curator/scheme-versions/{version_id}/verify` — enforce B4 activation gate (official source + cycle-free doc graph + boundary tests) before allowing `VERIFIED`.
