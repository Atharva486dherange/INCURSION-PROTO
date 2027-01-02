# NagrikSetu API

The native development service publishes request and response schemas at [OpenAPI docs](http://127.0.0.1:8000/docs). All case data in the prototype should be synthetic.

## Catalogue

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service and database health |
| GET | `/api/schemes` | List the catalogue with optional `q`, `jurisdiction`, `category` and `review_status` filters |
| GET | `/api/schemes/{slug}` | Scheme rules, document notes and official sources |
| GET | `/api/schemes/{slug}/documents` | Scheme document definitions |
| GET | `/api/demo/exercise` | Synthetic catalogue metrics and five fictional teaching examples |

## Case access

`POST /api/cases` returns a new `case_token` once. Send `Authorization: Bearer <case_token>` on every request for that case, including its stored evaluations and case-based SetuAI. Keep the token out of URLs, logs and reports. The service stores only a digest in the case table. A missing or mismatched credential returns 404. Recreate legacy synthetic cases with a fresh profile. This is possession-based access, independent of the tab-local profile selector.

The native API rejects oversized requests with 413, long queries with 414 and excessive requests with 429. Follow the Retry-After header. Validation errors return 422 without echoing inputs. Database failures return 503.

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
| POST | `/api/cases/{case_id}/preparation` | Combined tasks and follow-ups for selected scheme slugs |
| GET | `/api/cases/{case_id}/replay` | Changes from up to the latest 100 audit events |
| POST | `/api/cases/{case_id}/passport` | Multi-scheme PDF |
| POST | `/api/setuai/explain` | Catalogue explanation or protected case explanation |

The profile uses nullable facts and boolean follow-up answers. The `consent_flag` must be true. Document states are keyed by catalogue document ID. The optional `conflict_sample=income` attaches a fictional comparison. Resolution accepts `CONFIRM_A`, `CONFIRM_B`, `CORRECTED_VALUE` or `KEEP_UNRESOLVED`, with `corrected_value` when applicable.

The evaluator returns individual rule outcomes and a screening result. The aggregate readiness status remains subject to the catalogue review gate. The official authority determines eligibility.
