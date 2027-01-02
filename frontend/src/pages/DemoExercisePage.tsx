import { JudgeScenarios } from "../components/JudgeScenarios";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Check, Circle, Printer } from "lucide-react";

import { AlertBanner } from "../components/ui/AlertBanner";
import { RuleStatusBadge } from "../components/ui/EligibilityStatus";
import { fetchDemoExercise } from "../lib/api";

const OUTCOMES = {
  READY_FOR_OFFICIAL_HANDOVER: "Sample checklist complete",
  MORE_INFORMATION_REQUIRED: "More information needed",
  MANUAL_REVIEW_REQUIRED: "Review the conflicting record",
  NOT_A_MATCH_BASED_ON_KNOWN_FACTS: "Sample condition does not match",
};

export function DemoExercisePage() {
  const [selectedId, setSelectedId] = useState("complete");
  const [visibleResult, setVisibleResult] = useState(false);
  const exercise = useQuery({ queryKey: ["demo-exercise"], queryFn: fetchDemoExercise, retry: false });
  const data = exercise.data;
  const selected = data?.scenarios.find((scenario) => scenario.id === selectedId);

  return (
    <div className="demo-exercise max-w-4xl mx-auto space-y-5">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-[#15803D]">GW-2 demonstration</p>
        <h1 id="page-title" className="text-[#0F294A]">From a profile to a document checklist</h1>
        <p className="muted">Start with a fictional applicant, check the screening result and prepare for an official application.</p>
      </header>

      <JudgeScenarios />

      <section className="detail-section space-y-3" aria-labelledby="validation-heading">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 id="validation-heading">Results against known answers</h2>
          <button className="text-link" onClick={() => void exercise.refetch()} disabled={exercise.isFetching}>
            {exercise.isFetching ? "Running validation…" : "Run validation again"}
          </button>
        </div>
        <p className="muted">These checks compare synthetic profiles with expected results for the <Link className="text-link" to="/sources">dated scheme catalogue</Link>. They measure how the prototype handles these examples. Official rules still need independent review.</p>
        {exercise.isPending && <p role="status">Loading the sample cases…</p>}
        {exercise.isError && <p role="alert">The demo service is unavailable. Try running validation again.</p>}
        {data && !exercise.isError && <dl className="grid gap-4 sm:grid-cols-3" aria-live="polite" aria-busy={exercise.isFetching}>
          <div><dt className="font-semibold">Eligibility accuracy</dt><dd>{data.eligibility_accuracy.passed} of {data.eligibility_accuracy.total} matched</dd></div>
          <div><dt className="font-semibold">Checklist completeness</dt><dd>{data.checklist_completeness.passed} of {data.checklist_completeness.total} expected items listed. {data.checklist_completeness.order_passed ? "Order matched." : "Order differed."}</dd></div>
          <div><dt className="font-semibold">Missing or conflicting answers</dt><dd>{data.uncertainty_handling.passed} of {data.uncertainty_handling.total} handled as expected</dd></div>
        </dl>}
      </section>

      {selected && data && !exercise.isError && (
        <>
          <AlertBanner variant="info" title="Separate fictional exercise">
            Try a single residence rule with sample documents. This exercise is separate from the catalogue results above. Only the issuing authority can decide actual eligibility.
          </AlertBanner>
          <section className="rounded border border-slate-200 bg-white p-5 space-y-4" aria-labelledby="sample-heading">
            <h2 id="sample-heading" className="text-[#0F294A]">Sample community support scheme</h2>
            <label htmlFor="sample-case" className="block">Choose a synthetic case</label>
            <select
              id="sample-case" value={selectedId} className="ns-select w-full sm:max-w-sm px-3"
              onChange={(event) => { setSelectedId(event.target.value); setVisibleResult(false); }}
            >
              {data.scenarios.map((scenario) => <option key={scenario.id} value={scenario.id}>{scenario.label}</option>)}
            </select>
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <dt className="font-semibold">Does the sample applicant live in the district?</dt>
                <dd>{selected.facts.resident === null ? "Unknown" : selected.facts.resident ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt className="font-semibold">Is the sample residence certificate available?</dt>
                <dd>{selected.facts.residence_certificate === "AVAILABLE" ? "Yes" : "Unconfirmed"}</dd>
              </div>
            </dl>
            <button type="button" onClick={() => setVisibleResult(true)} className="min-h-11 px-4 rounded bg-[#15803D] text-white">
              Check sample answers
            </button>
          </section>

          {visibleResult && (
            <section aria-live="polite" className="sample-checklist rounded border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[#0F294A]">{OUTCOMES[selected.outcome]}</h2>
                <RuleStatusBadge status={selected.status} />
              </div>
              <p className="text-sm text-slate-700">{selected.next}</p>
              <h3 className="text-[#0F294A]">Sample document checklist</h3>
              <ol className="divide-y divide-slate-200 border border-slate-200 rounded list-none p-0">
                {selected.documents.map((doc) => (
                  <li key={doc.name} className="flex flex-wrap gap-2 items-center px-3 py-2.5 text-sm">
                    {doc.available ? <Check className="size-4 text-[#15803D]" aria-hidden /> : <Circle className="size-4 text-slate-500" aria-hidden />}
                    <span className="flex-1">{doc.name}</span>
                    <span>{doc.available ? "Available" : "Check needed"}</span>
                  </li>
                ))}
              </ol>
              <button type="button" onClick={() => window.print()} className="no-print inline-flex items-center gap-2 underline">
                <Printer className="size-4" aria-hidden /> Print sample checklist
              </button>
              <p className="hidden print:block text-sm">NagrikSetu · Synthetic example · Independent guidance only</p>
            </section>
          )}

        </>
      )}
      <Link to="/" className="text-action font-semibold underline">Back to NagrikSetu</Link>
    </div>
  );
}
