import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AudioLines, ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { guideLines, guidePage, type GuidePage } from "../lib/guideContent";
import type { LanguageCode } from "../lib/types";

const audioFiles = import.meta.glob<string>("../assets/guide-audio/*/*.{mp3,ogg,wav,m4a}", {
  eager: true, query: "?url", import: "default",
});
const targets: Record<GuidePage, string[][]> = {
  home: [["main .primary-action", "main h1"], ["main .scheme-stats", "main h1"], ["header .portal-menu", "main h1"]],
  access: [["main .access-tabs", "main h1"], ["main .access-submit", "main h1"]],
  finder: [["main input:not([type=hidden])", "main select", "main h1"], ["main .action-button", "main h1"]],
  schemes: [["main input[type=search]", "main h1"], ["main .question-panel", "main .scheme-result", "main h1"]],
  documents: [["main select", "main h1"], ["main .document-list", "main h1"]],
  dashboard: [["main h1"], ["main .personalised-schemes", "main h1"]],
  conflicts: [["main .conflict-workbench", "main h1"], ["main button", "main h1"]],
  other: [["main h1"], ["header .portal-menu", "main h1"]],
};
const labels = {
  en: { title:"Setu Guide", open:"Open Setu Guide", close:"Close guide", language:"Guide language", tip:"Tip", next:"Next tip", previous:"Previous tip", play:"Play page recording", pause:"Pause recording", transcript:"Full transcript", missing:"A human recording has not been added for this page and language yet. You can still follow the text.", error:"The recording could not be played." },
  hi: { title:"सेतु गाइड", open:"सेतु गाइड खोलें", close:"गाइड बंद करें", language:"गाइड की भाषा", tip:"सुझाव", next:"अगला सुझाव", previous:"पिछला सुझाव", play:"इस पृष्ठ की रिकॉर्डिंग चलाएँ", pause:"रिकॉर्डिंग रोकें", transcript:"पूरा पाठ", missing:"इस पृष्ठ और भाषा की मानव रिकॉर्डिंग अभी नहीं जोड़ी गई है। आप पाठ पढ़ सकते हैं।", error:"रिकॉर्डिंग नहीं चल सकी।" },
  mr: { title:"सेतू मार्गदर्शक", open:"सेतू मार्गदर्शक उघडा", close:"मार्गदर्शक बंद करा", language:"मार्गदर्शकाची भाषा", tip:"सूचना", next:"पुढील सूचना", previous:"मागील सूचना", play:"या पानाचे ध्वनिमुद्रण ऐका", pause:"ध्वनिमुद्रण थांबवा", transcript:"पूर्ण मजकूर", missing:"या पानासाठी आणि भाषेसाठी मानवी ध्वनिमुद्रण अजून जोडलेले नाही. तुम्ही मजकूर वाचू शकता.", error:"ध्वनिमुद्रण वाजवता आले नाही." },
} as const;
function recordingFor(page: GuidePage, language: LanguageCode) {
  for (const extension of ["mp3", "ogg", "wav", "m4a"]) {
    const file = audioFiles["../assets/guide-audio/" + language + "/" + page + "." + extension];
    if (file) return file;
  }
  return undefined;
}

export function SetuGuide() {
  const { pathname } = useLocation();
  const { language } = useCaseProfile();
  const page = guidePage(pathname);
  const [locale, setLocale] = useState<LanguageCode>(language);
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const highlight = useRef<Element | null>(null);
  const lines = guideLines(page, locale);
  const copy = labels[locale];
  const recording = recordingFor(page, locale);

  useEffect(() => { setLocale(language); }, [language]);
  useEffect(() => {
    setTip(0); setPlaying(false); setFailed(false);
  }, [pathname, locale]);
  useEffect(() => {
    if (!open) return;
    const selectors = targets[page][tip] ?? [];
    const target = selectors.map((selector) => document.querySelector(selector)).find(Boolean);
    highlight.current = target ?? null;
    target?.classList.add("guide-highlight");
    return () => { target?.classList.remove("guide-highlight"); highlight.current = null; };
  }, [open, page, tip, pathname]);
  useEffect(() => {
    const start = () => { setLocale(language); setTip(0); setOpen(true); };
    window.addEventListener("nagriksetu:start-guide", start);
    return () => window.removeEventListener("nagriksetu:start-guide", start);
  }, [language]);

  function close() {
    audio.current?.pause();
    setPlaying(false);
    setOpen(false);
    trigger.current?.focus();
  }
  function changeTip(next: number) {
    setTip(next);
    const target = targets[page][next]?.map((selector) => document.querySelector(selector)).find(Boolean);
    target?.scrollIntoView?.({ block: "nearest", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function togglePlayback() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) { player.pause(); return; }
    setFailed(false);
    void player.play().catch(() => { setPlaying(false); setFailed(true); });
  }

  return <div className="setu-guide">
    <button ref={trigger} type="button" className="guide-trigger" aria-label={copy.open}
      title={copy.open} aria-expanded={open} aria-controls="setu-guide-panel"
      onClick={() => { if (open) close(); else { setTip(0); setOpen(true); } }}>
      <AudioLines size={25} aria-hidden="true"/>
    </button>
    {open && <section id="setu-guide-panel" className="guide-panel" aria-label={copy.title}
      onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
      <div className="guide-panel-head">
        <span className="guide-panel-icon"><AudioLines size={21} aria-hidden="true"/></span>
        <h2>{copy.title}</h2>
        <button type="button" onClick={close} aria-label={copy.close}><X size={20}/></button>
      </div>
      <label>{copy.language}
        <select value={locale} onChange={(event) => { audio.current?.pause(); setLocale(event.target.value as LanguageCode); }}>
          <option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option>
        </select>
      </label>
      <div className="guide-tip" lang={locale} aria-live="polite">
        <small>{copy.tip} {tip + 1} / {lines.length}</small>
        <p>{lines[tip] ?? lines[0]}</p>
      </div>
      <div className="guide-actions">
        <button type="button" disabled={tip === 0} onClick={() => changeTip(tip - 1)}><ChevronLeft size={16}/> {copy.previous}</button>
        <button type="button" disabled={tip >= lines.length - 1} onClick={() => changeTip(tip + 1)}>{copy.next} <ChevronRight size={16}/></button>
      </div>
      {recording ? <>
        <audio key={recording} ref={audio} src={recording} preload="none"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)} onError={() => { setPlaying(false); setFailed(true); }}/>
        <button type="button" className="guide-play" onClick={togglePlayback}>
          {playing ? <Pause size={17}/> : <Play size={17}/>} {playing ? copy.pause : copy.play}
        </button>
      </> : <p className="guide-note" role="status">{copy.missing}</p>}
      {failed && <p className="guide-note" role="status">{copy.error}</p>}
      <details className="guide-transcript"><summary>{copy.transcript}</summary>
        <p lang={locale}>{lines.join(" ")}</p>
      </details>
    </section>}
  </div>;
}
