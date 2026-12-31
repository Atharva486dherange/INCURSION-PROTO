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

## Verification limits

The bundled government snapshots require curator review. The exercise uses fictional fixtures and reports measured results for those fixtures. Scheme rules and application windows can change.

The local SQLite flow and production build have been exercised. Docker with live PostgreSQL and external hosting have not been verified in this environment. Desktop homepage and 390-pixel mobile previews of the homepage, finder, directory and checklist were inspected in Chrome. Interaction tests cover navigation, filtering and document progress.

The official event material references separate organizer rule packs and personas that were not available in the workspace. Confirm the final submission timer in the organizer portal.

## 31 December release checklist

- [x] Reproduce the static-preview limitation on the submitted GitHub Pages URL.
- [x] Confirm that the D: working copy and the submitted main branch have the same starting commit.
- [ ] Connect the published site to FastAPI and exercise cases, conflicts, validation and downloadable reports.
- [ ] Add SetuGuide and a constrained multilingual SetuAI fallback.
- [ ] Rank missing answers, share document preparation across schemes and show eligibility replay.
- [ ] Add the Citizen Readiness Passport and four judge scenarios.
- [ ] Run the suites, verify sources, inspect desktop and phone journeys, and publish release evidence.

### Work log

The public homepage at revision 7927cbb explicitly disables personalised functions when no API URL is set. The first release task is to restore the same Python rule evaluator on the submitted URL. The 22 dated source snapshots stay marked for manual review.
