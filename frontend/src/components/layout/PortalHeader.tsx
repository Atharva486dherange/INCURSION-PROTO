import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight, ChevronDown, CircleUserRound, Compass, Files, HelpCircle, Home,
  Languages, LayoutGrid, Menu, Search, X, BookOpen, Moon, Sun,
} from "lucide-react";
import setuLogo from "../../assets/nagriksetu-mark.png";
import { useCaseProfile } from "../../app/CaseContext";
import { profileLabel, useLocalProfiles } from "../../app/LocalProfiles";
import { applyTheme, getThemePreference, type ThemePreference } from "../../lib/theme";
import { getPortalCopy } from "../../lib/i18n";
import type { LanguageCode } from "../../lib/types";
import { catalogueService } from "../../services/catalogueService";
import { SectionLink } from "../ui/SectionLink";

const labels = {
  en: { dashboard: "My Dashboard", documents: "Documents", empty: "No schemes found. Try a different keyword.", suggestions: "Search suggestions" },
  hi: { dashboard: "मेरा डैशबोर्ड", documents: "दस्तावेज़", empty: "कोई योजना नहीं मिली। दूसरा शब्द खोजें।", suggestions: "खोज सुझाव" },
  mr: { dashboard: "माझे डॅशबोर्ड", documents: "कागदपत्रे", empty: "योजना सापडली नाही. दुसरा शब्द शोधा.", suggestions: "शोध सूचना" },
};

function SchemeSearch({ language }: { language: LanguageCode }) {
  const copy = getPortalCopy(language);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(-1);
  const search = useRef<HTMLInputElement>(null);
  const matches = catalogueService.listSchemes({
    q: query, category: "ALL", jurisdiction: "ALL", status: "ALL",
  }).slice(0, 5);
  const suggestions = query.trim()
    ? matches.map((item) => ({ label: item.name, to: `/schemes/${item.slug}` }))
    : copy.searchExamples;

  function openResult(to: string) {
    setExpanded(false);
    search.current?.blur();
    navigate(to);
  }

  return (
    <form
      className="portal-search"
      role="search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const term = query.trim();
        openResult(term ? `/schemes?q=${encodeURIComponent(term)}` : "/schemes");
      }}
    >
      <input
        ref={search}
        value={query}
        role="combobox"
        aria-label={copy.searchPlaceholder}
        aria-expanded={expanded}
        aria-controls="search-options"
        aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? `suggestion-${active}` : undefined}
        placeholder={copy.searchHint}
        autoComplete="off"
        onFocus={() => { setExpanded(true); setActive(-1); }}
        onClick={() => setExpanded(true)}
        onChange={(event) => { setQuery(event.target.value); setActive(-1); setExpanded(true); }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setExpanded(false);
            setActive(-1);
          }
          if (event.key === "Enter" && expanded && suggestions[active]) {
            event.preventDefault();
            openResult(suggestions[active].to);
          }
          if (["ArrowDown", "ArrowUp"].includes(event.key) && suggestions.length) {
            event.preventDefault();
            setExpanded(true);
            const last = suggestions.length - 1;
            if (event.key === "ArrowDown") setActive(active === last ? 0 : active + 1);
            else setActive(active <= 0 ? last : active - 1);
          }
        }}
      />
      {query && (
        <button type="button" aria-label={{ en: "Clear search", hi: "खोज हटाएँ", mr: "शोध पुसा" }[language]}
          onClick={() => { setQuery(""); setActive(-1); search.current?.focus(); }}>
          <X size={17} />
        </button>
      )}
      <button type="submit" aria-label={copy.searchButton}><Search size={21} /></button>
      <div className="search-popup" hidden={!expanded}>
        <strong>{query.trim() ? labels[language].suggestions : copy.searchExamplesLabel}</strong>
        <ul id="search-options" role="listbox" aria-label={labels[language].suggestions}>
          {suggestions.map((option, index) => (
            <li
              role="option" key={option.to} id={`suggestion-${index}`}
              aria-selected={active === index}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => openResult(option.to)}
            >
              {option.label}<ArrowUpRight size={17} />
            </li>
          ))}
        </ul>
        {!suggestions.length && <p role="status">{labels[language].empty}</p>}
      </div>
    </form>
  );
}

