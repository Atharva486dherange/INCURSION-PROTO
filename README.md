# NagrikSetu

An independent scheme discovery and application-readiness prototype for INCURSION 2027, Glass Wall GW-2. The catalogue covers 11 Maharashtra and 11 Central schemes.

NagrikSetu provides informational screening. The relevant government authority makes all eligibility and benefit decisions. The app cannot issue certificates or submit applications. Confirm current rules and application windows on the linked official portals.

## What works

- Search and browse the source-linked catalogue by category, department or government level.
- Answer general and scheme-specific questions. The backend evaluates the published screening conditions and explains missing or conflicting information.
- Track conditional document preparation, review a selected scheme and download a PDF readiness report.
- Explore the guided profile, synthetic conflict resolution and GW-2 exercise.
- Switch between light and dark themes and use responsive layouts. The landing page and navigation offer English, Hindi and Marathi. Detailed scheme content and some service screens remain in English.

All government scheme snapshots are marked for review. A potential match is a screening result, and official confirmation remains necessary. Use synthetic data for demonstrations.

## Run locally with Docker

From the project root, run

```powershell
docker compose up --build
```

Open [NagrikSetu](http://127.0.0.1:8000/). Compose runs the app and PostgreSQL. Stop it with `docker compose down`.

## Run locally without Docker

Use Node.js 24 and Python 3.14, or a compatible Python version with the dependencies installed.

```powershell
cd frontend
npm ci
npm run build
cd ../backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
$env:DATABASE_URL = 'sqlite:///./nagriksetu-demo.sqlite'
$env:NAGRIKSETU_STATIC_DIR = (Resolve-Path ../frontend/dist).Path
python -m alembic upgrade head
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open [NagrikSetu](http://127.0.0.1:8000/). The SQLite option is intended for local rehearsal. For frontend development, run `npm run dev` in `frontend` while the API runs on port 8000.

## Verification

```powershell
cd frontend
npm test
npm run build
cd ../backend
.\.venv\Scripts\python.exe -m pytest -q
```

API documentation is available at [OpenAPI docs](http://127.0.0.1:8000/docs). See [the source register](docs/SOURCE_REGISTER.md), [demo walkthrough](docs/DEMO_SCRIPT.md), [API guide](docs/API_SPECIFICATION.md) and [delivery status](docs/DELIVERY_STATUS.md).

## Catalogue maintenance

The shared catalogue lives in `backend/app/catalogue.json`. Each record includes screening predicates, question prompts, document notes and official references. The frontend imports this snapshot and the backend evaluates it. Update the source dates and review status when revising a record. Run the catalogue and journey tests after changes. Source-linked records still require independent curator review before use as authoritative guidance.

## Project layout

- `frontend/` contains the React and TypeScript application.
- `backend/` contains the FastAPI service, rule evaluator, report generator and migrations.
- `docs/` contains the problem mapping, source register and demo instructions.
- `database/` contains PostgreSQL initialization material.

## GitHub Pages

The root index.html and pages-assets/ contain the generated site for the repository's branch-based Pages publishing mode. After changing frontend code, regenerate and commit them from frontend/.

    npm run build:pages

The build targets /INCURSION-PROTO/ and uses hash-based navigation so page refreshes work on static hosting. The Actions workflow can also build and deploy the frontend when Pages uses GitHub Actions.

Pages hosts static files only. Catalogue browsing works without a server. Eligibility evaluation, conflict resolution and PDF reports need a separately running NagrikSetu FastAPI service. To connect an Actions deployment, set the repository Actions variable VITE_API_BASE_URL to the public API server origin, then rerun the workflow. Configure the API's CORS_ORIGINS to include the Pages site origin. The API URL is included in the public frontend build.