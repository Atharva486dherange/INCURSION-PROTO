"""Readiness report formats based on the same server evaluation."""

from datetime import UTC, datetime, timedelta, timezone
from html import escape
from io import BytesIO

from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from app.schemas.journey import CaseView, SchemeEvaluation
from app.services.journey import DISCLAIMER


def report_payload(case: CaseView, scheme: dict, result: SchemeEvaluation) -> dict:
    generated = datetime.now(UTC)
    ist = timezone(timedelta(hours=5, minutes=30), "IST")
    docs = {doc["id"]: doc for doc in scheme["requiredDocuments"]}
    return {
        "case_ref": case.case_ref,
        "generated_at_utc": generated.isoformat(),
        "generated_at_ist": generated.astimezone(ist).isoformat(),
        "scheme_name": scheme["name"],
        "aggregate_status": result.aggregate_status,
        "evaluation": result.model_dump(mode="json"),
        "steps": scheme["applicationProcedure"],
        "official_url": scheme["officialUrl"],
        "conflicts": [conflict.model_dump(mode="json") for conflict in case.conflicts],
        "documents": [
            {
                "name": docs[key]["name"], "id": key,
                "status": case.profile.document_states.get(key, "NOT_REQUESTED"),
                "conditional": key in result.conditional_documents,
                "guidance": docs[key]["whyNeeded"],
            }
            for key in result.ordered_documents
        ],
        "sources": scheme["sourceReferences"],
        "disclaimer": DISCLAIMER,
    }


def report_sections(payload: dict) -> list[tuple[str, list[str]]]:
    rows = payload["evaluation"]["results"]
    return [
        ("Report summary", [
            payload["scheme_name"], payload["case_ref"],
            datetime.fromisoformat(payload["generated_at_ist"]).strftime("%d %b %Y, %H:%M IST"),
            payload["evaluation"]["reason"],
            "All listed items are marked ready." if payload["evaluation"]["documents_ready"]
            else "Some items are pending or need confirmation.",
            "Confirm the current rules and application window with the authority.",
            payload["disclaimer"],
        ]),
        ("Eligibility checks", [
            f'{row["label"]} — {row["status"].replace("_", " ")}. {row["expected_condition"]} {row["explanation"]} '
            f'{row["follow_up"] or ""} Source: {row["source_document_id"]}.'
            for row in rows
        ]),
        ("Document preparation", [
            f'{doc["name"]} — {doc["status"].replace("_", " ")}. '
            + ("Check whether this applies. " if doc["conditional"] else "") + doc["guidance"]
            for doc in payload["documents"]
        ]),
        ("How to apply", payload["steps"]),
        ("Conflicting records", [
            f'{row["source_a"]}: Rs {row["value_a"]:,.0f} ({row["source_a_date"]}) / '
            f'{row["source_b"]}: Rs {row["value_b"]:,.0f} ({row["source_b_date"]}) — {row["status"]}'
            + (f'. Selected income: Rs {row["resolved_value"]:,.0f}.' if row["resolved_value"] is not None else "")
            for row in payload["conflicts"]
        ] or ["No conflicting records recorded."]),
        ("Sources", [
            f'{source["sourceId"]} · {source["title"]} · Checked {source["snapshotDate"]}.'
            for source in payload["sources"]
        ]),
    ]


def report_pdf(payload: dict) -> bytes:
    styles = getSampleStyleSheet()
    styles["Title"].textColor = colors.HexColor("#0F294A")
    styles["Heading2"].textColor = colors.HexColor("#0F766E")
    sections = [Paragraph("NagrikSetu — Application Readiness", styles["Title"])]
    for heading, lines in report_sections(payload):
        sections.append(Paragraph(heading, styles["Heading2"]))
        for line in lines:
            sections.extend([Paragraph(escape(line.replace("₹", "Rs ")), styles["BodyText"]), Spacer(1, 4)])
    for source in payload["sources"]:
        if url := source.get("officialUrl"):
            title = escape(source["title"])
            sections.append(Paragraph(
                f'<link href="{escape(url, quote=True)}" color="#0F766E">Open official source: {title}</link>',
                styles["BodyText"],
            ))

    sections.append(Paragraph(
        f'<link href="{escape(payload["official_url"], quote=True)}" color="#0F766E">Go to the official service</link>',
        styles["BodyText"],
    ))

    def footer(canvas, document):
        canvas.setFillColor(colors.HexColor("#45576C"))
        canvas.setFont("Helvetica", 9)
        canvas.drawString(72, 42, "NagrikSetu | Independent informational guidance")
        canvas.drawRightString(document.pagesize[0] - 72, 42, str(document.page))

    output = BytesIO()
    SimpleDocTemplate(output, title="NagrikSetu Application Readiness", topMargin=50, bottomMargin=57).build(
        sections, onFirstPage=footer, onLaterPages=footer,
    )
    return output.getvalue()


def report_html(payload: dict) -> str:
    sections = []
    for heading, lines in report_sections(payload):
        paragraphs = "".join(f"<p>{escape(line)}</p>" for line in lines)
        sections.append(f"<section><h2>{escape(heading)}</h2>{paragraphs}</section>")
    for source in payload["sources"]:
        if url := source.get("officialUrl"):
            sections.append(f'<p><a href="{escape(url, quote=True)}">{escape(source["title"])}</a></p>')
    sections.append(f'<p><a href="{escape(payload["official_url"], quote=True)}">Go to the official service</a></p>')
    return (
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>NagrikSetu Readiness</title>'
        '<style>body{font:16px system-ui;max-width:740px;margin:2rem auto;padding:0 1rem}'
        '@media print{h2{break-after:avoid}p{break-inside:avoid}}</style>'
        '<h1>NagrikSetu Application Readiness</h1>' + "".join(sections) + "</html>"
    )
