import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight, Building2, ChevronDown, CircleHelp, ClipboardList, Compass, Landmark, LibraryBig,
  Search, X, PersonStanding, HandCoins, Accessibility,
} from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { profileLabel, useLocalProfiles } from "../app/LocalProfiles";
import { FeaturedGuides } from "../components/FeaturedGuides";
import { PersonalisedSchemes } from "../components/PersonalisedSchemes";
import { TopicArt, topicTitle } from "../components/TopicArt";
import { getPortalCopy } from "../lib/i18n";
import { SCHEMES, TOPICS } from "../services/catalogueService";
import type { SchemeCategory, SchemeDetail } from "../lib/types";

const labels = {
  en: { all: "Total schemes", central: "Central schemes", state: "Maharashtra schemes", dept: "Departments", close: "Close",
    one: "scheme", many: "schemes", full: "View all", category: "Find schemes by category", group: "Who are you looking for?", by: "Browse by department" },
  hi: { all: "कुल योजनाएँ", central: "केंद्रीय योजनाएँ", state: "महाराष्ट्र की योजनाएँ", dept: "विभाग", close: "बंद करें",
    one: "योजना", many: "योजनाएँ", full: "सभी देखें", category: "श्रेणी के अनुसार योजनाएँ", group: "आप किसके लिए खोज रहे हैं?", by: "विभाग के अनुसार खोजें" },
  mr: { all: "एकूण योजना", central: "केंद्राच्या योजना", state: "महाराष्ट्राच्या योजना", dept: "विभाग", close: "बंद करा",
    one: "योजना", many: "योजना", full: "सर्व पहा", category: "श्रेणीनुसार योजना शोधा", group: "आपण कोणासाठी शोधत आहात?", by: "विभागानुसार शोधा" },
};

const groupSchemes: Partial<Record<string, (scheme: SchemeDetail) => boolean>> = {
  farmers: (s) => s.category === "Agriculture & Farmers",
  students: (s) => s.category === "Education & Scholarships",
  women: (s) => s.category === "Women & Child Welfare" || s.slug === "in-pm-ujjwala",
  workers: (s) => s.category === "Skill & Livelihood" || ["in-pm-sym", "mh-construction-school"].includes(s.slug),
  seniors: (s) => ["mh-shravan-bal", "in-ayushman-70"].includes(s.slug),
  pwd: (s) => ["mh-sanjay-gandhi", "mh-post-matric-scholarship-sc"].includes(s.slug),
  business: (s) => ["in-vishwakarma", "in-e-shram"].includes(s.slug),
};

const audienceCategories: Partial<Record<string, SchemeCategory>> = {
  farmers: "Agriculture & Farmers", students: "Education & Scholarships",
  women: "Women & Child Welfare", workers: "Skill & Livelihood",
};

const departments = Array.from(new Set(SCHEMES.map((s) => s.department))).sort();

