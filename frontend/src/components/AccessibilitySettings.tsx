import { ReadingLevels, levelIds } from "./ReadingLevels";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Accessibility, X } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";

const labels = {
  contrast: ["High contrast", "उच्च कंट्रास्ट", "उच्च कॉन्ट्रास्ट"],
  links: ["Highlight links", "लिंक उभारें", "दुवे ठळक करा"],
  large: ["Larger text", "बड़ा पाठ", "मोठा मजकूर"],
  spacing: ["Wider text spacing", "अक्षरों में अंतर", "अक्षरांतील अंतर"],
  pause: ["Pause motion", "गतिविधि रोकें", "हालचाल थांबवा"],
  images: ["Hide photographs", "फ़ोटो छिपाएँ", "छायाचित्रे लपवा"],
  reading: ["Simpler reading font", "सरल पठन फ़ॉन्ट", "सुलभ वाचन फॉन्ट"],
  cursor: ["Large cursor", "बड़ा कर्सर", "मोठा कर्सर"],
  tips: ["Show control labels", "नियंत्रण लेबल दिखाएँ", "नियंत्रणांची नावे दाखवा"],
  leading: ["Taller lines", "पंक्तियों में अंतर", "ओळींतील अंतर"],
  align: ["Align text to start", "पाठ बाएँ रखें", "मजकूर डावीकडे ठेवा"],
  saturation: ["Grayscale", "श्वेत-श्याम", "कृष्णधवल"],
  size: ["Large launcher", "बड़ा बटन", "मोठे बटण"],
  left: ["Move launcher left", "बटन बाएँ रखें", "बटण डावीकडे ठेवा"],
  hide: ["Hide floating button", "तैरता बटन छिपाएँ", "तरंगते बटण लपवा"],
};
type Option = keyof typeof labels;
const key = "nagriksetu_reading_settings_v1";
const options = Object.keys(labels) as Option[];
function read(): Option[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? options.filter(item => !levelIds.includes(item) && value.includes(item)) : [];
  } catch { return []; }
}
export function AccessibilitySettings() {
  const { language } = useCaseProfile();
  const i = language === "hi" ? 1 : language === "mr" ? 2 : 0;
  const title = ["Accessibility settings", "सुलभता सेटिंग", "सुलभता सेटिंग्ज"][i];
  const [settings, setSettings] = useState<Option[]>(read);
  const dialog = useRef<HTMLDialogElement>(null);
  const footer = useRef<HTMLButtonElement>(null);
  const [tip, setTip] = useState("");
  const [mobileSlot, setMobileSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const mobile = window.matchMedia?.("(max-width: 760px)");
    if (!mobile) return;
    const moveLauncher = () => setMobileSlot(mobile.matches ? document.getElementById("mobile-reading-slot") : null);
    moveLauncher();
    mobile.addEventListener("change", moveLauncher);
    return () => mobile.removeEventListener("change", moveLauncher);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.reading = settings.join(" ");
    window.dispatchEvent(new Event("nagriksetu:reading"));
    try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* Session-only mode. */ }
    return () => { delete document.documentElement.dataset.reading; };
  }, [settings]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.ctrlKey && !e.altKey && !e.metaKey && e.key.toLowerCase() === "u") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close(); else dialog.current?.showModal();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (!settings.includes("tips")) return;
    const show = (e: Event) => {
      const el = e.target instanceof Element ? e.target.closest("button,a,input,select") : null;
      setTip(el?.getAttribute("aria-label") || el?.getAttribute("title") || "");
    };
    const clear = () => setTip("");
    document.addEventListener("focusin", show); document.addEventListener("pointerover", show);
    document.addEventListener("pointerout", clear); document.addEventListener("focusout", clear);
    return () => {
      document.removeEventListener("focusin", show); document.removeEventListener("pointerover", show);
      document.removeEventListener("pointerout", clear); document.removeEventListener("focusout", clear);
    };
  }, [settings]);
  const launcher = <button type="button" className="reading-launcher" aria-label={title} title={title}
    aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><Accessibility aria-hidden="true"/></button>;
  return <div className="reading-tools">
    <button className="reading-entry" ref={footer} onClick={() => dialog.current?.showModal()}>{title}</button>
    {!settings.includes("hide") && (mobileSlot ? createPortal(launcher, mobileSlot) : launcher)}
    {settings.includes("tips") && tip && <span className="reading-tip">{tip}</span>}
    <dialog ref={dialog} aria-labelledby="reading-title" className="reading-panel" onClose={() => { if (settings.includes("hide")) footer.current?.focus(); }}>
      <header><h2 id="reading-title">{title}</h2><button autoFocus aria-label={["Close","बंद करें","बंद करा"][i]} onClick={() => dialog.current?.close()}><X/></button></header>
      <ReadingLevels languageIndex={i}/><div className="reading-options">{options.filter(option=>!levelIds.includes(option)).map(option => <label key={option}><input type="checkbox" checked={settings.includes(option)}
        onChange={() => setSettings(previous => previous.includes(option) ? previous.filter(v => v !== option) : [...previous,option])}/>{labels[option][i]}</label>)}</div>
      <button className="reading-reset" onClick={() => { setSettings([]); window.dispatchEvent(new Event("reading:reset")); }}>{["Reset all settings","सभी सेटिंग रीसेट करें","सर्व सेटिंग्ज रीसेट करा"][i]}</button>
      <small>{["Keyboard shortcut","कीबोर्ड शॉर्टकट","कीबोर्ड शॉर्टकट"][i]} · Ctrl + U</small>
    </dialog>
  </div>;
}
