import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { requestSetuExplanation, type SetuExplanation } from "../lib/setuai";
import type { LanguageCode } from "../lib/types";

const copy = {
  en: {
    title: "SetuAI explanations", question: "Ask about this scheme", placeholder: "Why do I need income proof?",
    submit: "Explain", loading: "Preparing explanation…", error: "Explanation unavailable. Please try again.",
    case: "Use my saved synthetic answers", model: "Gemma 3", template: "Catalogue explanation",
    note: "Ask about the scheme only. Leave out personal details and ID numbers. Confirm requirements with the authority.",
    example: "Why is income proof needed?", source: "Official source",
  },
  hi: {
    title: "SetuAI से समझें", question: "इस योजना के बारे में पूछें", placeholder: "आय प्रमाण क्यों चाहिए?",
    submit: "समझाएँ", loading: "स्पष्टीकरण तैयार हो रहा है…", error: "स्पष्टीकरण उपलब्ध नहीं है। फिर कोशिश करें।",
    case: "मेरे सहेजे गए काल्पनिक उत्तर उपयोग करें", model: "Gemma 3", template: "सूची से स्पष्टीकरण",
    note: "सिर्फ योजना के बारे में पूछें। निजी जानकारी या पहचान संख्या दर्ज न करें। संबंधित प्राधिकरण से पुष्टि करें।",
    example: "आय प्रमाण क्यों चाहिए?", source: "आधिकारिक स्रोत",
  },
  mr: {
    title: "SetuAI कडून स्पष्टीकरण", question: "या योजनेबद्दल विचारा", placeholder: "उत्पन्नाचा पुरावा का हवा?",
    submit: "समजावून सांगा", loading: "स्पष्टीकरण तयार होत आहे…", error: "स्पष्टीकरण उपलब्ध नाही. पुन्हा प्रयत्न करा.",
    case: "माझी जतन केलेली काल्पनिक उत्तरे वापरा", model: "Gemma 3", template: "सूचीतील स्पष्टीकरण",
    note: "फक्त योजनेबद्दल विचारा. वैयक्तिक माहिती किंवा ओळख क्रमांक देऊ नका. संबंधित प्राधिकरणाकडून खात्री करा.",
    example: "उत्पन्नाचा पुरावा का आवश्यक आहे?", source: "अधिकृत स्रोत",
  },
};

export function SetuAI({ scheme }: { scheme: string }) {
  const { language, serverCaseId } = useCaseProfile();
  const [locale, setLocale] = useState<LanguageCode>(language);
  const [question, setQuestion] = useState("");
  const [useCase, setUseCase] = useState(false);
  const [result, setResult] = useState<SetuExplanation>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const t = copy[locale];

  async function explain(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(false);
    setResult(undefined);
    try {
      setResult(await requestSetuExplanation({
        scheme, language: locale, intent: "question", question,
        scenario: useCase && serverCaseId ? "case" : "catalogue",
        case_id: useCase ? serverCaseId : undefined,
      }));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="detail-section setu-ai" aria-labelledby="setu-ai-title">
      <h2 id="setu-ai-title"><Sparkles size={20} aria-hidden="true" /> {t.title}</h2>
      <p className="muted">{t.note}</p>
      <form onSubmit={explain} className="space-y-3">
        <label className="question-field">{t.question}
          <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200}
            placeholder={t.placeholder} required />
        </label>
        <label>Language{" "}
          <select value={locale} onChange={(e) => setLocale(e.target.value as LanguageCode)}>
            <option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option>
          </select>
        </label>
        {serverCaseId && <label className="block">
          <input type="checkbox" checked={useCase} onChange={(e) => setUseCase(e.target.checked)} /> {t.case}
        </label>}
        <button type="button" className="text-link" onClick={() => setQuestion(t.example)}>{t.example}</button>
        <div><button className="action-button" disabled={busy || !question.trim()}>{busy ? t.loading : t.submit}</button></div>
      </form>
      {error && <p role="alert">{t.error}</p>}
      {result && <div className="result-summary" role="status" lang={locale}>
        <small>{result.mode === "gemma" ? t.model : t.template}</small>
        {result.subject && <h3>{result.subject}</h3>}
        <p>{result.explanation}</p>
        {result.original && <p>{result.original}</p>}
        <p>{result.next_step}</p>
        {result.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
          {t.source} · {source.title}
        </a>)}
      </div>}
    </section>
  );
}
