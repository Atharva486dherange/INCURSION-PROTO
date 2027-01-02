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

## Round 2 local verification · 1 January 2027

The organizer update allows a team-built myScheme-style catalogue and clearly labelled synthetic examples. The [Round 2 description](ROUND_2.md) gives the metrics, denominators and limitations. The team must still independently validate all 22 scheme snapshots and individual document references before any authoritative use.

| Check | Observed |
| --- | --- |
| Native backend | 67 tests passed on Python 3.12 using a fresh environment with pinned direct requirements. SQLite migrations 0001 and 0002 applied and Alembic found no further schema changes. |
| Frontend | 23 tests passed. TypeScript, native Vite build and Pages build succeeded. Vite warns about a large initial bundle. |
| Packaged API | Tested the actual worker package with synthetic data. Case key enforcement, preparation, conflict decisions, replay, templates, report and passport passed. |
| Browser | Chromium loaded the bundled Pages files from local disk with remote requests blocked. The farmer journey reached five prepared records and downloaded a two-page PDF. Incomplete, conflicting and student profiles worked. The student result survived reload. Home, demo, directory, checklist, readiness and sources fit a 390 px viewport. |
| Security | Separate per-case tokens protect stored data. Validation redaction, request limits, development-only API docs and restricted CORS were exercised locally. See [remaining responsibilities](SECURITY_AND_PRIVACY.md). |
| Docker | Compose configuration accepted a test password and rejected the missing value. The Docker engine was unavailable, so PostgreSQL runtime checks remain open. |

No real citizen data, payments or official applications were used. The live model was not exercised in this verification. The optional local model path was checked with controlled test responses. No GitHub publication or external access check is part of these results.

## Guide and document checklist · 2 January 2027

- [x] Keep the existing 45 audio clips and add actions in English, Hindi and Marathi for search, profile questions, eligibility, documents and readiness.
- [x] Check registration and sign-in with synthetic profiles, including returning to a scheme selected before sign-in.
- [x] Align document names, issuing authorities and status controls. Check all 22 catalogue schemes at 390 px and exercise the remaining-items filter in light and dark themes.
- [x] Label the five reading sliders for keyboard and screen reader users and move the accessibility control into the mobile header.
- [x] Run 26 frontend tests and the Pages package checks. All 44 eligibility fixtures, 94 checklist checks and 23 uncertainty cases passed. These tests check the bundled examples. Source verification remains a separate task.

## Repeat locally

Follow the [README](../README.md). From backend run `python -m pytest -q`, `python -m alembic upgrade head` and `python -m alembic check` against a disposable local SQLite database. From frontend run `npm test`, `npm run build` and `npm run build:pages`. The last command replaces the generated site files. From the root run `python scripts/audit-catalogue.py` and `python scripts/preview_round2.py`.

Next review the walkthrough with the team and confirm publication permissions. Verify any eventual submission links separately in a signed-out session.
