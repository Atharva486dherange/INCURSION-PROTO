"""Run SetuAI against the installed local Gemma model using synthetic catalogue cases."""
import os
os.environ["AI_ENABLED"] = "true"

from app.schemas.setuai import ExplainRequest
from app.schemas.journey import JourneyInput
from app.services.setuai import explain

profile = JourneyInput(consent_flag=True, state="Maharashtra", ageYears=28,
                       categoryGroup="SC", annualHouseholdIncome=120000,
                       parentAnnualIncome=120000, currentlyEnrolledPostMatric=True)
questions = {
    "en": "Why do I need the income certificate?",
    "hi": "आय प्रमाणपत्र क्यों चाहिए?",
    "mr": "उत्पन्नाचा दाखला का आवश्यक आहे?",
}
for language, question in questions.items():
    request = ExplainRequest(scheme="mh-post-matric-scholarship-sc", language=language,
                             question=question, scenario="case",
                             case_id="00000000-0000-0000-0000-000000000001")
    response = explain(request, profile)
    print(language, response.mode, response.reason, response.reference, response.explanation, flush=True)
    assert response.mode == "gemma", f"Model unavailable for {language}: {response.reason}"
    assert response.reference and "income" in response.reference.lower(), response.reference
    assert response.sources
