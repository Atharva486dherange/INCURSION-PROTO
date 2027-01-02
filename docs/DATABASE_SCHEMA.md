# NagrikSetu — Database Schema Specification

**Database:** PostgreSQL 16 (UTC timestamps stored in DB; displayed in `Asia/Kolkata` on UI)  
**ORM / Migrations:** SQLAlchemy 2 + Alembic (`backend/migrations/`)  
**JSONB Policy:** Use `JSONB` strictly for flexible rule values/conditions and synthetic profile snapshots. Keep provenance (`source_document_id`), statuses, timestamps, and foreign keys as explicit relational columns.

## Implemented storage

Migration `0002` adds the nullable access digest to citizen_cases. Legacy rows remain stored but inaccessible with a case ID alone. SQLite timestamps are normalized to UTC when read.

Migration `0001` creates `citizen_cases`, `case_conflicts`, `audit_events`, `evaluations`, and `evaluation_rule_results`. Evaluations and their rule rows are written in one transaction. Cases store a synthetic profile snapshot and audit events retain the previous and next snapshots. Rule, scheme version, and source IDs refer to the versioned JSON catalogue packaged with the app. The relational catalogue and per-field fact tables below describe the planned schema and are not created by this revision.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    schemes ||--o{ scheme_versions : "has versions"
    source_documents ||--o{ scheme_versions : "grounds"
    source_documents ||--o{ eligibility_rules : "cites"
    source_documents ||--o{ scheme_documents : "cites"
    source_documents ||--o{ document_dependencies : "verifies"
    scheme_versions ||--o{ eligibility_rules : "contains"
    scheme_versions ||--o{ scheme_documents : "requires"
    documents ||--o{ scheme_documents : "referenced in"
    documents ||--o{ document_dependencies : "prerequisite_of"
    citizen_cases ||--o{ case_facts : "tracks facts"
    citizen_cases ||--o{ evaluations : "evaluated in"
    citizen_cases ||--o{ case_conflicts : "flags conflicts"
    citizen_cases ||--o{ audit_events : "audits"
    scheme_versions ||--o{ evaluations : "evaluated against"
    evaluations ||--o{ evaluation_rule_results : "records ledger"
    eligibility_rules ||--o{ evaluation_rule_results : "evaluated rule"
```

---

## 2. Core Enumerations

- `verification_status_enum`: `DRAFT`, `NEEDS_REVIEW`, `VERIFIED`, `SUPERSEDED`
- `scheme_status_enum`: `ACTIVE`, `DRAFT`, `ARCHIVED`
- `rule_status_enum`: `PASS`, `FAIL`, `UNKNOWN`, `NEEDS_EVIDENCE`, `MANUAL_REVIEW`, `NOT_APPLICABLE`
- `aggregate_readiness_enum`: `READY_FOR_OFFICIAL_HANDOVER`, `MORE_INFORMATION_REQUIRED`, `MANUAL_REVIEW_REQUIRED`, `NOT_A_MATCH_BASED_ON_KNOWN_FACTS`
- `requirement_type_enum`: `REQUIRED`, `CONDITIONAL`, `ALTERNATIVE`
- `doc_relation_type_enum`: `REQUIRED_FOR`, `PREREQUISITE_OF`, `ISSUED_BY`, `SUPPORTS_CRITERION`, `ALTERNATIVE_TO`
- `evidence_state_enum`: `NOT_REQUESTED`, `AVAILABLE`, `NOT_AVAILABLE`, `IN_PROGRESS`, `NEED_HELP`
- `conflict_status_enum`: `UNRESOLVED`, `RESOLVED_CONFIRMED_A`, `RESOLVED_CONFIRMED_B`, `RESOLVED_CORRECTED`, `KEPT_FOR_MANUAL_REVIEW`
- `actor_type_enum`: `CITIZEN`, `FAMILY_HELPER`, `CSC_OPERATOR`, `CURATOR`, `SYSTEM`

---

## 3. Table Definitions (13 Tables)

### 3.1 `schemes`
Catalogue of Maharashtra and Central welfare schemes.
- `id` (`UUID`, PK)
- `slug` (`VARCHAR(120)`, UNIQUE, NOT NULL) — e.g. `mh-post-matric-freeship-sc`
- `name` (`VARCHAR(255)`, NOT NULL)
- `jurisdiction` (`VARCHAR(64)`, NOT NULL) — `Maharashtra` | `Central`
- `department` (`VARCHAR(255)`, NOT NULL)
- `category` (`VARCHAR(120)`, NOT NULL) — e.g. `Education`, `Agriculture`, `Women & Child`
- `description` (`TEXT`, NOT NULL)
- `official_url` (`TEXT`, NOT NULL)
- `application_url` (`TEXT`, NOT NULL)
- `status` (`scheme_status_enum`, NOT NULL, DEFAULT `DRAFT`)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)

### 3.2 `source_documents`
Source provenance and freshness registry. Every active rule and mandatory document edge must link here.
- `id` (`UUID`, PK)
- `source_code` (`VARCHAR(80)`, UNIQUE, NOT NULL) — e.g. `MH_MAHADBT_FREESHIP_PAGE_2026_12`
- `title` (`VARCHAR(255)`, NOT NULL)
- `issuing_authority` (`VARCHAR(255)`, NOT NULL)
- `official_url` (`TEXT`, NOT NULL)
- `publication_date` (`DATE`, NULLABLE)
- `accessed_at` (`TIMESTAMPTZ`, NOT NULL)
- `section_reference` (`VARCHAR(255)`, NULLABLE)
- `verification_status` (`verification_status_enum`, NOT NULL, DEFAULT `NEEDS_REVIEW`)
- `verified_by` (`VARCHAR(120)`, NULLABLE)
- `verified_at` (`TIMESTAMPTZ`, NULLABLE)
- `notes` (`TEXT`, NULLABLE)

### 3.3 `scheme_versions`
Immutable rule-pack snapshots. **Never overwrite an existing version**; create a new version and mark the previous one `SUPERSEDED`.
- `id` (`UUID`, PK)
- `scheme_id` (`UUID`, FK -> `schemes.id`, NOT NULL)
- `version_label` (`VARCHAR(100)`, NOT NULL) — unique per `scheme_id`
- `effective_from` (`DATE`, NULLABLE)
- `effective_to` (`DATE`, NULLABLE)
- `source_document_id` (`UUID`, FK -> `source_documents.id`, NOT NULL)
- `review_status` (`verification_status_enum`, NOT NULL, DEFAULT `DRAFT`)
- `verified_by` (`VARCHAR(120)`, NULLABLE)
- `verified_at` (`TIMESTAMPTZ`, NULLABLE)
- `is_current` (`BOOLEAN`, NOT NULL, DEFAULT `false`)
- `notes` (`TEXT`, NULLABLE)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)
- Constraints: `UNIQUE (scheme_id, version_label)`

### 3.4 `eligibility_rules`
Atomic, typed deterministic criteria belonging to a `scheme_version`.
- `id` (`UUID`, PK)
- `scheme_version_id` (`UUID`, FK -> `scheme_versions.id`, NOT NULL)
- `code` (`VARCHAR(100)`, NOT NULL)
- `title` (`VARCHAR(255)`, NOT NULL)
- `field_path` (`VARCHAR(160)`, NOT NULL) — e.g. `applicant.age_years`
- `operator` (`VARCHAR(40)`, NOT NULL) — validated against allowed operator set
- `value_json` (`JSONB`, NOT NULL)
- `group_id` (`VARCHAR(64)`, NULLABLE) — supports explicit `ALL` / `ANY` boolean groups
- `group_operator` (`VARCHAR(10)`, NOT NULL, DEFAULT `'ALL'`) — `ALL` | `ANY`
- `applies_when_json` (`JSONB`, NULLABLE) — conditional trigger expression
- `required` (`BOOLEAN`, NOT NULL, DEFAULT `true`)
- `requires_evidence_doc_slug` (`VARCHAR(120)`, NULLABLE) — triggers `NEEDS_EVIDENCE` if proof unconfirmed
- `missing_status` (`rule_status_enum`, NOT NULL, DEFAULT `'UNKNOWN'`)
- `explanation_template` (`TEXT`, NOT NULL)
- `source_document_id` (`UUID`, FK -> `source_documents.id`, NOT NULL)
- `display_order` (`INTEGER`, NOT NULL, DEFAULT `0`)
- Constraints: `UNIQUE (scheme_version_id, code)`

### 3.5 `documents`
Reusable canonical document definitions.
- `id` (`UUID`, PK)
- `slug` (`VARCHAR(120)`, UNIQUE, NOT NULL)
- `name` (`VARCHAR(255)`, NOT NULL)
- `description` (`TEXT`, NOT NULL)
- `issuing_authority` (`VARCHAR(255)`, NOT NULL)
- `official_url` (`TEXT`, NULLABLE)
- `document_type` (`VARCHAR(80)`, NOT NULL) — e.g. `CERTIFICATE`, `IDENTITY`, `ACADEMIC`, `LAND_RECORD`, `ADMISSION`

### 3.6 `scheme_documents`
Scheme-version-specific required, conditional, or alternative evidence rules.
- `id` (`UUID`, PK)
- `scheme_version_id` (`UUID`, FK -> `scheme_versions.id`, NOT NULL)
- `document_id` (`UUID`, FK -> `documents.id`, NOT NULL)
- `requirement_type` (`requirement_type_enum`, NOT NULL)
- `condition_json` (`JSONB`, NULLABLE)
- `supports_rule_code` (`VARCHAR(100)`, NULLABLE)
- `why_needed` (`TEXT`, NOT NULL)
- `source_document_id` (`UUID`, FK -> `source_documents.id`, NOT NULL)

### 3.7 `document_dependencies`
Directed edges for Document Dependency Intelligence. Cycle detection runs on required/prerequisite edges before publication.
- `id` (`UUID`, PK)
- `prerequisite_document_id` (`UUID`, FK -> `documents.id`, NOT NULL)
- `target_document_id` (`UUID`, FK -> `documents.id`, NOT NULL)
- `relation_type` (`doc_relation_type_enum`, NOT NULL)
- `source_document_id` (`UUID`, FK -> `source_documents.id`, NOT NULL)
- `verification_status` (`verification_status_enum`, NOT NULL, DEFAULT `NEEDS_REVIEW`)
- `notes` (`TEXT`, NULLABLE)
- Constraints: `CHECK (prerequisite_document_id <> target_document_id)`

### 3.8 `citizen_cases`
Synthetic or consented assisted case header. Contains **no** Aadhaar, PAN, bank account numbers, OTPs, or real certificates.
- `id` (`UUID`, PK)
- `case_ref` (`VARCHAR(40)`, UNIQUE, NOT NULL) — e.g. `NS-DEMO-001` or random non-sensitive ID
- `profile_json` (`JSONB`, NOT NULL)
- `language` (`VARCHAR(10)`, NOT NULL, DEFAULT `'en'`)
- `actor_mode` (`VARCHAR(32)`, NOT NULL, DEFAULT `'CITIZEN'`) — `CITIZEN` | `FAMILY_HELPER` | `CSC_OPERATOR`
- `consent_flag` (`BOOLEAN`, NOT NULL, DEFAULT `false`)
- `is_synthetic` (`BOOLEAN`, NOT NULL, DEFAULT `true`)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)

### 3.9 `case_facts`
Fact-level values and provenance per field path. Preserves original submitted value even after correction.
- `id` (`UUID`, PK)
- `case_id` (`UUID`, FK -> `citizen_cases.id`, NOT NULL)
- `field_path` (`VARCHAR(160)`, NOT NULL)
- `value_json` (`JSONB`, NULLABLE)
- `original_value_json` (`JSONB`, NULLABLE)
- `value_source` (`VARCHAR(100)`, NOT NULL) — e.g. `citizen_profile`, `synthetic_income_certificate_record`
- `evidence_state` (`evidence_state_enum`, NOT NULL, DEFAULT `'NOT_REQUESTED'`)
- `captured_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)
- `updated_by` (`VARCHAR(80)`, NOT NULL)

### 3.10 `evaluations`
One scheme evaluation for a case against an exact `scheme_version_id`.
- `id` (`UUID`, PK)
- `case_id` (`UUID`, FK -> `citizen_cases.id`, NOT NULL)
- `scheme_version_id` (`UUID`, FK -> `scheme_versions.id`, NOT NULL)
- `aggregate_status` (`aggregate_readiness_enum`, NOT NULL)
- `scheme_version_status` (`verification_status_enum`, NOT NULL)
- `evaluated_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)
- `engine_version` (`VARCHAR(40)`, NOT NULL)

### 3.11 `evaluation_rule_results`
Rule-by-rule audit ledger. Inserted atomically in the **same transaction** as its parent `evaluations` row.
- `id` (`UUID`, PK)
- `evaluation_id` (`UUID`, FK -> `evaluations.id`, NOT NULL)
- `rule_id` (`UUID`, FK -> `eligibility_rules.id`, NOT NULL)
- `source_document_id` (`UUID`, FK -> `source_documents.id`, NOT NULL)
- `status` (`rule_status_enum`, NOT NULL)
- `input_snapshot_json` (`JSONB`, NOT NULL)
- `explanation` (`TEXT`, NOT NULL)
- `evaluated_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)

### 3.12 `case_conflicts`
Explicit record of contradicting facts across sources. Never auto-resolved.
- `id` (`UUID`, PK)
- `case_id` (`UUID`, FK -> `citizen_cases.id`, NOT NULL)
- `field_path` (`VARCHAR(160)`, NOT NULL)
- `value_a_json` (`JSONB`, NULLABLE)
- `source_a` (`VARCHAR(120)`, NOT NULL)
- `source_a_date` (`TIMESTAMPTZ`, NULLABLE)
- `value_b_json` (`JSONB`, NULLABLE)
- `source_b` (`VARCHAR(120)`, NOT NULL)
- `source_b_date` (`TIMESTAMPTZ`, NULLABLE)
- `status` (`conflict_status_enum`, NOT NULL, DEFAULT `'UNRESOLVED'`)
- `resolution_note` (`TEXT`, NULLABLE)
- `resolved_value_json` (`JSONB`, NULLABLE)
- `resolved_at` (`TIMESTAMPTZ`, NULLABLE)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)

### 3.13 `audit_events`
Append-only audit log for every profile update, correction, conflict review action, and curator verification change.
- `id` (`UUID`, PK)
- `case_id` (`UUID`, FK -> `citizen_cases.id`, NULLABLE)
- `actor_type` (`actor_type_enum`, NOT NULL)
- `action` (`VARCHAR(100)`, NOT NULL)
- `entity_type` (`VARCHAR(80)`, NOT NULL)
- `entity_id` (`VARCHAR(120)`, NOT NULL)
- `payload_json` (`JSONB`, NOT NULL)
- `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `now()`)

---

## 4. Key Indexes & Integrity Constraints

- `idx_schemes_jurisdiction_status` on `schemes(jurisdiction, status)`
- `idx_scheme_versions_scheme_current` on `scheme_versions(scheme_id, is_current)`
- `idx_case_facts_case_field` on `case_facts(case_id, field_path)`
- `idx_evaluations_case_scheme` on `evaluations(case_id, scheme_version_id, evaluated_at DESC)`
- `idx_case_conflicts_case_status` on `case_conflicts(case_id, status)`
- `idx_audit_events_case_created` on `audit_events(case_id, created_at DESC)`
