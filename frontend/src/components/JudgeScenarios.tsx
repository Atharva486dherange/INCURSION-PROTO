import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCaseProfile } from "../app/CaseContext";
import { useLocalProfiles, type LocalProfile } from "../app/LocalProfiles";
import { EMPTY_PROFILE, SYNTHETIC_DEMO_PROFILE } from "../services/catalogueService";
import type { CitizenProfileInput } from "../lib/types";

const scenarios: { title: string; persona: LocalProfile["persona"]; description: string; profile?: CitizenProfileInput; to: string }[] = [
  { title: "Student", persona: "Student", description: "Check a scholarship against a student’s answers and review the source.",
    profile: { ...SYNTHETIC_DEMO_PROFILE, parentAnnualIncome: 180000, admittedThroughCap: "yes",
      answers: { withinCourseLimit: true, repeatedClassTwice: false } },
    to: "/schemes/mh-post-matric-scholarship-sc" },
  { title: "Farmer", persona: "Farmer", description: "Discover matches for a farming household, then prepare a document checklist.",
    profile: { ...EMPTY_PROFILE, ageYears: 42, occupation: "Farmer / Cultivator", farmerCultivableLand: "yes", incomeTaxPayerInHousehold: "no",
      answers: { institutionalLand: false, publicOffice: false, govEmployee: false, pension10k: false, registeredProfession: false } },
    to: "/schemes" },
  { title: "Incomplete profile", persona: "Other", description: "See which PM-KISAN checks need an answer.",
    profile: { ...EMPTY_PROFILE, ageUnknown: true, incomeUnknown: true }, to: "/schemes/in-pm-kisan" },
  { title: "Conflicting records", persona: "Household", description: "Compare two income records and choose whether to resolve them.",
    to: "/conflicts?scheme=mh-majhi-ladki-bahin" },
];

export function JudgeScenarios() {
  const { setProfile, triggerSeededConflict } = useCaseProfile();
  const { active, register } = useLocalProfiles();
  const { state } = useLocation();
  const navigate = useNavigate();
  const launched = useRef(false);
  // Registration remounts CaseProvider. Seed only after switching to the new workspace.
  useEffect(() => {
    const scenario = scenarios.find((item) => item.title === state?.demoScenario);
    if (!active || !scenario || launched.current) return;
    launched.current = true;
    if (scenario.profile) setProfile(scenario.profile, true);
    else triggerSeededConflict();
    navigate(scenario.to, { replace: true });
  }, [active, state, navigate, setProfile, triggerSeededConflict]);
  return <section className="detail-section">
    <h2>Choose a starting point</h2>
    <p>Each scenario creates a separate demo profile in this tab and sends fictional answers to the checker. Use synthetic data only.</p>
    <div className="mt-4 divide-y divide-slate-200">
      {scenarios.map((scenario) => <article key={scenario.title} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="max-w-md"><strong>{scenario.title}</strong><p className="muted">{scenario.description}</p></div>
        <button className="action-button" onClick={() => {
          register(scenario.persona);
          navigate("/demo", { state: { demoScenario: scenario.title } });
        }}>Open {scenario.title.toLowerCase()} scenario</button>
      </article>)}
    </div>
    <details className="source-note"><summary>GW-2 demonstration guide</summary>
      <ul>
        <li>Discovery and filtering · <Link to="/schemes">Scheme directory</Link></li>
        <li>Personalised checks and uncertainty · Student and incomplete profiles</li>
        <li>Document preparation and dependencies · Farmer checklist</li>
        <li>Conflicts and audit history · Conflicting records</li>
        <li>Readiness reports and official sources · Scheme details and passport</li>
        <li>Accessibility · Citizen Voice Guide with English, Hindi and Marathi</li>
      </ul>
    </details>
  </section>;
}
