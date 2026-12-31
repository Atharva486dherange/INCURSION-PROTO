import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AudioLines, X } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import type { LanguageCode } from "../lib/types";
import { matchingVoices, readVoicePreference, saveVoicePreference } from "../lib/guideVoices";

const steps = {
  home: ["Welcome to NagrikSetu. Start by checking schemes or browse the catalogue.",
    "नागरिकसेतु में आपका स्वागत है। योजनाएँ जाँचें या सूची देखें।",
    "नागरिकसेतूमध्ये आपले स्वागत आहे. योजना तपासा किंवा यादी पाहा."],
  profile: ["Answer the questions you know. Choose I don’t know whenever you are unsure.",
    "जिन सवालों के जवाब जानते हैं उन्हें भरें। संदेह होने पर पता नहीं चुनें।",
    "माहिती असलेल्या प्रश्नांची उत्तरे द्या. खात्री नसल्यास माहीत नाही निवडा."],
  schemes: ["Search or filter the schemes. Open a scheme to see its conditions and sources.",
    "योजनाएँ खोजें या फ़िल्टर करें। शर्तें और स्रोत देखने के लिए योजना खोलें।",
    "योजना शोधा किंवा गाळा. अटी आणि स्रोत पाहण्यासाठी योजना उघडा."],
  documents: ["Check the listed documents. Mark each record ready, pending or needing help.",
    "दस्तावेज़ जाँचें। हर रिकॉर्ड को तैयार, लंबित या सहायता चाहिए चिह्नित करें।",
    "कागदपत्रे तपासा. प्रत्येक नोंद तयार, प्रलंबित किंवा मदत हवी अशी निवडा."],
  conflicts: ["Compare the two records. Confirm a value only when you know which is correct.",
    "दोनों रिकॉर्ड की तुलना करें। सही जानकारी पता होने पर ही पुष्टि करें।",
    "दोन्ही नोंदींची तुलना करा. योग्य माहिती माहीत असल्यासच खात्री करा."],
  other: ["Review the information on this page. Follow the next action when you are ready.",
    "इस पृष्ठ की जानकारी देखें। तैयार होने पर अगला कदम चुनें।",
    "या पानावरील माहिती पाहा. तयार असल्यास पुढील कृती निवडा."],
} as const;
const controls: Record<keyof typeof steps, string> = {
  home: "main .primary-action, main h1",
  profile: "main input:not([type=hidden]), main select, main h1",
  schemes: "main input[type=search], main h1",
  documents: "main .document-state select, main h1",
  conflicts: "main button, main h1",
  other: "main h1",
};
const languageIndex: Record<LanguageCode, number> = { en: 0, hi: 1, mr: 2 };
const speechLanguage: Record<LanguageCode, string> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };

