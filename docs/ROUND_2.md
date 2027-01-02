# NagrikSetu | INCURSION 2027 · Glass Wall GW-2

## Project description

A family can know its circumstances without knowing a scheme name. NagrikSetu turns a few plain-language answers into a shortlist of Central and Maharashtra programmes, explains the checks behind each result and builds a document plan. It asks for missing facts, lets the applicant compare conflicting records and exports a printable readiness report. The applicant then follows the issuing authority’s official instructions. The prototype neither approves benefits nor submits applications.

## Implementation and impact

React, TypeScript, Vite and TanStack Query provide the interface. FastAPI and Pydantic validate the inputs. A deterministic Python evaluator checks dated conditions, NetworkX orders supported prerequisites, and ReportLab creates printable reports. SQLAlchemy and Alembic support native SQLite or PostgreSQL. The static Pages version runs the same service with Pyodide and SQLite in a browser worker. No external AI service is necessary. Optional local Gemma selects explanations from allowed evidence.

The checklist can help a family prepare before travelling to an office. The shared document view avoids listing the same task multiple times. Expected benefits such as fewer repeat visits have not been measured. A larger catalogue would need editorial review, source monitoring and benchmarks for initial download and full-catalogue evaluation. The browser worker isolates computation by tab and has a substantial initial download. A shared native deployment needs additional infrastructure controls.

## Data source, generation and limitations

The team built its own myScheme-style catalogue. No organizer dataset was used. The [source register](SOURCE_REGISTER.md) records public issuing-authority links and snapshot dates. The AI-assisted [catalogue](../backend/app/catalogue.json) contains 11 Maharashtra and 11 Central records, 110 screening rules and 107 document entries. The [structural audit](SOURCE_AUDIT.md) checks reference integrity, not the legal meaning of the rules. All 22 snapshots await independent review and the document entries lack individual citations. Unverified dependencies must not be treated as mandatory.

Only synthetic profiles, records and document states are used. There are no payments, real credentials, citizen numbers or certificate uploads. The team wrote [labelled examples](../backend/app/services/demo_profiles.py) with a matching baseline per scheme, one fact that changes the expected result and a reference list of document IDs. The [exercise](../backend/app/services/demo_exercise.py) also withholds that fact and checks a conflicting income case. The fictional community support exercise illustrates a verified dependency separately.

| Local fixture check | Measured result | Interpretation |
| --- | --- | --- |
| Eligibility screening accuracy | 44 / 44 | 22 possible matches and 22 known mismatches |
| Checklist completeness | 94 / 94 | Expected entries across the 22 baseline profiles. Exact order matched. Conditional alternatives explain why this denominator differs from 107. |
| Handling uncertainty | 23 / 23 | 22 missing facts prompted targeted questions. One income conflict required manual review. |

These examples share the catalogue’s assumptions. They measure regression behavior and cannot establish real-world accuracy, coverage, fairness or official eligibility. See [the demo guide](DEMO_SCRIPT.md) to reproduce the results.

## Handoff

Use the four-minute narrated MP4 supplied alongside the local source archive. Before submitting, obtain the team’s publication approval and verify the final public repository and video links while signed out. A live demo is optional. Only use a public build after checking that it matches this version. Do not submit a local URL.
