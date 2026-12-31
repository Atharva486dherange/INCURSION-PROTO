import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCaseProfile } from "../app/CaseContext";
import { browserRequest } from "../lib/browserApi";
import { usesBrowserApi } from "../lib/api";
import { assignAnswer } from "./SchemeQuestions";
import { CATEGORY_OPTIONS } from "../services/catalogueService";

interface Question { field: string; prompt: string; schemes: string[]; rules: string[] }
async function getQuestions(id: string, schemes: string[]): Promise<Question[]> {
  const path = `/api/cases/${id}/preparation`;
  const body = { schemes };
  const response = usesBrowserApi ? await browserRequest(path, "POST", body) :
    await fetch((import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "") + path,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!response.ok) throw new Error("Questions unavailable");
  return (await response.json() as { questions: Question[] }).questions;
}

export function SmartClarification() {
  const { serverCaseId, evaluationBySlug, profile, setProfile } = useCaseProfile();
  const [answer, setAnswer] = useState("");
  const schemes = Object.values(evaluationBySlug)
    .filter((r) => r.candidate_status === "POTENTIAL_MATCH" || r.candidate_status === "MORE_INFORMATION_REQUIRED")
    .map((r) => r.scheme_slug);
  const query = useQuery({ queryKey: ["clarification", serverCaseId, schemes, profile],
    queryFn: () => getQuestions(serverCaseId!, schemes), enabled: Boolean(serverCaseId && schemes.length), retry: false });
  const next = query.data?.[0];
  function save(value: string) {
    if (!next) return;
    const updated = assignAnswer(profile, next.field, value);
    updated.unsureFields = value === "unknown"
      ? [...new Set([...(profile.unsureFields ?? []), next.field])]
      : (profile.unsureFields ?? []).filter((key) => key !== next.field);
    setProfile(updated, true);
    setAnswer("");
  }
  const numeric = next && ["ageYears", "annualHouseholdIncome", "parentAnnualIncome"].includes(next.field);
  return <section className="detail-section">
    <h2>Next questions</h2>
    {!serverCaseId && <p>Save a synthetic profile to see relevant questions.</p>}
    {query.isError && <p role="alert">Questions could not be loaded. <button onClick={() => query.refetch()}>Retry</button></p>}
    {next && <form onSubmit={(e) => { e.preventDefault(); if (answer) save(answer); }}>
      <label className="question-field">{next.prompt}
        {numeric ? <input type="number" min="0" max={next.field === "ageYears" ? 120 : 100000000}
          step={next.field === "ageYears" ? 1 : "any"} value={answer} onChange={(e) => setAnswer(e.target.value)} /> :
          <select value={answer} onChange={(e) => setAnswer(e.target.value)}>
            <option value="">Choose an answer</option>
            {next.field === "state" ? <><option value="Maharashtra">Maharashtra</option><option value="Other">Other state</option></> :
              next.field === "categoryGroup" ? CATEGORY_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>) :
              <><option value="yes">Yes</option><option value="no">No</option></>}
          </select>}
      </label>
      <p>{next.rules.length} unresolved checks use this answer.</p>
      <button className="action-button" disabled={!answer}>Save answer</button>{" "}
      <button type="button" className="text-link" onClick={() => save("unknown")}>I don’t know</button>
    </form>}
    {serverCaseId && query.isSuccess && !next && <p>No further questions for the selected screening results.</p>}
    {!!profile.unsureFields?.length && <button className="text-link" onClick={() => setProfile({ ...profile, unsureFields: [] }, true)}>
      Revisit uncertain answers
    </button>}
  </section>;
}
