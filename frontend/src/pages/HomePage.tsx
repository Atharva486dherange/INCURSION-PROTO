import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight, ChevronDown, CircleHelp, ClipboardList, Compass, Landmark,
} from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { profileLabel, useLocalProfiles } from "../app/LocalProfiles";
import { HomeCarousel } from "../components/HomeCarousel";
import { PersonalisedSchemes } from "../components/PersonalisedSchemes";
import { TopicArt, topicTitle } from "../components/TopicArt";
import { getPortalCopy } from "../lib/i18n";
import { SCHEMES, TOPICS } from "../services/catalogueService";
import { SchemeGoals } from "../components/SchemeGoals";

const labels = {
  en: { all: "Total schemes", central: "Central schemes", state: "Maharashtra schemes",
    one: "scheme", many: "schemes", tabs: ["By category", "By goal", "By department"],
    headings: ["Find schemes by category", "What would you like help with?", "Browse by department"] },
  hi: { all: "कुल योजनाएँ", central: "केंद्रीय योजनाएँ", state: "महाराष्ट्र की योजनाएँ",
    one: "योजना", many: "योजनाएँ", tabs: ["श्रेणी से", "ज़रूरत से", "विभाग से"],
    headings: ["श्रेणी के अनुसार योजनाएँ", "आपको किस काम में मदद चाहिए?", "विभाग के अनुसार खोजें"] },
  mr: { all: "एकूण योजना", central: "केंद्राच्या योजना", state: "महाराष्ट्राच्या योजना",
    one: "योजना", many: "योजना", tabs: ["श्रेणीनुसार", "गरजेनुसार", "विभागानुसार"],
    headings: ["श्रेणीनुसार योजना शोधा", "तुम्हाला कशासाठी मदत हवी आहे?", "विभागानुसार शोधा"] },
};

const departments = Array.from(new Set(SCHEMES.map((s) => s.department))).sort();

function BrowseSchemes() {
  const { language } = useCaseProfile();
  const copy = getPortalCopy(language);
  const text = labels[language];
  const [tab, setTab] = useState(0);
  const tabs = text.tabs;
  const stats = [
    { label: text.all, items: SCHEMES, to: "/schemes" },
    { label: text.state, items: SCHEMES.filter((s) => s.jurisdiction === "Maharashtra"), to: "/schemes?jurisdiction=Maharashtra" },
    { label: text.central, items: SCHEMES.filter((s) => s.jurisdiction === "Central"), to: "/schemes?jurisdiction=Central" },
  ];

  function count(n: number) {
    return n.toLocaleString(language + "-IN") + " " + (n === 1 ? text.one : text.many);
  }
  return (
    <div className="service-directory portal-width">
      <nav className="jurisdiction-list" aria-label={copy.browseTabJurisdiction}>
        <h2>{{ en: "Scheme directory", hi: "योजना निर्देशिका", mr: "योजना निर्देशिका" }[language]}</h2>
        {stats.map(({ label, to, items }) => (
          <Link to={to} key={to} aria-label={items.length.toLocaleString(language + "-IN") + " " + label}>
            <span>{label}</span><strong>{items.length.toLocaleString(language + "-IN")}</strong>
          </Link>
        ))}
      </nav>
      <section className="explore" aria-labelledby="browse-section-heading">
        <div role="tablist" aria-label={copy.browseSectionTitle} onKeyDown={(event) => {
          const next = event.key === "ArrowLeft" ? (tab + 2) % 3 : event.key === "ArrowRight" ? (tab + 1) % 3
            : event.key === "Home" ? 0 : event.key === "End" ? 2 : undefined;
          if (next !== undefined) {
            event.preventDefault();
            setTab(next);
            document.getElementById("topic-tab-" + next)?.focus();
          }
        }}>
          {tabs.map((name, i) => (
            <button key={name} id={"topic-tab-" + i} role="tab" aria-selected={i === tab}
              tabIndex={i === tab ? 0 : -1} aria-controls="browse-panel" onClick={() => setTab(i)}>{name}</button>
          ))}
        </div>
        <div role="tabpanel" id="browse-panel" aria-labelledby={"topic-tab-" + tab} key={tab}>
          <h2 id="browse-section-heading">{text.headings[tab]}</h2>
          {tab === 0 && (
            <div className="category-matrix">
              {TOPICS.map((category) => {
                const schemes = SCHEMES.filter((s) => s.category === category);
                const label = topicTitle(category, language);
                return (
                  <Link key={category} to={"/schemes?category=" + encodeURIComponent(category)}>
                    <TopicArt category={category}/>
                    <div><strong>{label}</strong><span>{count(schemes.length)}</span></div>
                    <ArrowRight size={17} className="category-arrow" aria-hidden="true"/>
                  </Link>
                );
              })}
            </div>
          )}
          {tab === 1 && <SchemeGoals language={language} count={count}/>}
          {tab === 2 && (
            <div className="department-directory">
              {departments.map((department) => (
                <Link key={department} to={"/schemes?department=" + encodeURIComponent(department)}>
                  <Landmark size={24} /><span>{department}<small>{count(SCHEMES.filter((s) => s.department === department).length)}</small></span>
                  <ArrowRight size={17}/>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function HomePage() {
  const { language, hasSubmittedProfile, syncStatus } = useCaseProfile();
  const { active } = useLocalProfiles();
  const location = useLocation();
  const resume = (location.state as { resume?: string } | null)?.resume;
  const copy = getPortalCopy(language);
  const steps = [
    { icon: Compass, to: "/profile" },
    { icon: CircleHelp, to: "/schemes" },
    { icon: ClipboardList, to: "/documents" },
  ];
  return (
    <div className="home">
      <HomeCarousel />
      {active && resume?.startsWith("/") && !resume.startsWith("//") && <div className="resume-strip portal-width">
        <Link className="text-link" to={resume}>Return to the page you opened <ArrowRight size={17}/></Link>
      </div>}
      {active && <section className="workspace-strip portal-width" aria-label="Your workspace">
        <div><p className="section-kicker">Your workspace</p><h2>{profileLabel(active)}</h2>
          <p>{hasSubmittedProfile && syncStatus === "ready" ? "Your answers are ready to explore." : "Add answers to see schemes relevant to your situation."}</p></div>
        <Link className="action-button" to={hasSubmittedProfile ? "/schemes" : "/profile"}>
          {hasSubmittedProfile ? "See personalised results" : "Find schemes for me"} <ArrowRight size={18}/>
        </Link>
      </section>}
      {active && <div className="portal-width"><PersonalisedSchemes /></div>}
      <BrowseSchemes />
      <section className="process" aria-labelledby="entry-points-heading">
        <div className="portal-width">
          <h2 id="entry-points-heading">{copy.entryHeading}</h2>
          <ol>
            {steps.map(({ icon: Icon, to }, index) => (
              <li key={to}>
                <Link to={to}>
                  <Icon size={26} />
                  <h3>{copy.howWorksSteps[index].title}<ArrowRight size={17} aria-hidden="true"/></h3>
                  <p>{copy.howWorksSteps[index].desc}</p>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="home-help portal-width" aria-labelledby="about-faq-heading">
        <div>
          <h2 id="about-faq-heading">{copy.faqHeading}</h2>
          <p>{copy.helpBody}</p>
          <Link to="/help">{copy.helpCta}<ArrowRight size={18} /></Link>
        </div>
        <div className="ns-faq">
          {copy.faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}<ChevronDown size={20} /></summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
