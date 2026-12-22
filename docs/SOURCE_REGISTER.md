# NagrikSetu — Source Register & Governance Policy

All official sources below were documented in the **NagrikSetu Antigravity Build Blueprint** (checked 22 December 2026). **No scheme pack may be activated (`review_status = VERIFIED`) until a project curator verifies the latest Government Resolution (GR) / official portal wording and passes the B4 activation gate.**

---

## 1. Candidate Scheme Sources

| Source ID | Scheme / Subject | Issuing Authority | Official URL | Snapshot Date & Notes | Initial Status |
| --- | --- | --- | --- | --- | --- |
| `S1` | GW-2 Problem Statement | Incursion 2027 Organizers | Event PDF / team problem-statement artifact | Primary problem definition for NagrikSetu GW-2 | `REFERENCE` |
| `S2` | Post-Matric Tuition Fee and Examination Fee (Freeship) | Maharashtra MahaDBT / Social Justice and Special Assistance Department | https://mahadbt.maharashtra.gov.in/SchemeData/SchemeData?str=E9DDFA703C38E51AE0CB048159E784170A4F3BD768B3A64E4772B0EF7B9990B2 | Checked `2026-12-22`. Lists SC/Neo-Buddhist, Maharashtra domicile, SSC pass, MH-recognized institution, CAP for professional courses, parent/guardian income > ₹2.5 lakh. Verify current GR before setting `VERIFIED`. | `NEEDS_REVIEW` |
| `S3` | PM-KISAN Operational Guidelines | Ministry of Agriculture & Farmers Welfare, Govt. of India | https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf | Marked *"revised as on 29.03.2020"*. Date-sensitive; check newer amendments & exclusion circulars before activating rules. Keep `MANUAL_REVIEW`. | `NEEDS_REVIEW` |
| `S4` | Mukhyamantri Majhi Ladki Bahin | Maharashtra Women & Child Development Department | https://maharashtra.gov.in/Site/Upload/Pdf/Women-Child-Development-Department.pdf | Annual Programme Budget 2026–27, Section 2.20. Contains historical 31 Aug 2024 deadline in procedure text; do not carry outdated deadline into UI. Cross-check live portal/GR before activating. | `NEEDS_REVIEW` |

---

## 2. API & Reuse Policy Sources

| Source ID | Resource | Official URL | Policy Constraint |
| --- | --- | --- | --- |
| `S5` | API Setu myScheme API collection | https://directory.apisetu.gov.in/api-collection/myscheme | API listing does not grant access or credentials. Future integration only. |
| `S6` | API Setu Standard Operating Procedure | https://cdn.apisetu.gov.in/portal/assets/SOP-APISETU.pdf | Requires formal consumer registration, subscription, and publisher approval before credentials. |
| `S7` | myScheme Terms of Use | https://search.myscheme.gov.in/terms-of-use | **Prohibits unauthorized scraping or automated copying.** Never build a scraper for myScheme. |
| `S8` | myScheme FAQ | https://www.myscheme.gov.in/faqs | Reference for official portal handover workflow. |
| `E1` | Incursion 2027 Participant & Judging Guidance | Team-provided event guide | Controlling standard for synthetic data, privacy, and no fabricated statistics. |

---

## 3. Scheme Activation Gate (B4 Checklist)

Before changing any `scheme_version.review_status` from `NEEDS_REVIEW` to `VERIFIED`:
1. Confirm the official source URL is live and belongs to the relevant government issuing authority.
2. Verify scheme year, GR number, and effective/expiry dates.
3. Have a second team member independently verify all transcribed eligibility & exclusion clauses.
4. Verify required, conditional, and alternative documents and prerequisite edges.
5. Add boundary, missing-value, and conflicting-record unit tests.
6. Record `accessed_at`, `verified_by`, `verified_at`, and `notes` on the `source_documents` and `scheme_versions` records.
