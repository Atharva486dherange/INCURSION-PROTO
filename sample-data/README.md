# Sample Data & Synthetic Seed Packs

This directory stores manually curated, source-linked data packs and **strictly synthetic** test artifacts for NagrikSetu:

- `schemes/` — Curated JSON scheme rule packs and document dependency definitions (each linked to an official source in `docs/SOURCE_REGISTER.md` with explicit `review_status`).
- `profiles/` — Synthetic citizen profiles and controlled mock sample records (e.g., `NS-DEMO-001`, `NS-DEMO-014`). Zero real personal identifiers allowed.
- `expected_results/` — Deterministic expected rule-by-rule outputs for regression tests (`TC-01`–`TC-08`).

> **Rule:** Never mark a seeded scheme rule pack `VERIFIED` until it passes the B4 source verification gate.
