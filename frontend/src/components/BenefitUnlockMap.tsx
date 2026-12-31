import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useCaseProfile } from "../app/CaseContext";
import { browserRequest } from "../lib/browserApi";
import { usesBrowserApi } from "../lib/api";
import { SCHEMES } from "../services/catalogueService";
import type { EvidenceState } from "../lib/types";

interface Task {
  id: string; name: string; issuer: string; guidance: string; status: EvidenceState;
  required_by: string[]; conditional_for: string[]; prerequisites: string[]; unresolved_requirements: number;
}
interface Plan {
  tasks: Task[];
  questions: { field: string; prompt: string; schemes: string[]; rules: string[] }[];
}

async function planFor(caseId: string, schemes: string[]): Promise<Plan> {
  const path = `/api/cases/${caseId}/preparation`;
  const body = { schemes };
  const response = usesBrowserApi ? await browserRequest(path, "POST", body) : await fetch(
    (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "") + path,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
  );
  if (!response.ok) throw new Error("Preparation unavailable");
  const plan = await response.json() as Plan;
  if (!Array.isArray(plan.tasks) || !Array.isArray(plan.questions)) throw new Error("Invalid preparation response");
  return plan;
}

export function BenefitUnlockMap({ initial }: { initial: string }) {
  const { serverCaseId, documentStates, setDocumentState, profile } = useCaseProfile();
  const [selected, setSelected] = useState<string[]>([initial]);
  const [add, setAdd] = useState("");
  const query = useQuery({
    queryKey: ["preparation", serverCaseId, selected, documentStates, profile],
    queryFn: () => planFor(serverCaseId!, selected),
    enabled: Boolean(serverCaseId && selected.length),
    retry: false,
  });
  const [downloadError, setDownloadError] = useState(false);
  async function downloadPassport() {
    if (!serverCaseId) return;
    setDownloadError(false);
    const path = `/api/cases/${serverCaseId}/passport`;
    const body = { schemes: selected };
    try {
      const response = usesBrowserApi ? await browserRequest(path, "POST", body) : await fetch(
        (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "") + path,
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
      );
      if (!response.ok || !response.headers.get("Content-Type")?.startsWith("application/pdf")) throw new Error("PDF unavailable");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "nagriksetu-passport.pdf";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setDownloadError(true); }
  }
  const name = (slug: string) => SCHEMES.find((s) => s.slug === slug)?.name ?? slug;
  return <section className="detail-section benefit-map">
    <h2>Benefit Unlock Map</h2>
    <p>Combine document preparation across schemes. Shared items appear once.</p>
    {!serverCaseId ? <p><Link to="/profile">Complete a synthetic profile</Link> to calculate your preparation map.</p> : <>
      <label className="question-field">Add a scheme
        <select value={add} onChange={(e) => setAdd(e.target.value)}>
          <option value="">Choose a scheme</option>
          {SCHEMES.filter((s) => !selected.includes(s.slug)).map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
        </select>
      </label>
      <button className="action-button" disabled={!add} onClick={() => { setSelected([...selected, add]); setAdd(""); }}>Add to map</button>
      <ul>{selected.map((slug) => <li key={slug}>{name(slug)}{" "}
        {selected.length > 1 && <button className="text-link" onClick={() => setSelected(selected.filter((s) => s !== slug))}>Remove</button>}
      </li>)}</ul>
      {query.isLoading && <p role="status">Calculating shared documents…</p>}
      {query.isError && <p role="alert">The map could not be loaded. <button onClick={() => query.refetch()}>Retry</button></p>}
      {query.data && <>
        <button className="action-button" onClick={downloadPassport}>Download Citizen Readiness Passport</button>
        {downloadError && <p role="alert">The passport could not be downloaded. Try again.</p>}
        <h3>Preparation priorities</h3>
        <ol className="document-list">{query.data.tasks.map((task) => <li key={task.id}>
          <div><strong>{task.name}</strong><p>{task.guidance}</p>
            <small>Required by {task.required_by.map(name).join(", ") || "none confirmed"}</small>
            {task.conditional_for.length > 0 && <small> · Conditional for {task.conditional_for.map(name).join(", ")}</small>}
            {task.prerequisites.length > 0 && <small> · Prepare first: {task.prerequisites.join(", ")}</small>}
            <p>{task.unresolved_requirements} outstanding links</p>
          </div>
          <label>Preparation status for {task.name}
            <select value={documentStates[task.id] ?? "NOT_REQUESTED"} onChange={(e) => setDocumentState(task.id, e.target.value as EvidenceState, task.name)}>
              <option value="NOT_REQUESTED">Not checked</option><option value="AVAILABLE">Ready</option>
              <option value="IN_PROGRESS">In progress</option><option value="NOT_AVAILABLE">Pending</option>
              <option value="NEED_HELP">Need help</option>
            </select>
          </label>
        </li>)}</ol>
        <h3>Next questions</h3>
        {query.data.questions.length ? <ol>{query.data.questions.slice(0, 5).map((q) => <li key={q.field}>
          {q.prompt} · {q.rules.length} checks
          <ul>{q.schemes.map((slug) => <li key={slug}><Link to={"/schemes/" + slug}>{name(slug)}</Link></li>)}</ul>
        </li>)}</ol> : <p>No unanswered conditions in the selected schemes.</p>}
      </>}
    </>}
  </section>;
}
