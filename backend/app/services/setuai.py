"""Explain a selected catalogue record using approved evidence and local Ollama."""
import json
from threading import BoundedSemaphore

from app.core.config import get_settings
from app.catalogue import SCHEMES
from app.schemas.journey import JourneyInput
from app.schemas.setuai import Choice, Citation, Explanation
from app.services.journey import evaluate

GENERATION_SLOT = BoundedSemaphore(1)
MODEL = "gemma3:4b"
OLLAMA = "http://127.0.0.1:11434"

STATUS_TEXT = {
    "en": {
        "PASS": "The answer meets this listed condition.",
        "FAIL": "The answer falls outside this listed condition.",
        "UNKNOWN": "Another answer is needed to check this condition.",
        "NEEDS_EVIDENCE": "The answer fits, but the supporting record is still needed.",
        "MANUAL_REVIEW": "The issuing authority needs to confirm this condition.",
        "NOT_APPLICABLE": "This condition does not apply to the answers entered.",
        "CATALOGUE": "This record describes a listed requirement.",
        "CONDITIONAL": "Check whether this document applies to the case.",
        "AVAILABLE": "The document is marked available.",
        "NOT_AVAILABLE": "The document is marked unavailable.",
        "IN_PROGRESS": "The document is being prepared.",
        "NEED_HELP": "Help is needed to prepare this document.",
        "NOT_REQUESTED": "The document has not been marked ready.",
    },
    "hi": {
        "PASS": "दिया गया उत्तर इस शर्त से मेल खाता है।",
        "FAIL": "दिया गया उत्तर इस शर्त से मेल नहीं खाता।",
        "UNKNOWN": "इस शर्त की जाँच के लिए एक और उत्तर चाहिए।",
        "NEEDS_EVIDENCE": "उत्तर शर्त से मेल खाता है, लेकिन प्रमाण अभी चाहिए।",
        "MANUAL_REVIEW": "संबंधित प्राधिकरण को इस शर्त की पुष्टि करनी होगी।",
        "NOT_APPLICABLE": "यह शर्त दिए गए उत्तरों पर लागू नहीं होती।",
        "CATALOGUE": "इस रिकॉर्ड में एक सूचीबद्ध आवश्यकता दी गई है।",
        "CONDITIONAL": "जाँचें कि यह दस्तावेज़ इस मामले में लागू होता है या नहीं।",
        "AVAILABLE": "दस्तावेज़ उपलब्ध चिह्नित है।",
        "NOT_AVAILABLE": "दस्तावेज़ उपलब्ध नहीं है।",
        "IN_PROGRESS": "दस्तावेज़ तैयार किया जा रहा है।",
        "NEED_HELP": "दस्तावेज़ तैयार करने में सहायता चाहिए।",
        "NOT_REQUESTED": "दस्तावेज़ अभी तैयार चिह्नित नहीं है।",
    },
    "mr": {
        "PASS": "दिलेल्या उत्तरामुळे ही अट पूर्ण होते.",
        "FAIL": "दिलेल्या उत्तरामुळे ही अट पूर्ण होत नाही.",
        "UNKNOWN": "ही अट तपासण्यासाठी आणखी एक उत्तर आवश्यक आहे.",
        "NEEDS_EVIDENCE": "उत्तर अटीशी जुळते, पण पुरावा अजून आवश्यक आहे.",
        "MANUAL_REVIEW": "संबंधित प्राधिकरणाने या अटीची खात्री करणे आवश्यक आहे.",
        "NOT_APPLICABLE": "ही अट दिलेल्या उत्तरांना लागू होत नाही.",
        "CATALOGUE": "या नोंदीमध्ये एक नमूद आवश्यकता दिली आहे.",
        "CONDITIONAL": "हे कागदपत्र या प्रकरणाला लागू होते का ते तपासा.",
        "AVAILABLE": "कागदपत्र उपलब्ध म्हणून नोंदवले आहे.",
        "NOT_AVAILABLE": "कागदपत्र उपलब्ध नाही.",
        "IN_PROGRESS": "कागदपत्र तयार केले जात आहे.",
        "NEED_HELP": "कागदपत्र तयार करण्यासाठी मदत हवी आहे.",
        "NOT_REQUESTED": "कागदपत्र अजून तयार म्हणून नोंदवलेले नाही.",
    },
}
DOCUMENT_GUIDANCE = {
    "doc-income-cert": {
        "hi": "यह प्रमाणपत्र योजना में बताई गई अवधि की वार्षिक आय का प्रमाण देता है।",
        "mr": "हा दाखला योजनेत नमूद कालावधीतील वार्षिक उत्पन्नाचा पुरावा देतो.",
    },
    "doc-caste": {
        "hi": "यह प्रमाणपत्र आवेदक की सामाजिक श्रेणी की पुष्टि करता है।",
        "mr": "हा दाखला अर्जदाराच्या सामाजिक प्रवर्गाची खात्री करतो.",
    },
}

DOCUMENT_NAMES = {
    "doc-income-cert": {"hi": "आय प्रमाणपत्र", "mr": "उत्पन्नाचा दाखला"},
    "doc-caste": {"hi": "जाति प्रमाणपत्र", "mr": "जातीचा दाखला"},
    "doc-caste-valid": {"hi": "जाति वैधता प्रमाणपत्र", "mr": "जात वैधता प्रमाणपत्र"},
    "doc-residence": {"hi": "निवास प्रमाणपत्र", "mr": "रहिवासी दाखला"},
    "doc-aadhaar": {"hi": "आधार कार्ड", "mr": "आधार कार्ड"},
    "doc-cap": {"hi": "CAP आवंटन पत्र", "mr": "CAP वाटप पत्र"},
    "doc-farm-title": {"hi": "कृषि भूमि रिकॉर्ड", "mr": "शेतजमिनीची नोंद"},
    "doc-land712": {"hi": "सातबारा रिकॉर्ड", "mr": "सातबारा उतारा"},
}