export function SetuGuide() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { language } = useCaseProfile();
  const [locale, setLocale] = useState<LanguageCode>(language);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [completed, setCompleted] = useState(() => {
    try { return localStorage.getItem("nagriksetu_guide_completed") === "1"; } catch { return false; }
  });
  const [index, setIndex] = useState(0);
  const [audioNote, setAudioNote] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUri] = useState("");
  const highlight = useRef<Element | null>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const page: keyof typeof steps = pathname === "/" ? "home" :
    pathname.startsWith("/profile") ? "profile" : pathname.startsWith("/schemes") ? "schemes" :
    pathname === "/documents" ? "documents" : pathname === "/conflicts" ? "conflicts" : "other";
  const [tourStart, setTourStart] = useState<keyof typeof steps>(page);
  const sequence: (keyof typeof steps)[] = tourStart === "home"
    ? ["home", "profile", "schemes", "documents"] : [tourStart];
  const current = sequence[index] ?? page;
  const transcript = steps[current][languageIndex[locale]];

  const availableVoices = matchingVoices(voices, speechLanguage[locale]);
  const selectedVoice = availableVoices.find((voice) => voice.voiceURI === voiceUri) ?? availableVoices[0];
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synthesis = window.speechSynthesis;
    const refresh = () => setVoices(synthesis.getVoices());
    refresh();
    synthesis.addEventListener?.("voiceschanged", refresh);
    return () => synthesis.removeEventListener?.("voiceschanged", refresh);
  }, []);
  useEffect(() => { setVoiceUri(readVoicePreference(speechLanguage[locale])); }, [locale]);

  function stopAudio() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }
  function speak() {
    if (!("speechSynthesis" in window)) { setAudioNote("Speech is unavailable. Read the transcript below."); return; }
    const synthesis = window.speechSynthesis;
    const voice = selectedVoice ?? matchingVoices(synthesis.getVoices(), speechLanguage[locale])[0];
    if (!voice) { setAudioNote("No voice for this language is installed. Read the transcript below or choose another language."); return; }
    synthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(transcript);
    utterance.lang = speechLanguage[locale];
    utterance.voice = voice;
    utterance.rate = 0.88;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = (event) => {
      setPlaying(false);
      if (event.error !== "canceled" && event.error !== "interrupted") setAudioNote("Audio unavailable. Read the transcript below.");
    };
    setAudioNote("");
    setPlaying(true);
    synthesis.speak(utterance);
  }
  function advance() {
    if (index >= sequence.length - 1) {
      if (tourStart === "home") {
        setCompleted(true);
        try { localStorage.setItem("nagriksetu_guide_completed", "1"); } catch { /* Storage unavailable. */ }
      }
      close();
      return;
    }
    const next = sequence[index + 1];
    const paths = { home: "/", profile: "/profile", schemes: "/schemes", documents: "/documents", conflicts: "/conflicts", other: "/" };
    setIndex(index + 1);
    navigate(paths[next]);
  }
  function close() {
    stopAudio();
    setOpen(false);
    startButton.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    const target = controls[current].split(", ").map((selector) => document.querySelector(selector)).find(Boolean);
    highlight.current = target ?? null;
    target?.classList.add("guide-highlight");
    return () => { target?.classList.remove("guide-highlight"); highlight.current = null; };
  }, [open, current, pathname]);
  useEffect(() => {
    const start = () => { setLocale(language); setTourStart(page); setIndex(0); setOpen(true); };
    window.addEventListener("nagriksetu:start-guide", start);
    return () => window.removeEventListener("nagriksetu:start-guide", start);
  }, [language, page]);
  useEffect(() => () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);
  useEffect(() => { stopAudio(); }, [pathname, locale, index]);

  return <div className="setu-guide">
    <button ref={startButton} type="button" className="guide-trigger" onClick={() => {
      setLocale(language); setTourStart(page); setIndex(0); setOpen(!open); if (open) stopAudio();
    }} aria-expanded={open} aria-label="Start Voice Guide" title="Start Voice Guide"><AudioLines size={18}/><span className="guide-trigger-label">Start Voice Guide</span></button>
    {open && <section className="guide-panel" aria-label="SetuGuide" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
      <div className="section-heading"><h2>SetuGuide</h2><button type="button" onClick={close} aria-label="Exit guide"><X size={20}/></button></div>
      <label>Guide language <select value={locale} onChange={(e) => setLocale(e.target.value as LanguageCode)}>
        <option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option>
      </select></label>
      <label>Reading voice <select value={selectedVoice?.voiceURI ?? ""} onChange={(e) => {
        setVoiceUri(e.target.value); saveVoicePreference(speechLanguage[locale], e.target.value); stopAudio();
      }} disabled={!availableVoices.length}>
        {availableVoices.length ? availableVoices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>) : <option value="">No matching voice available</option>}
      </select></label>
      {completed && tourStart === "home" && <small>Walkthrough completed</small>}
      <p lang={locale} aria-live="polite">{transcript}</p>
      {audioNote && <p role="status">{audioNote}</p>}
      <div className="guide-actions">
        <button type="button" onClick={() => {
          if (playing && "speechSynthesis" in window) { window.speechSynthesis.pause(); setPlaying(false); setAudioNote("Paused"); }
          else if ("speechSynthesis" in window && window.speechSynthesis.paused) { window.speechSynthesis.resume(); setPlaying(true); setAudioNote(""); }
          else speak();
        }}>{playing ? "Pause" : audioNote === "Paused" ? "Resume" : "Read aloud"}</button>
        <button type="button" onClick={speak}>Repeat</button>
        <button type="button" onClick={advance}>Skip / Next</button>
        <button type="button" onClick={close}>Exit</button>
      </div>
    </section>}
  </div>;
}
