import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AudioLines, ArrowRight, Pause, Play, RotateCcw, Square, Volume2, VolumeX, X } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { topicsFor, voiceLabels, voiceScripts, voiceTopic, type GuideLanguage, type VoiceTopic } from "../config/voiceGuide";
import { useVoicePlayback } from "../lib/useVoicePlayback";

const languageKey = "nagriksetu_voice_language";
const topicLinks: Partial<Record<VoiceTopic, string>> = {
  introduction: "/profile",
  results: "/schemes",
  faq: "/help",
};

function preferredLanguage(fallback: GuideLanguage): GuideLanguage {
  try {
    const saved = sessionStorage.getItem(languageKey);
    if (saved === "en" || saved === "hi" || saved === "mr") return saved;
  } catch { /* Storage can be unavailable in private browsing. */ }
  return fallback;
}

function VoiceClip({ topic, language, muted, onMute }: {
  topic: VoiceTopic;
  language: GuideLanguage;
  muted: boolean;
  onMute: () => void;
}) {
  const copy = voiceLabels[language];
  const clip = voiceScripts[topic][language];
  const { audioProps, status, play, pause, stop } = useVoicePlayback();
  const isActive = status === "playing" || status === "loading";

  return <>
    <audio {...audioProps} src={voiceTopic(topic, language)} preload={topic === "welcome" ? "metadata" : "none"} muted={muted} />
    <div className="voice-controls">
      <button className="voice-play" type="button" onClick={() => { if (isActive) pause(); else play(); }}>
        {isActive ? <Pause aria-hidden="true" size={19}/> : <Play aria-hidden="true" size={19}/>}
        {isActive ? copy.pause : copy.play}
      </button>
      <button type="button" aria-label={copy.replay} title={copy.replay} onClick={() => play(true)}><RotateCcw aria-hidden="true" size={19}/></button>
      <button type="button" aria-label={copy.stop} title={copy.stop} disabled={status === "ready"} onClick={stop}><Square aria-hidden="true" size={18}/></button>
      <button type="button" aria-label={muted ? copy.unmute : copy.mute} title={muted ? copy.unmute : copy.mute} onClick={onMute}>
        {muted ? <VolumeX aria-hidden="true" size={20}/> : <Volume2 aria-hidden="true" size={20}/>}
      </button>
    </div>
    <div className="voice-status" role="status">
      <span className="voice-wave" data-playing={status === "playing" && !muted} aria-hidden="true"><i/><i/><i/><i/></span>
      {copy[status]}
    </div>
    <p className="voice-caption">{clip.text}</p>
  </>;
}

function PageGuidance({ topics, language, path, muted, onMute, close }: {
  topics: readonly VoiceTopic[];
  language: GuideLanguage;
  path: string;
  muted: boolean;
  onMute: () => void;
  close: () => void;
}) {
  const [topic, setTopic] = useState(topics[0]);
  const copy = voiceLabels[language];
  const target = topicLinks[topic];
  return <>
    <label htmlFor="voice-topic">{copy.topic}</label>
    <select id="voice-topic" value={topic} onChange={(event) => setTopic(event.target.value as VoiceTopic)}>
      {topics.map((item) => <option key={item} value={item}>{voiceScripts[item][language].title}</option>)}
    </select>
    <VoiceClip key={topic + ":" + language} topic={topic} language={language} muted={muted} onMute={onMute}/>
    {target && target !== path && <Link className="voice-link" to={target} onClick={close}>
      {voiceScripts[topic][language].title} <ArrowRight size={16} aria-hidden="true"/>
    </Link>}
  </>;
}

export function VoiceGuide() {
  const { pathname, search } = useLocation();
  const { language } = useCaseProfile();
  const [locale, setLocale] = useState(() => preferredLanguage(language));
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const copy = voiceLabels[locale];
  const route = pathname === "/profile" ? pathname + search : pathname;

  useEffect(() => {
    if (!open) return;
    heading.current?.focus();

    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open]")) return;
      const focus = document.activeElement;
      if (focus === document.body || focus?.closest(".setu-guide")) launcher.current?.focus();
      setOpen(false);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [open]);

  function close(restoreFocus = true) {
    setOpen(false);
    if (restoreFocus) launcher.current?.focus();
  }

  return <div className="setu-guide">
    <button ref={launcher} className="guide-trigger" type="button" aria-label={open ? copy.close : copy.open}
      title={open ? copy.close : copy.open} aria-expanded={open}
      aria-controls={open ? "citizen-voice-guide" : undefined}
      onClick={() => { if (open) close(); else { setLocale(preferredLanguage(language)); setOpen(true); } }}>
      <AudioLines size={25} aria-hidden="true"/>
    </button>
    {open && <section className="guide-panel" id="citizen-voice-guide" aria-labelledby="voice-guide-title" lang={locale}>
      <header className="guide-panel-head">
        <span className="guide-panel-icon"><AudioLines size={20} aria-hidden="true"/></span>
        <div>
          <h2 id="voice-guide-title" ref={heading} tabIndex={-1}>{copy.title}</h2>
          <small>{copy.credit}</small>
        </div>
        <button type="button" onClick={() => close()} aria-label={copy.close}><X size={20} aria-hidden="true"/></button>
      </header>
      <label htmlFor="voice-language">{copy.language}</label>
      <select id="voice-language" value={locale} onChange={(event) => {
        const next = event.target.value as GuideLanguage;
        setLocale(next);
        try { sessionStorage.setItem(languageKey, next); } catch { /* The open guide retains the selection. */ }
      }}>
        <option lang="en" value="en">English</option>
        <option lang="hi" value="hi">हिन्दी</option>
        <option lang="mr" value="mr">मराठी</option>
      </select>
      <PageGuidance key={route} topics={topicsFor(pathname, search)} path={pathname}
        language={locale} muted={muted} onMute={() => setMuted((value) => !value)} close={() => close(false)}/>
    </section>}
  </div>;
}
