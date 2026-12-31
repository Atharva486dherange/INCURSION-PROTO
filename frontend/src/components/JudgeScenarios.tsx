import { Link, useNavigate } from "react-router-dom";
import { useCaseProfile } from "../app/CaseContext";
import { EMPTY_PROFILE, SYNTHETIC_DEMO_PROFILE } from "../services/catalogueService";
import type { CitizenProfileInput } from "../lib/types";

const scenarios: { title: string; description: string; profile?: Partial<CitizenProfileInput>; conflict?: boolean; scheme: string }[] = [
  { title: "Student", description: "Explore a Maharashtra scholarship and its source-linked conditions.",
    profile: { ...SYNTHETIC_DEMO_PROFILE, parentAnnualIncome: 180000, admittedThroughCap: "yes" },
    scheme: "mh-post-matric-scholarship-sc" },
  { title: "Farmer", description: "Review land-related requirements and prepare a document checklist.",
    profile: { ...EMPTY_PROFILE, ageYears: 42, farmerCultivableLand: "yes", incomeTaxPayerInHousehold: "no" },
    scheme: "in-pm-kisan" },
  { title: "Incomplete profile", description: "See how missing answers are prioritised.",
    profile: { ...EMPTY_PROFILE, ageUnknown: true, incomeUnknown: true }, scheme: "in-pm-kisan" },
  { title: "Conflicting records", description: "Compare two synthetic income records and review the change.",
    conflict: true, scheme: "mh-majhi-ladki-bahin" },
];

export function JudgeScenarios() {
  const { loadDemoProfile, setProfile, triggerSeededConflict } = useCaseProfile();
  const navigate = useNavigate();
  function start(scenario: typeof scenarios[number]) {
    if (scenario.conflict) {
      triggerSeededConflict();
      navigate("/conflicts");
      return;
    }
    const base = loadDemoProfile();
    setProfile({ ...base, ...scenario.profile, consentFlag: true }, true);
    navigate("/schemes/" + scenario.scheme);
  }
  return <section className="detail-section">
    <h2>Judge scenarios</h2>
    <p>Each scenario uses fictional information and replaces the current synthetic profile.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {scenarios.map((scenario) => <article key={scenario.title} className="border border-slate-200 rounded-md p-4">
        <h3>{scenario.title}</h3><p>{scenario.description}</p>
        <button className="action-button" onClick={() => start(scenario)}>Open scenario</button>
      </article>)}
    </div>
    <details className="source-note"><summary>GW-2 demonstration guide</summary>
      <ul>
        <li>Discovery and filtering · <Link to="/schemes">Scheme directory</Link></li>
        <li>Personalised checks and uncertainty · Student and incomplete profiles</li>
        <li>Document preparation and dependencies · Farmer checklist</li>
        <li>Conflicts and audit history · Conflicting records</li>
        <li>Readiness reports and official sources · Scheme details and passport</li>
        <li>Accessibility · SetuGuide with English, Hindi and Marathi</li>
      </ul>
    </details>
  </section>;
}
