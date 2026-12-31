# Catalogue audit

The catalogue is a project-curated, AI-assisted screening snapshot. It is not an official government dataset or a live government feed. Its source links point to public issuing-authority pages. Human review of the rules and documents is still required.

## Findings on 31 December 2026

- 22 schemes, 11 Maharashtra and 11 Central.
- 110 screening rules with scheme-level source references.
- 107 document entries across the schemes. None has an individual source reference. Treat the checklist as a preparation aid until each entry is checked against the relevant authority and application route.
- 32 distinct source URLs. All 22 schemes are marked NEEDS_REVIEW.
- The automated backend suite passed 54 tests, including example matching, missing answers and failing conditions for each scheme. These tests check implementation against the stored rules. They cannot establish that the rules are current or correct.

A limited availability check returned HTTP 200 for the MahaDBT Freeship source and the PM-KISAN guidelines PDF. The Maharashtra farm-mechanisation URL could not be checked because the TLS connection failed. No certificate warnings were bypassed. HTTP availability does not establish the accuracy of the extracted conditions.

## Repeat the structural audit

From the project root run

```powershell
python scripts/audit-catalogue.py
```

The audit checks rule references and source hosts and reports missing individual document references. It makes no requests to government portals. See [the source register](SOURCE_REGISTER.md) for scheme links and snapshot dates. Before marking a version verified, have a curator compare every condition and document with its current official source.
