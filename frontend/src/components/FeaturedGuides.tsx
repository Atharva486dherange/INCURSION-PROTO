import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import { useCaseProfile } from "../app/CaseContext";
import family from "../assets/portal-family.webp";
import people from "../assets/maharashtra.webp";
import farmer from "../assets/hero-farmer.jpg";
import { getPortalCopy } from "../lib/i18n";

const messages = {
  en: {
    pause: "Pause slideshow", play: "Play slideshow", altFirst: "A woman and her father looking up a scheme together",
    alt: "A farmer, student and woman in front of the Western Ghats and Mumbai skyline",
    farmTitle: "Support for farmers", farmText: "Explore PM-KISAN and check which land records to prepare before you apply.",
    farmAction: "Explore PM-KISAN", studyTitle: "Preparing for college?",
    studyText: "Look through the post-matric fee support checklist and mark the documents you already have.",
    next: "Next slide", previous: "Previous slide", slides: "Featured guides",
  },
  hi: {
    pause: "स्लाइड रोकें", play: "स्लाइड चलाएँ", altFirst: "एक महिला और उनके पिता फ़ोन पर योजना देखते हुए",
    alt: "पश्चिमी घाट और मुंबई के सामने किसान, छात्रा और महिला",
    farmTitle: "किसानों के लिए सहायता", farmText: "पीएम-किसान के बारे में जानें और आवेदन से पहले ज़मीन के कागज़ात देखें।",
    farmAction: "पीएम-किसान देखें", studyTitle: "कॉलेज की तैयारी कर रहे हैं?",
    studyText: "मैट्रिकोत्तर शुल्क सहायता की सूची देखें और तैयार दस्तावेज़ों पर निशान लगाएँ।",
    next: "अगली स्लाइड", previous: "पिछली स्लाइड", slides: "विशेष मार्गदर्शिकाएँ",
  },
  mr: {
    pause: "स्लाइड थांबवा", play: "स्लाइड सुरू करा", altFirst: "वडील व मुलगी फोनवर योजना शोधत आहेत",
    alt: "सह्याद्री व मुंबईच्या पार्श्वभूमीवर शेतकरी, विद्यार्थिनी आणि महिला",
    farmTitle: "शेतकऱ्यांसाठी मदत", farmText: "पीएम-किसान विषयी जाणून घ्या आणि अर्ज करण्यापूर्वी जमिनीची कागदपत्रे तपासा.",
    farmAction: "पीएम-किसान पहा", studyTitle: "महाविद्यालयाची तयारी करत आहात?",
    studyText: "मॅट्रिकोत्तर शुल्क मदतीची यादी पहा आणि तयार असलेली कागदपत्रे नोंदवा.",
    next: "पुढील स्लाइड", previous: "मागील स्लाइड", slides: "विशेष मार्गदर्शिका",
  },
};

export function FeaturedGuides() {
  const { language } = useCaseProfile();
  const copy = getPortalCopy(language);
  const text = messages[language];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const [hover, setHover] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const start = useRef<{ x: number; y: number } | null>(null);
  const slides = [
    { title: copy.heroHeading, description: copy.heroSubtext, action: copy.primaryCta, to: "/profile", image: family, alt: text.altFirst },
    { title: text.studyTitle, description: text.studyText, action: copy.entryDocsCta, to: "/documents?scheme=mh-post-matric-freeship-sc", image: people, alt: text.alt },
    { title: text.farmTitle, description: text.farmText, action: text.farmAction, to: "/schemes/in-pm-kisan", image: farmer, alt: copy.heroImageAlt },
  ];
  const count = slides.length;
  const slide = slides[index];
  const rotating = playing && !hover && !hidden;
  useEffect(() => {
    const onVisibilityChange = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setIndex((old) => (old + 1) % count), 12000);
    return () => window.clearTimeout(timer);
  }, [index, rotating, count]);

  function select(position: number) {
    setPlaying(false);
    setIndex((position + count) % count);
  }

  return (
    <section className={"guides guide-" + index} aria-label={text.slides} aria-roledescription="carousel"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={(event) => { if (!event.target.closest(".play-control")) setPlaying(false); }}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        start.current = { x: touch.clientX, y: touch.clientY };
      }}
      onTouchEnd={(event) => {
        if (!start.current) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.current.x;
        const dy = touch.clientY - start.current.y;
        if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) select(index + (dx < 0 ? 1 : -1));
        start.current = null;
      }}
    >
      <div className="portal-width">
        <div className="guide-content">
          <p className="guide-place">{copy.heroEyebrow}</p>
          <div aria-live={rotating ? "off" : "polite"} aria-atomic="true">
            <div className="guide-message" key={index}>
              <h1 id="page-title" tabIndex={-1}>
                {index === 0 && language === "en" ? <>Which schemes{" "}<br /><em>can I apply for?</em></> : slide.title}
              </h1>
              <p>{slide.description}</p>
              <div className="guide-links">
                <Link className="primary-action" to={slide.to}>{slide.action}<ArrowRight size={20} /></Link>
                <Link to={index === 0 ? "/schemes" : "/profile"}>{index === 0 ? copy.secondaryCta : copy.primaryCta}</Link>
              </div>
            </div>
          </div>
          <div className="slide-controls">
            <button aria-label={text.previous} onClick={() => select(index - 1)}><ChevronLeft size={19} /></button>
            {slides.map((item, position) => (
              <button key={item.to} className="slide-dot" aria-current={index === position ? "true" : undefined}
                aria-label={item.title} onClick={() => select(position)} />
            ))}
            <button aria-label={text.next} onClick={() => select(index + 1)}><ChevronRight size={19} /></button>
            <button className="play-control" aria-label={playing ? text.pause : text.play}
              onClick={() => { setPlaying(!playing); setHover(false); }}>
              {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
            </button>
          </div>
        </div>
        <img key={slide.image} className="guide-art" src={slide.image} alt={slide.alt} fetchPriority="high" />
      </div>
    </section>
  );
}
