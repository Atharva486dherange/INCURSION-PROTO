# NagrikSetu — From Scheme Discovery to Benefit Readiness

**INCURSION 2027 · Glass Wall · Problem Statement GW-2**

NagrikSetu is an independent, deterministic welfare-scheme discovery and pre-application readiness assistant for Maharashtra and selected Central Government schemes. It helps citizens and assisted-service operators (CSC operators / family helpers) understand *which* schemes may apply, *why* each eligibility condition passes, fails, or remains unknown, *what* prerequisite documents are needed in sequence, and *where* incomplete or conflicting records require resolution before visiting an official government portal.

> **Important Prototype Notice:** NagrikSetu is an informational pre-application readiness prototype for INCURSION 2027 (GW-2). It is **not** affiliated with or endorsed by the Government of India or the Government of Maharashtra, does **not** issue or verify official certificates, does **not** approve benefits, and does **not** submit applications. Official department rules and portals prevail.

---

## Core Innovations

1. **Explainable Eligibility Ledger:** Rule-by-rule deterministic audit trail showing criterion, supplied input snapshot, expected condition, explicit outcome (`PASS`, `FAIL`, `UNKNOWN`, `NEEDS_EVIDENCE`, `MANUAL_REVIEW`, `NOT_APPLICABLE`), plain-language reason, rule version, and official source link.
2. **Document Dependency Intelligence:** Directed graph (NetworkX) linking documents, issuing authorities, criteria, and source-verified prerequisites (`REQUIRED_FOR`, `PREREQUISITE_OF`, `ISSUED_BY`, `SUPPORTS_CRITERION`, `ALTERNATIVE_TO`) with cycle validation and topological next-step ordering.
3. **Conflict & Uncertainty Resolution:** Missing facts default to `UNKNOWN` (never `false` or `0`), unverified proofs flag `NEEDS_EVIDENCE`, stale/unverified rule packs flag `MANUAL_REVIEW`, and contradictions between citizen input and synthetic sample records are surfaced side-by-side without auto-selection, backed by immutable `audit_events`.

---

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form, Zod, Lucide React
- **Backend:** Python 3.14, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, psycopg, NetworkX, ReportLab
- **Database:** PostgreSQL 16
- **Testing:** pytest + httpx (backend), Vitest + React Testing Library (frontend)

---

## Repository Structure

```text
nagriksetu/
├── AGENTS.md                   # Permanent architecture, data, UX, and governance rules
├── README.md                   # Project setup, run commands, and status
├── .gitignore                  # Excludes secrets (.env), build artifacts, virtualenvs
├── .env.example                # Environment variable template (no real secrets)
├── docker-compose.yml          # Local PostgreSQL service configuration
├── docs/                       # Specifications, architecture, schema, and API docs
├── database/                   # PostgreSQL initialization scripts and DB notes
├── sample-data/                # Curated source-linked schemes, synthetic profiles, test vectors
├── tests/                      # Cross-stack integration and contract test suites
├── backend/                    # FastAPI modular monolith + SQLAlchemy/Alembic + services
└── frontend/                   # React + TypeScript + Vite + Tailwind CSS application
```

---

## Quick Start (Current Initialization Phase)

### 1. Environment Configuration
Copy `.env.example` to `.env` (for root / Docker Compose) or `backend/.env` and `frontend/.env` as needed:

```powershell
Copy-Item .env.example .env
```

### 2. PostgreSQL Database (Optional for health check; required for full persistence)
If Docker Desktop / Docker Engine is available:

```powershell
docker compose up -d db
```

*(Note: If Docker is not installed on the local workstation, install PostgreSQL 16 locally and set `DATABASE_URL` in `.env`.)*

### 3. Backend Setup & Run (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Verify health endpoint:
- `GET http://localhost:8000/api/health`
- Interactive OpenAPI docs: `http://localhost:8000/docs`

Run backend tests:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest
```

### 4. Frontend Setup & Run (Windows PowerShell)

```powershell
cd frontend
npm install
npm run dev
```

Frontend dev server runs at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:8000`.

Build & test frontend:

```powershell
cd frontend
npm run build
npm test
```

---

## Verified Package Baseline (Phase 0)

- **Python Runtime:** `3.14.2`
- **Backend Packages (`backend/requirements.txt`):** `fastapi 0.168.4`, `pydantic 2.14.4`, `pydantic-settings 2.16.4`, `sqlalchemy 2.1.10`, `alembic 1.20.1`, `psycopg[binary] 3.3.10`, `networkx 3.7`, `reportlab 5.2.0`, `uvicorn 0.58.0`, `pytest 9.2.0`, `httpx 0.29.0`
- **Node / npm Runtime:** Node `v24.15.0`, npm `11.12.1`
- **Frontend Packages (`frontend/package-lock.json`):** `react 19.3.1`, `react-dom 19.3.1`, `react-router-dom 7.18.8`, `@tanstack/react-query 5.108.9`, `react-hook-form 7.94.0`, `zod 4.6.7`, `@hookform/resolvers 7.0.25`, `lucide-react 1.95.0`, `tailwindcss 4.3.5`, `@tailwindcss/vite 4.3.5`, `typescript 7.1.2`, `vite 8.4.5`, `vitest 5.1.2`

---

## Prototype Data & Privacy Policy

- All citizen profiles and application records in `sample-data/` are **100% synthetic**.
- NagrikSetu **never** collects Aadhaar numbers, PAN numbers, bank account numbers, OTPs, passwords, or real certificate uploads.
- Scheme data is manually curated from official guidelines listed in [docs/SOURCE_REGISTER.md](docs/SOURCE_REGISTER.md). No unauthorized scraping of `myScheme` or government portals is performed.
- The core application functions completely offline from external government APIs and without any LLM API key.
