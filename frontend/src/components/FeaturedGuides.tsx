import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import { useCaseProfile } from "../app/CaseContext";
import family from "../assets/citizen-learning.webp";
import people from "../assets/college-students.webp";
import farmer from "../assets/farmer-sowing.webp";
import { getPortalCopy } from "../lib/i18n";

const messages = {
  en: {
    pause: "Pause slideshow", play: "Play slideshow", altFirst: "A woman and children looking at a laptop together",
    alt: "Students walking on a college campus",
    farmTitle: "Support for farmers", farmText: "Explore PM-KISAN and check which land records to prepare before you apply.",
    farmAction: "Explore PM-KISAN", studyTitle: "Preparing for college?",
    studyText: "Look through the post-matric fee support checklist and mark the documents you already have.",
    next: "Next slide", previous: "Previous slide", slides: "Featured guides",
  },
  hi: {
    pause: "स्लाइड रोकें", play: "स्लाइड चलाएँ", altFirst: "एक महिला और बच्चे साथ में लैपटॉप देखते हुए",
    alt: "कॉलेज परिसर में चलते हुए विद्यार्थी",
    farmTitle: "किसानों के लिए सहायता", farmText: "पीएम-किसान के बारे में जानें और आवेदन से पहले ज़मीन के कागज़ात देखें।",
    farmAction: "पीएम-किसान देखें", studyTitle: "कॉलेज की तैयारी कर रहे हैं?",
    studyText: "मैट्रिकोत्तर शुल्क सहायता की सूची देखें और तैयार दस्तावेज़ों पर निशान लगाएँ।",
    next: "अगली स्लाइड", previous: "पिछली स्लाइड", slides: "विशेष मार्गदर्शिकाएँ",
  },
  mr: {
    pause: "स्लाइड थांबवा", play: "स्लाइड सुरू करा", altFirst: "एक महिला आणि मुले एकत्र लॅपटॉप पाहत आहेत",
    alt: "महाविद्यालयाच्या परिसरात चालणारे विद्यार्थी",
    farmTitle: "शेतकऱ्यांसाठी मदत", farmText: "पीएम-किसान विषयी जाणून घ्या आणि अर्ज करण्यापूर्वी जमिनीची कागदपत्रे तपासा.",
    farmAction: "पीएम-किसान पहा", studyTitle: "महाविद्यालयाची तयारी करत आहात?",
    studyText: "मॅट्रिकोत्तर शुल्क मदतीची यादी पहा आणि तयार असलेली कागदपत्रे नोंदवा.",
    next: "पुढील स्लाइड", previous: "मागील स्लाइड", slides: "विशेष मार्गदर्शिका",
  },
};

const photoCredits = [
  { author: "Tapas Kumar Halder", source: "https://commons.wikimedia.org/wiki/File:Free_Education_for_Underprivileged_children.jpg", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  { author: "University of the Fraser Valley", source: "https://commons.wikimedia.org/wiki/File:UFV_Chandigarh_%2B_SD_College_students_(25532698384).jpg", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" },
  { author: "Phadke09", source: "https://commons.wikimedia.org/wiki/File:Farmer_sowing_rice_in_Western_Ghat_Maharashtra.jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
];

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
    { title: text.farmTitle, description: text.farmText, action: text.farmAction, to: "/schemes/in-pm-kisan", image: farmer, alt: { en: "A farmer sowing rice in Maharashtra", hi: "महाराष्ट्र में धान बोता एक किसान", mr: "महाराष्ट्रात भात पेरणारा शेतकरी" }[language] },
  ];
  const count = slides.length;
  const slide = slides[index];
  const credit = photoCredits[index];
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
                <button type="button" onClick={() => window.dispatchEvent(new Event("nagriksetu:start-guide"))}>
                  {{ en: "Start Voice Guide", hi: "वॉइस गाइड शुरू करें", mr: "आवाज मार्गदर्शक सुरू करा" }[language]}
                </button>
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
        <figure className="guide-photo" key={slide.image}>
          <img className="guide-art" src={slide.image} alt={slide.alt} fetchPriority={index === 0 ? "high" : "auto"} />
          <figcaption>
            <a href={credit.source} target="_blank" rel="noreferrer">{credit.author}</a>
            <span> · </span>
            <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