function BrowseSchemes() {
  const { language } = useCaseProfile();
  const copy = getPortalCopy(language);
  const text = labels[language];
  const [tab, setTab] = useState(0);
  const [preview, setPreview] = useState<{ title: string; matches: SchemeDetail[]; url?: string }>();
  const dialog = useRef<HTMLDialogElement>(null);
  const tabs = [copy.browseTabCategories, copy.browseTabNeeds, text.dept];
  const stats = [
    { label: text.all, icon: LibraryBig, items: SCHEMES, to: "/schemes" },
    { label: text.state, icon: Building2, items: SCHEMES.filter((s) => s.jurisdiction === "Maharashtra"), to: "/schemes?jurisdiction=Maharashtra" },
    { label: text.central, icon: Landmark, items: SCHEMES.filter((s) => s.jurisdiction === "Central"), to: "/schemes?jurisdiction=Central" },
  ];

  function count(n: number) {
    return n.toLocaleString(language + "-IN") + " " + (n === 1 ? text.one : text.many);
  }
  function open(title: string, matches: SchemeDetail[], url?: string) {
    setPreview({ title, matches, url });
    dialog.current?.showModal();
  }

  return (
    <>
      <nav className="scheme-stats portal-width" aria-label={copy.browseTabJurisdiction}>
        {stats.map(({ label, icon: Icon, to, items }) => (
          <Link to={to} key={to} aria-label={items.length.toLocaleString(language + "-IN") + " " + label}>
            <Icon aria-hidden="true" size={32} strokeWidth={1.7} />
            <span><strong>{items.length.toLocaleString(language + "-IN")}</strong>
              <span>{label}<ArrowRight aria-hidden="true" size={16} /></span></span>
          </Link>
        ))}
      </nav>
      <section className="explore portal-width" aria-labelledby="browse-section-heading">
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
          <h2 id="browse-section-heading">{[text.category, text.group, text.by][tab]}</h2>
          {tab === 0 && (
            <div className="category-matrix">
              {TOPICS.map((category) => {
                const schemes = SCHEMES.filter((s) => s.category === category);
                const label = topicTitle(category, language);
                return (
                  <button key={category} aria-haspopup="dialog" onClick={() => open(label, schemes, "/schemes?category=" + encodeURIComponent(category))}>
                    <TopicArt category={category} />
                    <span>{count(schemes.length)}</span>
                    <strong>{label}</strong>
                  </button>
                );
              })}
            </div>
          )}
          {tab === 1 && (
            <div className="audience-matrix">
              {copy.citizenNeeds.map((need) => {
                const match = groupSchemes[need.id];
                const matches = match ? SCHEMES.filter(match) : [];
                const Icon = need.id === "seniors" ? PersonStanding : need.id === "business" ? HandCoins : need.id === "pwd" ? Accessibility : CircleHelp;
                return match ? (
                  <button key={need.id} onClick={() => open(need.label, matches)}>
                    {audienceCategories[need.id]
                      ? <TopicArt category={audienceCategories[need.id]!} /> : <Icon size={32} />}
                    <strong>{need.label}</strong><span>{count(matches.length)}</span>
                  </button>
                ) : <Link key={need.id} to="/profile"><Icon size={32}/><strong>{need.label}</strong><span>{copy.primaryCta} →</span></Link>;
              })}
            </div>
          )}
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
        <dialog ref={dialog} className="topic-dialog" aria-labelledby="topic-preview-title"
          onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}>
          {preview && <div>
            <div className="topic-dialog-title">
              <h2 id="topic-preview-title">{preview.title}</h2>
              <button aria-label={text.close} onClick={() => dialog.current?.close()}><X size={20}/></button>
            </div>
            <ul>{preview.matches.map((s) => (
              <li key={s.slug}>
                <Link to={"/schemes/" + s.slug}><small>{s.jurisdiction}</small>{s.name}<ArrowRight size={17}/></Link>
              </li>
            ))}</ul>
            {preview.url && <Link className="all-schemes" to={preview.url}>{text.full}<ArrowRight size={17}/></Link>}
          </div>}
        </dialog>
      </section>
    </>
  );
}

export function HomePage() {
  const { language, hasSubmittedProfile, syncStatus } = useCaseProfile();
  const { active } = useLocalProfiles();
  const location = useLocation();
  const resume = (location.state as { resume?: string } | null)?.resume;
  const copy = getPortalCopy(language);
  const steps = [
    { title: copy.entryFindTitle, icon: Compass, to: "/profile" },
    { title: copy.entrySearchTitle, icon: Search, to: "/schemes" },
    { title: copy.entryDocsTitle, icon: ClipboardList, to: "/documents" },
  ];
  return (
    <div className="home">
      <FeaturedGuides />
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
            {steps.map(({ title, icon: Icon, to }, index) => (
              <li key={to}>
                <Link to={to}>
                  <Icon size={26} />
                  <h3>{title}<ArrowRight size={17} /></h3>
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
