"""Audit catalogue structure without contacting government portals."""
import json
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
schemes = json.loads((ROOT / "backend/app/catalogue.json").read_text(encoding="utf-8"))
allowed = {"mahabocw.in", "pfrda.org.in", "maandhan.in"}
errors = []
documents_without_source = 0
sources = set()
for scheme in schemes:
    slug = scheme["slug"]
    refs = {s["sourceId"]: s for s in scheme["sourceReferences"]}
    for source in refs.values():
        url = urlparse(source["officialUrl"])
        host = url.hostname or ""
        if url.scheme != "https" or not (host.endswith((".gov.in", ".nic.in")) or host in allowed):
            errors.append(f"{slug}: unexpected source host {host}")
        sources.add(source["officialUrl"])
    for rule in scheme["eligibilityCriteria"]:
        if rule.get("sourceRef") not in refs:
            errors.append(f"{slug}: missing source for rule {rule['code']}")
    for doc in scheme["requiredDocuments"]:
        if not doc.get("sourceRef"):
            documents_without_source += 1
        elif doc["sourceRef"] not in refs:
            errors.append(f"{slug}: unknown source for document {doc['id']}")

print(json.dumps({
    "schemes": len(schemes),
    "jurisdictions": dict(Counter(s["jurisdiction"] for s in schemes)),
    "review_statuses": dict(Counter(s["verificationStatus"] for s in schemes)),
    "rules": sum(len(s["eligibilityCriteria"]) for s in schemes),
    "documents": sum(len(s["requiredDocuments"]) for s in schemes),
    "documents_without_individual_source_reference": documents_without_source,
    "distinct_source_pages": len(sources),
    "structural_errors": errors,
}, indent=2))
raise SystemExit(bool(errors))
