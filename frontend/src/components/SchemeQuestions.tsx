import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import type { CitizenProfileInput, SchemeDetail } from "../lib/types";
import { answerFor, CATEGORY_OPTIONS } from "../services/catalogueService";

const triFields = [
  "currentlyEnrolledPostMatric", "sscPassed", "institutionInMaharashtra", "professionalCourse",
  "admittedThroughCap", "farmerCultivableLand", "incomeTaxPayerInHousehold", "hasEligibleBankAccount",
] as const;
type TriField = typeof triFields[number];
const typedLabels: Record<string, string> = {
  state: "State of residence", ageYears: "Age in years", categoryGroup: "Social category",
  annualHouseholdIncome: "Annual family income (₹)", parentAnnualIncome: "Annual parent or guardian income (₹)",
  currentlyEnrolledPostMatric: "Are you enrolled in a course after Class 10?",
  sscPassed: "Have you passed Class 10 or an equivalent examination?",
  institutionInMaharashtra: "Is your institution government-recognised and located in Maharashtra?",
  professionalCourse: "Are you studying a professional course?",
  admittedThroughCap: "Did you get admission through a CAP round?",
  farmerCultivableLand: "Does your farmer family own cultivable land in its name?",
  incomeTaxPayerInHousehold: "Did anyone in your farmer family pay income tax in the last assessment year?",
  hasEligibleBankAccount: "Do you have an active account in your own name?",
};

export function assignAnswer(profile: CitizenProfileInput, key: string, value: string): CitizenProfileInput {
  const unsureFields = (profile.unsureFields ?? []).filter((field) => field !== key);
  if (value === "unknown") unsureFields.push(key);
  const next = { ...profile, answers: { ...profile.answers }, unsureFields };
  if (key === "ageYears") return { ...next, ageYears: value === "" || value === "unknown" ? null : Number(value), ageUnknown: value === "" || value === "unknown" };
  if (key === "state") return { ...next, state: value as CitizenProfileInput["state"] };
  if (key === "categoryGroup") return { ...next, categoryGroup: value === "unknown" ? "" : value, categoryUnknown: value === "unknown" };
  if (key === "parentAnnualIncome") return { ...next, parentAnnualIncome: value === "" || value === "unknown" ? null : Number(value) };
  if (key === "annualHouseholdIncome") return { ...next, annualHouseholdIncome: value === "" || value === "unknown" ? null : Number(value), incomeUnknown: value === "" || value === "unknown" };
  if (triFields.includes(key as TriField)) return { ...next, [key]: value as CitizenProfileInput[TriField] };
  if (value === "unknown") delete next.answers[key];
  else next.answers[key] = value === "yes";
  return next;
}

export function inputValue(profile: CitizenProfileInput, key: string): string {
  if (key === "parentAnnualIncome") return profile.parentAnnualIncome == null ? "" : String(profile.parentAnnualIncome);
  const value = answerFor(profile, key);
  if (key === "state") return value == null ? "unknown" : String(value);
  if (key === "categoryGroup") return value == null ? "unknown" : String(value);
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (triFields.includes(key as TriField) || !Object.hasOwn(typedLabels, key)) return "unknown";
  return value == null ? "" : String(value);
}

export function SchemeQuestions({ scheme }: { scheme: SchemeDetail }) {
  const { profile, setProfile, syncStatus } = useCaseProfile();
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  const questions = new Map<string, string>();
  for (const rule of scheme.eligibilityCriteria) {
    const condition = rule.appliesWhen;
    if (condition) {
      const label = condition.question ?? typedLabels[condition.field];
      if (label) questions.set(condition.field, label);
    }
    const key = rule.incomeBasis === "parent" ? "parentAnnualIncome" : rule.fieldKey;
    const label = rule.question ?? typedLabels[key];
    if (label) questions.set(key, label);
  }
  for (const doc of scheme.requiredDocuments) {
    const condition = doc.appliesWhen;
    if (condition) {
      const label = condition.question ?? typedLabels[condition.field];
      if (label) questions.set(condition.field, label);
    }
  }
  const visible = [...questions].filter(([key]) => {
    const rule = scheme.eligibilityCriteria.find((r) => r.fieldKey === key);
    const condition = rule?.appliesWhen;
    if (!condition) return true;
    const value = inputValue(draft, condition.field);
    if (value === "" || value === "unknown") return true;
    if (condition.operator === "is_true") return value === "yes";
    if (condition.operator === "is_false") return value === "no";
    if (condition.operator === "eq") return value === String(condition.value);
    return true;
  });
  return (
    <section className="question-panel" aria-labelledby="scheme-questions">
      <div className="section-heading">
        <div><p className="section-kicker">Eligibility finder</p><h2 id="scheme-questions">Check your answers</h2></div>
        <ChevronDown size={21} aria-hidden="true" />
      </div>
      <p className="muted">Use synthetic answers only. Choose “I don’t know” or leave a number blank if you are unsure.</p>
      <form onSubmit={(event) => { event.preventDefault(); setProfile(draft, true); setSaved(true); }}>
        <div className="question-grid">
          {visible.map(([key, label]) => {
            const value = inputValue(draft, key);
            const change = (v: string) => { setDraft(assignAnswer(draft, key, v)); setSaved(false); };
            const numeric = ["ageYears", "annualHouseholdIncome", "parentAnnualIncome"].includes(key);
            return (
              <label className="question-field" key={key}>
                <span>{label}</span>
                {numeric ? (
                  <div className="number-answer">
                    <input type="number" min="0" max={key === "ageYears" ? 120 : 100000000}
                      step={key === "ageYears" ? 1 : "any"} value={value} placeholder="I don’t know" onChange={(e) => change(e.target.value)} />
                  </div>
                ) : (
                  <select value={value} onChange={(e) => change(e.target.value)}>
                    {key === "state" ? <><option value="Maharashtra">Maharashtra</option><option value="Other">Other state</option></>
                      : key === "categoryGroup" ? CATEGORY_OPTIONS.map((c) => <option key={c}>{c}</option>)
                      : <><option value="yes">Yes</option><option value="no">No</option></>}
                    <option value="unknown">I don’t know</option>
                  </select>
                )}
              </label>
            );
          })}
        </div>
        <button className="action-button" type="submit">Check eligibility</button>
        {saved && <p className="inline-confirm" role="status"><Check size={16} />{syncStatus === "error" ? "Could not reach the evaluator. Try again." : syncStatus === "loading" ? "Checking your answers…" : "Answers checked."}</p>}
      </form>
    </section>
  );
}
