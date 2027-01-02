# NagrikSetu

An independent scheme discovery and application-readiness prototype for INCURSION 2027, Glass Wall GW-2. The catalogue covers 11 Maharashtra and 11 Central schemes.

NagrikSetu provides informational screening. The relevant government authority makes all eligibility and benefit decisions. The app cannot issue certificates or submit applications. Confirm current rules and application windows on the linked official portals.

## Try the Round 2 demo

Run `python scripts/preview_round2.py` from this directory with Python 3.12 or newer. Open [GW-2 on this computer](http://127.0.0.1:8791/INCURSION-PROTO/#/demo) in a current desktop browser. This preview serves the included Pages build over loopback. It needs no database setup, payment, AI key or external service. Allow time for the local Python worker to start. Press Ctrl+C in the terminal to stop the preview.

Choose **Open farmer scenario**, open the first possible match and select **Open checklist**. Mark the five fictional records ready, check readiness and download a PDF. Try the incomplete and conflicting scenarios next. Use only synthetic answers. Signing out keeps the profile in this tab. A shared tab is unsuitable for private use.

See [project details, dataset and measurements](docs/ROUND_2.md), the [four-minute demo guide](docs/DEMO_SCRIPT.md), and [Indian guidance and release limits](docs/SECURITY_AND_PRIVACY.md).

## What works

- Search and browse the source-linked catalogue by category, department or government level.
- Answer general and scheme-specific questions. The backend evaluates the published screening conditions and explains missing or conflicting information.
- Track conditional document preparation, review a selected scheme and download a PDF readiness report.
- Explore the guided profile, synthetic conflict resolution and GW-2 exercise.
- Open the round Citizen Voice Guide to hear instructions in English, Hindi or Marathi. Use its buttons to find schemes, focus a question, check the documents and review readiness for the selected scheme. [Guide walkthrough and testing](docs/GUIDE_RECORDINGS.md)
- Combine selected schemes in the Benefit Unlock Map, answer prioritised questions and inspect recorded eligibility changes.
- Download a multi-scheme Citizen Readiness Passport and use SetuAI with a local Gemma 3 4B model.
- Register or log in to a synthetic demo profile in the current tab. Sign-in returns to the landing page, with an optional link back to the page you opened. Scheme details, the finder and checklists require a profile. These profiles do not verify identity or provide real accounts.
- Switch between light, dark and device themes and use responsive layouts. The landing page and navigation offer English, Hindi and Marathi. Detailed scheme content and some service screens remain in English.

All government scheme snapshots are marked for review. A potential match is a screening result, and official confirmation remains necessary. Use synthetic data for demonstrations.

## Run locally with Docker

For a fresh installation, copy `.env.example` to `.env` if the file does not exist. Set a unique local `POSTGRES_PASSWORD` in that file. Keep it out of version control. Existing database volumes retain their original credentials. Changing the environment file alone does not rotate them. From the project root, run

```powershell
docker compose up --build
```

Open [NagrikSetu](http://127.0.0.1:8000/). Compose runs the app and PostgreSQL. Stop it with `docker compose down`.

Use fictional profiles only. Migration `0002` preserves older records but they cannot be reopened. Create new examples to receive a case key. Signing out does not erase stored cases. See [security and retention](docs/SECURITY_AND_PRIVACY.md) and [case access](docs/API_SPECIFICATION.md#case-access).

## Run locally without Docker

Use Node.js 24 and Python 3.12 or newer. Local checks used Python 3.12 and Windows PowerShell. The native build and the Pages build both write to frontend/dist, so rebuild for your chosen runtime before starting it.

```powershell
cd frontend
npm ci --ignore-scripts
npm run build
cd ../backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
$env:DATABASE_URL = 'sqlite:///./nagriksetu-demo.sqlite'
$env:NAGRIKSETU_STATIC_DIR = (Resolve-Path ../frontend/dist).Path
python -m alembic upgrade head
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log --no-proxy-headers
```

Open [NagrikSetu](http://127.0.0.1:8000/). The SQLite option is intended for local rehearsal. For frontend development, run `npm run dev` in `frontend` while the API runs on port 8000.

## Start the local model and app on Windows

After installing the frontend and backend dependencies, run `./scripts/start-setu-local.ps1` from the project root. Open [the local app](http://127.0.0.1:5173/). The script uses the portable Ollama installation when present and starts the native API with SetuAI enabled. Install `gemma3:4b` first using the instructions in [SetuAI setup](docs/SETUAI.md).

## Verification

```powershell
cd frontend
npm test
npm run build
cd ../backend
.\.venv\Scripts\python.exe -m pytest -q
```

In native development mode, API documentation is available at [OpenAPI docs](http://127.0.0.1:8000/docs). See [the catalogue audit](docs/SOURCE_AUDIT.md), [the source register](docs/SOURCE_REGISTER.md), [demo walkthrough](docs/DEMO_SCRIPT.md), [API guide](docs/API_SPECIFICATION.md) and [delivery status](docs/DELIVERY_STATUS.md).

## Catalogue maintenance

The catalogue is AI-assisted and source-linked. It is not a government dataset or live feed. All 22 records need independent review, and individual document entries lack source references. Run `python scripts/audit-catalogue.py` from the project root to repeat the structural audit.

The shared catalogue lives in `backend/app/catalogue.json`. Each record includes screening predicates, question prompts, document notes and official references. The frontend imports this snapshot and the backend evaluates it. Update the source dates and review status when revising a record. Run the catalogue and journey tests after changes. Source-linked records still require independent curator review before use as authoritative guidance.

## Project layout

- `frontend/` contains the React and TypeScript application.
- `backend/` contains the FastAPI service, rule evaluator, report generator and migrations.
- `docs/` contains the problem mapping, source register and demo instructions.
- `database/` contains PostgreSQL initialization material.

## GitHub Pages

The root index.html and pages-assets/ contain the generated site for the repository's branch-based Pages publishing mode. After changing the frontend, catalogue or backend, rebuild the static copy from frontend/. This command writes local assets only.

    npm run build:pages

The build targets /INCURSION-PROTO/ and uses hash-based navigation so page refreshes work on static hosting. The Actions workflow can also build and deploy the frontend when Pages uses GitHub Actions.

The Pages build runs the same FastAPI application in a dedicated browser worker using Pyodide and a tab-local SQLite database. The first interactive visit downloads approximately 22 MB. The published site uses multilingual catalogue templates for SetuAI. Local model inference requires the native FastAPI service and Ollama on the same machine.

See [Pages runtime](docs/PAGES_RUNTIME.md) and [SetuAI setup](docs/SETUAI.md). The short [original walkthrough](docs/nagriksetu-walkthrough.mp4) predates this revision. Use the separate Round 2 video for submission.

The repository is configured for the Pages path `/INCURSION-PROTO/#/demo`. Verify the public site, video and repository in a signed-out browser after authorized publication. The local preview URL cannot be submitted as a public link.
