"""Render an illustrated, silent walkthrough using actual synthetic screening results."""
from pathlib import Path
import subprocess
import tempfile
from textwrap import wrap

from PIL import Image, ImageDraw, ImageFont

from app.catalogue import SCHEMES
from app.schemas.journey import JourneyInput
from app.services.demo_exercise import run_demo_exercise
from app.services.journey import evaluate
from app.services.preparation import preparation_plan

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "docs" / "nagriksetu-walkthrough.mp4"
FONT_DIR = Path("C:/Windows/Fonts")


def font(size, bold=False):
    path = FONT_DIR / ("segoeuib.ttf" if bold else "segoeui.ttf")
    if path.exists():
        return ImageFont.truetype(str(path), size)
    try:
        return ImageFont.truetype("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf", size)
    except OSError:
        return ImageFont.load_default(size=size)


def slide(path, number, title, subtitle, rows, footer):
    image = Image.new("RGB", (1280, 720), "#f4f7f4")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 1280, 70), fill="#18344f")
    draw.text((48, 15), "NagrikSetu", font=font(30, True), fill="white")
    draw.text((870, 22), "Synthetic walkthrough", font=font(19), fill="#d6e6df")
    draw.text((48, 99), title, font=font(38, True), fill="#18344f")
    draw.text((49, 158), subtitle, font=font(21), fill="#426358")
    y = 208
    for label, detail in rows:
        lines = wrap(detail, width=82) or [""]
        height = 50 + 26 * len(lines)
        draw.rounded_rectangle((48, y, 1232, y + height), radius=10, fill="white", outline="#cbdcd2", width=2)
        draw.text((67, y + 9), label, font=font(21, True), fill="#0f766e")
        for i, line in enumerate(lines):
            draw.text((67, y + 38 + 25 * i), line, font=font(19), fill="#253746")
        y += height + 11
    draw.text((48, 659), footer, font=font(17), fill="#52645a")
    draw.rectangle((48, 696, 1232, 702), fill="#d4e2d9")
    draw.rectangle((48, 696, 48 + int(1184 * number / 8), 702), fill="#0f766e")
    image.save(path)


def main():
    profile = JourneyInput(consent_flag=True, state="Maharashtra", ageYears=28,
                           categoryGroup="SC", parentAnnualIncome=180000,
                           currentlyEnrolledPostMatric=True, sscPassed=True,
                           institutionInMaharashtra=True)
    scheme = SCHEMES["mh-post-matric-scholarship-sc"]
    result = evaluate(scheme, profile, False)
    plan = preparation_plan(profile, [scheme["slug"], "mh-post-matric-freeship-sc"])
    question = plan["questions"][0]["prompt"] if plan["questions"] else "No unanswered checks"
    shared = next((t for t in plan["tasks"] if len(t["required_by"]) > 1), plan["tasks"][0])
    metrics = run_demo_exercise()
    slides = [
        ("Discover schemes", "A fictional student explores Maharashtra and Central support.",
         [("Scheme directory", "Search by name, department or category and open a source-linked record."),
          ("Catalogue", f"{len(SCHEMES)} source-linked schemes. Each snapshot shows its review status.")]),
        ("Check the listed conditions", scheme["name"],
         [("Screening result", result.reason), ("Review status", result.review_status.replace("_", " ")),
          ("Rule version", result.scheme_version_id)]),
        ("Clarify one answer", "The next question comes from unresolved rule checks.",
         [("Suggested question", question), ("Your options", "Answer when you know, or mark the answer as uncertain.")]),
        ("Prepare shared documents", "The Benefit Unlock Map combines selected scheme requirements.",
         [("Shared document", shared["name"]), ("Preparation", "Mark each record once and review the schemes that use it.")]),
        ("Review conflicting records", "A synthetic example compares two recorded income values.",
         [("Entered record", "Rs 1,20,000"), ("Comparison record", "Rs 1,80,000"),
          ("Review", "Confirm the correct record, enter a correction, or keep the conflict unresolved.")]),
        ("Read the eligibility replay", "Changes are recorded with the rule version.",
         [("Before", "An unresolved record requires review."),
          ("After", "The evaluator checks the updated answer. Open replay to inspect affected criteria.")]),
        ("Use SetuGuide and SetuAI", "Choose English, Hindi or Marathi.",
         [("SetuGuide", "Start the guide to hear a page transcript. Pause, repeat, skip or exit."),
          ("SetuAI", "Ask about a selected scheme. Local Gemma selects catalogue evidence, with a template fallback.")]),
        ("Validate and prepare", "Download the Citizen Readiness Passport for selected schemes.",
         [("Synthetic validation", f'Eligibility {metrics["eligibility_accuracy"]["passed"]}/{metrics["eligibility_accuracy"]["total"]}; '
           f'uncertainty {metrics["uncertainty_handling"]["passed"]}/{metrics["uncertainty_handling"]["total"]}.'),
          ("Official application", "Review source links and confirm requirements with the issuing authority.")]),
    ]
    with tempfile.TemporaryDirectory() as temp:
        folder = Path(temp)
        for i, (title, subtitle, rows) in enumerate(slides, 1):
            slide(folder / f"{i}.png", i, title, subtitle, rows,
                  "Independent informational guidance · Illustrative walkthrough")
        manifest = folder / "slides.txt"
        manifest.write_text("".join(f"file '{i}.png'\nduration 9\n" for i in range(1, 9)) + "file '8.png'\n",
                            encoding="utf-8")
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat",
                        "-safe", "0", "-i", str(manifest), "-vf", "fps=24,format=yuv420p",
                        "-c:v", "libx264", "-preset", "fast", "-crf", "23", "-movflags", "+faststart",
                        str(OUTPUT)], check=True)
    print(OUTPUT)


if __name__ == "__main__":
    main()
