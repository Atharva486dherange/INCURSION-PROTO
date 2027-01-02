import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type UIEvent } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useCaseProfile } from "../app/CaseContext";
import family from "../assets/citizen-learning.webp";
import students from "../assets/college-students.webp";
import farmer from "../assets/farmer-sowing.webp";
import { getPortalCopy } from "../lib/i18n";

const photos = {
  family: {
    src: family,
    author: "Tapas Kumar Halder",
    source: "https://commons.wikimedia.org/wiki/File:Free_Education_for_Underprivileged_children.jpg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
  students: {
    src: students,
    author: "University of the Fraser Valley",
    source: "https://commons.wikimedia.org/wiki/File:UFV_Chandigarh_%2B_SD_College_students_(25532698384).jpg",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
  farmer: {
    src: farmer,
    author: "Phadke09",
    source: "https://commons.wikimedia.org/wiki/File:Farmer_sowing_rice_in_Western_Ghat_Maharashtra.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
};

const messages = {
  en: {
    banner: "Featured schemes and guides", carousel: "carousel", slide: "slide",
    previous: "Previous slide", next: "Next slide", pause: "Pause slideshow", play: "Play slideshow",
    familyAlt: "A woman and children looking at a laptop together",
    studyAlt: "Students walking on a college campus",
    farmAlt: "A farmer sowing rice in Maharashtra",
    studyTitle: "Preparing for college?",
    studyBody: "Explore tuition fee support and see which documents to get ready for a post-matric application.",
    studyLink: "MahaDBT student guide",
    farmTitle: "Support for farmers",
    farmBody: "Explore PM-KISAN and check which land and bank records to prepare before you apply.",
    farmLink: "Explore PM-KISAN",
  },
  hi: {
    banner: "प्रमुख योजनाएँ और मार्गदर्शिकाएँ", carousel: "स्लाइड समूह", slide: "स्लाइड",
    previous: "पिछली स्लाइड", next: "अगली स्लाइड", pause: "स्लाइड शो रोकें", play: "स्लाइड शो चलाएँ",
    familyAlt: "एक महिला और बच्चे साथ में लैपटॉप देखते हुए",
    studyAlt: "कॉलेज परिसर में चलते हुए विद्यार्थी",
    farmAlt: "महाराष्ट्र में धान बोता एक किसान",
    studyTitle: "कॉलेज की तैयारी कर रहे हैं?",
    studyBody: "मैट्रिकोत्तर शुल्क सहायता और आवेदन के लिए ज़रूरी दस्तावेज़ देखें।",
    studyLink: "महाडीबीटी छात्र मार्गदर्शिका",
    farmTitle: "किसानों के लिए सहायता",
    farmBody: "पीएम-किसान के बारे में जानें और आवेदन से पहले ज़मीन और बैंक के रिकॉर्ड देखें।",
    farmLink: "पीएम-किसान देखें",
  },
  mr: {
    banner: "निवडक योजना आणि मार्गदर्शिका", carousel: "स्लाइड संच", slide: "स्लाइड",
    previous: "मागील स्लाइड", next: "पुढील स्लाइड", pause: "स्लाइड शो थांबवा", play: "स्लाइड शो सुरू करा",
    familyAlt: "एक महिला आणि मुले एकत्र लॅपटॉप पाहत आहेत",
    studyAlt: "महाविद्यालयाच्या परिसरात चालणारे विद्यार्थी",
    farmAlt: "महाराष्ट्रात भात पेरणारा शेतकरी",
    studyTitle: "महाविद्यालयाची तयारी करत आहात?",
    studyBody: "मॅट्रिकोत्तर शुल्क मदत आणि अर्जासाठी लागणारी कागदपत्रे पहा.",
    studyLink: "महाडीबीटी विद्यार्थी मार्गदर्शिका",
    farmTitle: "शेतकऱ्यांसाठी मदत",
    farmBody: "पीएम-किसान योजनेची माहिती आणि अर्जापूर्वी तयार ठेवायची जमीन व बँकेची कागदपत्रे पहा.",
    farmLink: "पीएम-किसान पहा",
  },
};

const rotationInterval = 8000;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

export function HomeCarousel() {
  const { language } = useCaseProfile();
  const copy = getPortalCopy(language);
  const text = messages[language];
  const track = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const destination = useRef(0);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia?.(reducedMotionQuery).matches);
  const [hovered, setHovered] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const slides = [
    { photo: "family", alt: text.familyAlt, title: copy.heroHeading, body: copy.heroSubtext, action: copy.primaryCta, to: "/profile" },
    { photo: "students", alt: text.studyAlt, title: text.studyTitle, body: text.studyBody, action: text.studyLink, to: "/scholarship-guide" },
    { photo: "farmer", alt: text.farmAlt, title: text.farmTitle, body: text.farmBody, action: text.farmLink, to: "/schemes/in-pm-kisan" },
  ] as const;
  const slideCount = slides.length;
  const rotating = playing && !hovered && pageVisible;
  const current = slides[active];
  const credit = photos[current.photo];

  useEffect(() => {
    const motionPreference = window.matchMedia?.(reducedMotionQuery);
    const updateMotion = (event: MediaQueryListEvent) => { if (event.matches) setPlaying(false); };
    const updateVisibility = () => setPageVisible(!document.hidden);
    motionPreference?.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      window.clearTimeout(settleTimer.current);
      motionPreference?.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const openSlide = useCallback((index: number) => {
    const next = (index + slideCount) % slideCount;
    destination.current = next;
    window.clearTimeout(settleTimer.current);
    const viewport = track.current;
    if (!viewport?.scrollTo) {
      setActive(next);
      return;
    }

    const left = next * viewport.clientWidth;
    const reducedMotion = window.matchMedia?.(reducedMotionQuery).matches;
    const distance = Math.abs(left - viewport.scrollLeft);
    const jump = reducedMotion || distance > viewport.clientWidth + 1 || distance < 1;
    viewport.scrollTo({ left, behavior: jump ? "instant" : "smooth" });
    if (jump) setActive(next);
  }, [slideCount]);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => openSlide(destination.current + 1), rotationInterval);
    return () => window.clearTimeout(timer);
  }, [active, openSlide, rotating]);

  function pickSlide(index: number) {
    setPlaying(false);
    openSlide(index);
  }

  function syncAfterScroll(event: UIEvent<HTMLDivElement>) {
    const viewport = event.currentTarget;
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      if (!viewport.clientWidth) return;
      const index = Math.round(viewport.scrollLeft / viewport.clientWidth);
      destination.current = Math.max(0, Math.min(index, slides.length - 1));
      setActive(destination.current);
    }, 120);
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const next = event.key === "ArrowRight" ? destination.current + 1
      : event.key === "ArrowLeft" ? destination.current - 1
      : event.key === "Home" ? 0
      : event.key === "End" ? slides.length - 1
      : undefined;
    if (next === undefined) return;
    event.preventDefault();
    pickSlide(next);
  }

  return <section className="home-carousel" aria-label={text.banner} aria-roledescription={text.carousel}
    onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
    onPointerLeave={event => { if (event.pointerType === "mouse") setHovered(false); }}
    onFocusCapture={event => {
      if (!event.target.closest(".home-carousel-playback") || event.target.matches(":focus-visible")) setPlaying(false);
    }}>
    <div className="home-carousel-controls" onKeyDown={handleKeys}>
      <button type="button" className="home-carousel-playback" aria-label={playing ? text.pause : text.play}
        title={playing ? text.pause : text.play} aria-controls="home-slides" onClick={() => setPlaying(value => !value)}>
        {playing ? <Pause size={16} aria-hidden="true"/> : <Play size={16} aria-hidden="true"/>}
      </button>
      <button type="button" className="home-carousel-arrow home-carousel-arrow--previous"
        aria-label={text.previous} aria-controls="home-slides" onClick={() => pickSlide(destination.current - 1)}>
        <ChevronLeft size={29} aria-hidden="true"/>
      </button>
      <div className="home-carousel-pagination">
        {slides.map((slide, index) =>
          <button key={slide.photo} type="button" className="home-carousel-dot" aria-controls="home-slides"
            aria-label={slide.title} aria-current={index === active ? "true" : undefined}
            onClick={() => pickSlide(index)} />
        )}
      </div>
      <button type="button" className="home-carousel-arrow home-carousel-arrow--next"
        aria-label={text.next} aria-controls="home-slides" onClick={() => pickSlide(destination.current + 1)}>
        <ChevronRight size={29} aria-hidden="true"/>
      </button>
    </div>
    <div id="home-slides" className="home-carousel-track" ref={track} onScroll={syncAfterScroll}
      onTouchStart={() => setPlaying(false)}
      onWheel={event => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) setPlaying(false); }}>
      {slides.map((slide, index) => {
        const selected = index === active;
        const Heading = selected ? "h1" : "h2";
        return <div key={slide.photo} className={"home-slide home-slide--" + slide.photo} role="group"
          aria-roledescription={text.slide} aria-label={(index + 1) + " / " + slides.length}
          aria-hidden={!selected} inert={!selected}>
          <img className="home-slide-photo" src={photos[slide.photo].src} alt={slide.alt}
            fetchPriority={index === 0 ? "high" : undefined} loading={index === 0 ? "eager" : "lazy"} draggable={false}/>
          <div className="portal-width home-slide-inner">
            <div className="home-slide-copy">
              <p className="home-eyebrow">{copy.heroEyebrow}</p>
              <Heading id={selected ? "page-title" : undefined} className="home-slide-heading">{slide.title}</Heading>
              <p className="home-lead">{slide.body}</p>
              <div className="home-slide-actions">
                <Link className="home-primary" to={slide.to}>
                  {slide.action}<ArrowRight size={19} aria-hidden="true"/>
                </Link>
                <Link className="home-secondary" to="/schemes">{copy.secondaryCta}</Link>
              </div>
            </div>
          </div>
        </div>;
      })}
    </div>
    <p className="sr-only" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
      {(active + 1) + " / " + slides.length + " · " + current.title}
    </p>
    <p className="photo-credit">
      <a href={credit.source}>{credit.author}</a><span aria-hidden="true"> · </span>
      <a href={credit.licenseUrl}>{credit.license}</a>
    </p>
  </section>;
}