NEXT = {
    "en": "Review the source and prepare the listed evidence. Confirm current requirements with the issuing authority.",
    "hi": "स्रोत देखें और सूचीबद्ध प्रमाण तैयार करें। वर्तमान शर्तों की पुष्टि संबंधित प्राधिकरण से करें।",
    "mr": "स्रोत पाहा आणि नमूद पुरावे तयार ठेवा. सध्याच्या अटी संबंधित प्राधिकरणाकडून तपासा.",
}


def evidence_packet(query, profile: JourneyInput | None = None, unresolved=False):
    scheme = SCHEMES[query.scheme]
    result = evaluate(scheme, profile, unresolved) if profile else None
    statuses = {row.code: row.status.value for row in result.results} if result else {}
    packet = {}
    for rule in scheme["eligibilityCriteria"]:
        packet["rule:" + rule["code"]] = {
            "subject": rule["label"], "original": rule["expectedCondition"],
            "status": statuses.get(rule["code"], "CATALOGUE"), "source": rule["sourceRef"],
        }
    for doc in scheme["requiredDocuments"]:
        packet["doc:" + doc["id"]] = {
            "subject": doc["name"], "original": doc["whyNeeded"],
            "status": (profile.document_states.get(doc["id"], "NOT_REQUESTED") if profile else "CATALOGUE"),
            "source": None,
        }
    return scheme, packet


def select_reference(query, packet):
    question = query.question.casefold()
    if query.intent == "document" or any(word in question for word in (
        "document", "certificate", "proof", "दस्तावेज", "प्रमाण", "कागद", "दाखला", "प्रमाणपत्र",
    )):
        if "income" in question or "आय" in question or "उत्पन्न" in question:
            for key in packet:
                if key.startswith("doc:") and ("income" in key):
                    return key
        for key in packet:
            if key.startswith("doc:"):
                return key
    for key, row in packet.items():
        if row["subject"].casefold() in question and question:
            return key
    for key, row in packet.items():
        if row["status"] in ("UNKNOWN", "NEEDS_EVIDENCE", "MANUAL_REVIEW"):
            return key
    return next(iter(packet))


def explain(query, profile=None, unresolved=False):
    scheme, packet = evidence_packet(query, profile, unresolved)
    reference = select_reference(query, packet)
    reason, mode, model, emphasis = "disabled", "template", None, "meaning"
    if get_settings().ai_enabled:
        reason = "offline"
        keys = list(packet)
        selected = reference
        document_words = ("document", "certificate", "proof", "दस्तावेज", "प्रमाण", "कागद", "दाखला", "प्रमाणपत्र")
        if selected.startswith("doc:") and (query.intent == "document" or any(
            word in query.question.casefold() for word in document_words
        )):
            keys = [key for key in keys if key.startswith("doc:")]
            if "income" in selected:
                keys = [key for key in keys if "income" in key]
        schema = Choice.model_json_schema()
        schema["properties"]["reference"] = {"type": "string", "enum": keys + ["OUT_OF_SCOPE"]}
        evidence = [{"reference": key, "subject": row["subject"], "status": row["status"],
                     "original": row["original"]} for key, row in packet.items() if key in keys]
        prompt = json.dumps({"scheme": scheme["name"], "question": query.question,
                             "intent": query.intent, "language": query.language, "evidence": evidence},
                            ensure_ascii=False)
        import httpx
        if not GENERATION_SLOT.acquire(blocking=False):
            reason = "busy"
        else:
            try:
                response = httpx.post(OLLAMA + "/api/generate", json={
                    "model": MODEL, "prompt": prompt, "format": schema, "stream": False,
                    "keep_alive": "15m",
                    "options": {"temperature": 0, "num_predict": 64, "num_ctx": 4096},
                }, timeout=httpx.Timeout(30, connect=2), trust_env=False, follow_redirects=False)
                response.raise_for_status()
                choice = Choice.model_validate_json(response.json()["response"])
                if choice.reference in keys:
                    reference, emphasis = choice.reference, choice.emphasis
                    mode, reason, model = "gemma", "model", MODEL
                elif choice.reference == "OUT_OF_SCOPE":
                    reference = None
                    mode, reason, model = "gemma", "model", MODEL
                else:
                    reason = "invalid_output"
            except (httpx.HTTPError, OSError):
                reason = "offline"
            except (ValueError, KeyError, TypeError):
                reason = "invalid_output"
            finally:
                GENERATION_SLOT.release()
    row = packet.get(reference) if reference else None
    sources = [Citation(title=s["title"], url=s["officialUrl"], checked_on=s["snapshotDate"],
                        review_status=s["verificationStatus"]) for s in scheme["sourceReferences"]
               if row and (row["source"] is None or s["sourceId"] == row["source"])]
    subject = DOCUMENT_NAMES.get(reference.removeprefix("doc:"), {}).get(query.language, row["subject"]) if row else None
    return Explanation(mode=mode, reason=reason, language=query.language, scheme=query.scheme,
                       version=scheme["versionLabel"], model=model, reference=reference,
                       subject=subject, fact=row["status"] if row else None,
                       original=DOCUMENT_GUIDANCE.get(reference.removeprefix("doc:"), {}).get(query.language, row["original"]) if row else None,
                       status=row["status"] if row else None,
                       explanation=STATUS_TEXT[query.language][row["status"]] if row else NEXT[query.language],
                       next_step=NEXT[query.language], emphasis=emphasis, sources=sources)
