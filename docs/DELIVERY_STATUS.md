# GW-2 delivery status

## Completed

- [x] Review the supplied GW-2 material, existing app and myScheme reference.
- [x] Build a distinctive responsive landing page with featured guides, category browsing, department navigation and a persistent theme setting.
- [x] Align the finder, results, scheme details, document checklist and readiness pages with the shared visual system.
- [x] Add 22 source-linked schemes, including 11 Maharashtra and 11 Central programmes.
- [x] Connect scheme-specific questions to the backend evaluator and show conditional document preparation.
- [x] Support synthetic case review, conflict resolution, PDF reports and the GW-2 exercise.
- [x] Remove unused frontend components and keep generated local files out of version control.
- [x] Run the backend and frontend test suites and build the production frontend.

## Profile and accessibility update

- [x] Add a new independent bridge-and-sun mark and responsive profile access screens.
- [x] Require a tab-local synthetic profile for scheme details, screening and checklists.
- [x] Show potential matches from the deterministic evaluator and expose catalogue provenance.
- [x] Prefer available natural voices, offer voice selection and support device, light and dark appearance.
- [x] Inspect desktop and mobile homepage and profile access layouts in the browser.
- [x] Record the catalogue's review and document-provenance gaps in [the audit](SOURCE_AUDIT.md).

## Verification limits

The bundled government snapshots require curator review. The exercise uses fictional fixtures and reports measured results for those fixtures. Scheme rules and application windows can change.

The local SQLite flow and production build have been exercised. Docker with live PostgreSQL and external hosting have not been verified in this environment. Desktop homepage and 390-pixel mobile previews of the homepage, finder, directory and checklist were inspected in Chrome. Interaction tests cover navigation, filtering and document progress.

The official event material references separate organizer rule packs and personas that were not available in the workspace. Confirm the final submission timer in the organizer portal.

## Competitive upgrade verification

- [x] Run the FastAPI citizen journey in the Pages worker, including conflict resolution and PDF export.
- [x] Install and verify the official Ollama Windows distribution and Gemma 3 4B model on the local machine.
- [x] Run SetuAI against a synthetic Maharashtra scholarship in English, Hindi and Marathi.
- [x] Add SetuGuide transcripts and opt-in speech, shared preparation, ranked questions, recorded replay and multi-scheme passports.
- [x] Add four judge scenarios, measured validation and an illustrated walkthrough.
- [x] Run 54 backend tests, 11 frontend tests and the packaged Pages service checks.

The local model runs through native FastAPI. The public Pages site uses deterministic multilingual explanations. Remote model inference is unavailable. Browser-based visual verification was blocked by the Windows computer-use URL policy. The published package was checked by downloading and executing the deployed Python files.
