"""Readiness report formats based on the same server evaluation."""

from base64 import b64encode
from datetime import UTC, datetime, timedelta, timezone
from html import escape
from io import BytesIO
from pathlib import Path

from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from app.schemas.journey import CaseView, SchemeEvaluation
from app.services.journey import DISCLAIMER


IST = timezone(timedelta(hours=5, minutes=30), "IST")
FONT_DIR = Path(__file__).resolve().parents[1] / "report_fonts"
REPORT_FONTS = {
    400: FONT_DIR / "PublicSans_400Regular.ttf",
    600: FONT_DIR / "PublicSans_600SemiBold.ttf",
}


def display_ist(value: str) -> str:
    return datetime.fromisoformat(value).astimezone(IST).strftime("%d %b %Y, %H:%M IST")


def report_payload(case: CaseView, scheme: dict, result: SchemeEvaluation) -> dict:
    generated = datetime.now(UTC)
    docs = {doc["id"]: doc for doc in scheme["requiredDocuments"]}
    return {
        "case_ref": case.case_ref,
        "generated_at_utc": generated.isoformat(),
        "generated_at_ist": generated.astimezone(IST).isoformat(),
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
            display_ist(payload["generated_at_ist"]),
            payload["aggregate_status"].replace("_", " ").capitalize(),
            f'Rule version {payload["evaluation"]["scheme_version_id"]} · '
            f'Source {payload["evaluation"]["review_status"].replace("_", " ").lower()}',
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
            f'{row["source_a"]}: Rs {row["value_a"]:,.0f} ({display_ist(row["source_a_date"])}) / '
            f'{row["source_b"]}: Rs {row["value_b"]:,.0f} ({display_ist(row["source_b_date"])}) — {row["status"]}'
            + (f'. Selected income: Rs {row["resolved_value"]:,.0f}.' if row["resolved_value"] is not None else "")
            for row in payload["conflicts"]
        ] or ["No conflicting records recorded."]),
        ("Sources", [
            f'{source["sourceId"]} · {source["title"]} · Snapshot {source["snapshotDate"]}.'
            for source in payload["sources"]
        ]),
    ]


def report_pdf(payload: dict) -> bytes:
    for weight, path in REPORT_FONTS.items():
        name = f"PublicSans-{weight}"
        if name not in pdfmetrics.getRegisteredFontNames():
            pdfmetrics.registerFont(TTFont(name, str(path)))
    styles = getSampleStyleSheet()
    for role, weight, size, leading in (
        ("Title", 600, 22, 29), ("Heading2", 600, 17, 23), ("BodyText", 400, 12, 18),
    ):
        style = styles[role]
        style.fontName = f"PublicSans-{weight}"
        style.fontSize = size
        style.leading = leading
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
        canvas.setFont("PublicSans-400", 10.5)
        canvas.drawString(72, 42, "NagrikSetu | Independent informational guidance")
        canvas.drawRightString(document.pagesize[0] - 72, 42, str(document.page))

    output = BytesIO()
    SimpleDocTemplate(output, title="NagrikSetu Application Readiness", topMargin=50, bottomMargin=57).build(
        sections, onFirstPage=footer, onLaterPages=footer,
    )
    return output.getvalue()


def report_html(payload: dict) -> str:
    # Downloaded reports have no base URL. Embed the same faces as the PDF.
    faces = "".join(
        f'@font-face{{font-family:"Public Sans";font-weight:{weight};'
        f'src:url(data:font/ttf;base64,{b64encode(path.read_bytes()).decode("ascii")}) format("truetype")}}'
        for weight, path in REPORT_FONTS.items()
    )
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
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<style>{faces}'
        'body{font:400 1rem/1.6 "Public Sans",Arial,sans-serif;max-width:740px;margin:2rem auto;'
        'padding:0 1rem;overflow-wrap:anywhere;font-synthesis:none}'
        'h1,h2{font-weight:600;line-height:1.3}h1{font-size:1.875rem}h2{font-size:1.5rem}'
        '@media(max-width:640px){h1{font-size:1.75rem}h2{font-size:1.375rem}}'
        '@media print{h2{break-after:avoid}p{break-inside:avoid}}</style>'
        '<h1>NagrikSetu Application Readiness</h1>' + "".join(sections) + "</html>"
    )