function ThemeSwitch({ language }: { language: LanguageCode }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const label = { en: "Dark mode", mr: "गडद मोड", hi: "डार्क मोड" }[language];
  useEffect(() => {
    const sync = () => setDark(document.documentElement.dataset.theme === "dark");
    window.addEventListener("nagriksetu:theme", sync);
    return () => window.removeEventListener("nagriksetu:theme", sync);
  }, []);
  return <button className="theme-switch" type="button" role="switch" aria-checked={dark}
    title={label} aria-label={label} onClick={() => applyTheme(dark ? "light" : "dark")}>
    <span className="theme-option" aria-hidden="true"><Sun size={16} /></span>
    <span className="theme-option" aria-hidden="true"><Moon size={16} /></span>
  </button>;
}

function ThemePreferenceControl() {
  const [preference, setPreference] = useState<ThemePreference>(getThemePreference);
  useEffect(() => {
    const sync = () => setPreference(getThemePreference());
    window.addEventListener("nagriksetu:theme", sync);
    return () => window.removeEventListener("nagriksetu:theme", sync);
  }, []);
  return <label className="menu-preference">Appearance
    <select value={preference} onChange={(e) => {
      const next = e.target.value as ThemePreference;
      setPreference(next); applyTheme(next);
    }}>
      <option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option>
    </select>
  </label>;
}

export function PortalHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const { language, setLanguage, hasSubmittedProfile } = useCaseProfile();
  const { active } = useLocalProfiles();
  const navigate = useNavigate();
  const copy = getPortalCopy(language);
  const dashboard = hasSubmittedProfile ? copy.savedAnswersLink : labels[language].dashboard;
  const navItems = [
    { to: "/", label: copy.navHome, icon: Home },
    { to: "/profile", label: copy.navFindSchemes, icon: Compass },
    { to: "/schemes", label: copy.navExploreSchemes, icon: LayoutGrid },
    { to: "/documents", label: labels[language].documents, icon: Files },
    { to: "/dashboard", label: dashboard, icon: CircleUserRound },
    { to: "/how-it-works", label: copy.navHowItWorks, icon: BookOpen },
    { to: "/help", label: copy.navHelp, icon: HelpCircle },
  ];

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  return (
    <>
      <SectionLink id="main-content" className="skip-link">{copy.skipToContent}</SectionLink>
      <header className="portal-head">
        <div className="portal-width">
          <Link to="/" className="brand" aria-label="NagrikSetu" onClick={() => window.scrollY && window.scrollTo(0, 0)}>
            <img className="official-mark" src={setuLogo} alt="" width="48" height="48" />

            <span>Nagrik<span>Setu</span></span>
          </Link>
          {pathname !== "/schemes" && <SchemeSearch key={pathname} language={language} />}
          <div className="portal-actions">
            <label className="portal-language">
              <Languages size={18} aria-hidden="true" />
              <span className="sr-only">{copy.languageLabel}:</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value as LanguageCode)}>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="mr">मराठी</option>
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
            <Link to={active ? "/dashboard" : "/login"} className="dashboard-link" aria-label={active ? dashboard : "Sign in or register"}>
              <CircleUserRound size={19} /><span>{active ? dashboard : "Sign in"}</span>
            </Link>
            <span id="mobile-reading-slot" />
            <ThemeSwitch language={language} />
            <div ref={menu} className="portal-menu" onKeyDown={(event) => {
              if (event.key === "Escape") { setOpen(false); menuButton.current?.focus(); }
            }}>
              <button ref={menuButton} type="button" aria-label={copy.menuButton} aria-expanded={open}
                aria-controls="primary-navigation-list" onClick={() => setOpen(!open)}>
                {open ? <X /> : <Menu />}
              </button>
              <nav hidden={!open} id="primary-navigation-list" aria-label={copy.menuButton}>
                {navItems.map(({ to, label, icon: Icon }) => (
                  <NavLink key={to} to={to} onClick={() => setOpen(false)}>
                    <Icon size={19} />{label}
                  </NavLink>
                ))}
                <ThemePreferenceControl />
                {active ? <button className="menu-account" type="button" onClick={() => { setOpen(false); navigate("/signout"); }}>Sign out · {profileLabel(active)}</button>
                  : <NavLink to="/login" onClick={() => setOpen(false)}><CircleUserRound size={19}/>Sign in or register</NavLink>}
              </nav>
            </div>
          </div>
        </div>
        <nav className="service-navigation" aria-label={{ en: "Primary navigation", hi: "मुख्य नेविगेशन", mr: "मुख्य नेव्हिगेशन" }[language]}>
          <div className="portal-width">
            {navItems.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}
