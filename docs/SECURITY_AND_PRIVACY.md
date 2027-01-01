# Synthetic demo safeguards | 1 January 2027

NagrikSetu is an independent hackathon prototype. Use fictional answers only. No government affiliation, conformity assessment, security certification or permission to process real citizen records is claimed.

## What happens to a profile

The default Pages build keeps the database and case token in this tab. Signing out preserves a tab-local snapshot so a demo persona can return. Anyone with the same tab can switch profiles. Use an isolated private window for a rehearsal and close the entire window afterward. Downloads remain on disk. Browser session restoration and shared devices need special care.

Native FastAPI stores synthetic cases, changes, original values and reports’ evaluation records in the configured database. Signing out or resetting a screen does not erase those rows. There is no automatic expiry or remote revocation. Operators must isolate rehearsal storage, agree on a retention period and arrange authorized disposal. Do not reuse a production database. Version 0002 retains previous synthetic records without issuing keys for them. Start a new example. The Windows helper uses a fresh versioned file for previously unversioned databases.

## Implemented controls

- A case ID alone cannot authorize access. Each new case receives a separate random bearer credential. Only its digest is persisted in the native case table. The credential is scoped to that case and is readable by tab scripts. It does not verify a person's identity.
- Native mode limits request bodies to 64 KiB, queries to 2 KiB and requests per IP per process per minute to 120 ordinary and 10 explanation requests. Only one local model call runs at a time. Timeouts fall back to templates. Model calls target loopback with redirects and environment proxies disabled.
- Production disables interactive API documentation and defaults to same-origin access. Native HTML has a restrictive content policy. API responses disable storage. Input errors omit submitted data. Keep credentials out of URLs, reports and logs. Compose requires a unique database password and keeps PostgreSQL off host ports.
- The worker does not listen on a network port. Static host headers require separate inspection. A local profile selector is insufficient for a shared service. Never place API secrets in browser builds.

## India guidance and outstanding work

| Reference | Application to the prototype and next review |
| --- | --- |
| [GIGW 3.0](https://guidelines.india.gov.in/new-features-of-gigw-3-0/) | Use WCAG 2.1 AA as an accessibility benchmark. Keyboard navigation, labelled controls, responsive views and visible sources are partial measures. Complete assistive technology, contrast, language, policy and independent security reviews before any government deployment. |
| [CERT-In directions](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) and [FAQ](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf) | Determine whether the operator falls within scope. Covered entities must address clock synchronization, a designated contact, reporting specified incidents within six hours of noticing or being notified, and secure rolling 180-day ICT logs in India. A synthetic case history does not establish any of these operational controls. |
| [DPDP Act commencement notification](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf) and [DPDP Rules 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) | Commencement is phased. The November 2025 notifications schedule many processing duties and Rules 3, 5–16, 22 and 23 for 18 months after publication, in May 2027. Recheck amendments and applicability before collecting any personal data. Review notice, lawful processing, children’s data, access, correction, erasure, breach reporting, safeguards and retention with qualified counsel. |

Before a hosted or real-data pilot, identify accountable owners and incident contacts, verify hosting, transport security, origin settings, access revocation, shared rate limits, log redaction and retention, backups and restore, dependency advisories and applicable audit requirements. Arrange independent review. Use separate access-controlled operational logs and keep raw profiles and tokens out of them. Reassess if the deployment, dataset or law changes.
