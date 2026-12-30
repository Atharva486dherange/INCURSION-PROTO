# NagrikSetu API

The running service publishes request and response schemas at [OpenAPI docs](http://127.0.0.1:8000/docs). All case data in the prototype should be synthetic.

## Catalogue

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service and database health |
| GET | `/api/schemes` | List the catalogue with optional `q`, `jurisdiction`, `category` and `review_status` filters |
| GET | `/api/schemes/{slug}` | Scheme rules, document notes and official sources |
| GET | `/api/schemes/{slug}/documents` | Scheme document definitions |
| GET | `/api/demo/exercise` | Results for the fictional GW-2 exercise |

## Cases and reports

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/cases` | Create a synthetic case from the validated profile |
| GET | `/api/cases/{case_id}` | Read the case and conflicts |
| PATCH | `/api/cases/{case_id}/profile` | Update profile answers and document states |
| GET | `/api/cases/{case_id}/conflicts` | List recorded conflicts |
| POST | `/api/cases/{case_id}/conflicts/{conflict_id}/resolve` | Record an explicit resolution |
| POST | `/api/cases/{case_id}/discover` | Evaluate all schemes, optionally with `persist=false` |
| POST | `/api/cases/{case_id}/evaluate/{slug}` | Persist one scheme evaluation |
| GET | `/api/evaluations/{evaluation_id}` | Retrieve a stored evaluation |
| POST | `/api/cases/{case_id}/report` | Generate a report with `slug` and `format=json|html|pdf` query parameters |

The profile uses nullable facts and boolean follow-up answers. The `consent_flag` must be true. Document states are keyed by catalogue document ID. The optional `conflict_sample=income` attaches a fictional comparison. Resolution accepts `CONFIRM_A`, `CONFIRM_B`, `CORRECTED_VALUE` or `KEEP_UNRESOLVED`, with `corrected_value` when applicable.

The evaluator returns individual rule outcomes and a screening result. The aggregate readiness status remains subject to the catalogue review gate. The official authority determines eligibility.
