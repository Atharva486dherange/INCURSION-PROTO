"""Printable multi-scheme readiness passport using recorded screening results."""
from datetime import UTC, datetime, timedelta, timezone
from html import escape
from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from app.catalogue import SCHEMES
from app.schemas.journey import JourneyInput
from app.services.journey import DISCLAIMER, evaluate
from app.services.preparation import preparation_plan


def passport_pdf(profile: JourneyInput, slugs: list[str], unresolved: bool, case_ref: str, conflicts=()) -> bytes:
    styles = getSampleStyleSheet()
    styles["Title"].textColor = colors.HexColor("#0F294A")
    styles["Heading2"].textColor = colors.HexColor("#0F766E")
    story = []

    def line(text, style="BodyText"):
        story.append(Paragraph(escape(str(text)).replace("₹", "Rs "), styles[style]))
        story.append(Spacer(1, 5))

    def link(url, title):
        story.append(Paragraph(f'<link href="{escape(url, quote=True)}" color="#0F766E">{escape(title)}</link>', styles["BodyText"]))

    generated = datetime.now(UTC).astimezone(timezone(timedelta(hours=5, minutes=30)))
    line("Citizen Readiness Passport", "Title")
    line(f"{case_ref} | {generated:%d %b %Y, %H:%M} IST")
    line(DISCLAIMER)
    if unresolved:
        line("An income record remains unresolved. Review both records before relying on affected checks.")
    for conflict in conflicts:
        line(f"{conflict.source_a}: Rs {conflict.value_a:,.0f} / {conflict.source_b}: Rs {conflict.value_b:,.0f} — {conflict.status}")
    plan = preparation_plan(profile, slugs, unresolved)
    line("Consolidated preparation sequence", "Heading2")
    for task in plan["tasks"]:
        line(f'{task["name"]} — {task["status"].replace("_", " ")}. {task["guidance"]}')
        line("Schemes: " + ", ".join(SCHEMES[s]["name"] for s in task["required_by"] + task["conditional_for"]))
    line("Unresolved questions", "Heading2")
    for question in plan["questions"]:
        line(question["prompt"])
    if not plan["questions"]:
        line("No unanswered checks remain in the selected schemes.")
    for slug in slugs:
        scheme = SCHEMES[slug]
        result = evaluate(scheme, profile, unresolved)
        line(scheme["name"], "Heading2")
        line(f"{result.candidate_status.replace('_', ' ')}. {result.reason}")
        line(result.aggregate_status.replace("_", " ").capitalize())
        line(f"Rule version {result.scheme_version_id} · {result.review_status.replace('_', ' ')}")
        for row in result.results:
            line(f"{row.label}: {row.status.value.replace('_', ' ')}. {row.expected_condition} {row.explanation}")
        link(scheme["officialUrl"], "Visit official service")
        for source in scheme["sourceReferences"]:
            line(f'{source["title"]} · Snapshot {source["snapshotDate"]}')
            link(source["officialUrl"], "Open official source")
    output = BytesIO()
    SimpleDocTemplate(output, title="NagrikSetu Citizen Readiness Passport").build(story)
    return output.getvalue()
