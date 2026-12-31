import { useQuery } from "@tanstack/react-query";
import { useCaseProfile } from "../app/CaseContext";
import { browserRequest } from "../lib/browserApi";
import { usesBrowserApi } from "../lib/api";

interface Replay {
  id: string; at: string; action: string;
  answers: { field: string; before: string | number | boolean | null; after: string | number | boolean | null }[];
  changes: { slug: string; version: string; before: string; after: string;
    criteria: { code: string; label: string; before: string; after: string }[] }[];
}
async function loadReplay(id: string): Promise<Replay[]> {
  const path = `/api/cases/${id}/replay`;
  const response = usesBrowserApi ? await browserRequest(path, "GET") :
    await fetch((import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "") + path);
  if (!response.ok) throw new Error("History unavailable");
  const history: unknown = await response.json();
  if (!Array.isArray(history)) throw new Error("Invalid history response");
  return history as Replay[];
}

export function EligibilityReplay() {
  const { serverCaseId, evaluationBySlug } = useCaseProfile();
  const query = useQuery({
    queryKey: ["eligibility-replay", serverCaseId, evaluationBySlug],
    queryFn: () => loadReplay(serverCaseId!), enabled: Boolean(serverCaseId), retry: false,
  });
  return <details className="detail-section">
    <summary>Eligibility replay</summary>
    <p>Compare saved answers and the rule outcomes recorded when they changed.</p>
    {query.isError && <p role="alert">History could not be loaded.</p>}
    {query.data?.length === 0 && <p>No answer changes have been recorded yet.</p>}
    {query.data?.slice().reverse().map((entry) => <article key={entry.id}>
      <h3>{new Date(entry.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</h3>
      <ul>{entry.answers.map((a) => <li key={a.field}>{a.field} · {String(a.before ?? "Unknown")} → {String(a.after ?? "Unknown")}</li>)}</ul>
      {entry.changes.map((change) => <details key={change.slug}>
        <summary>{change.slug} · {change.before.replaceAll("_", " ")} → {change.after.replaceAll("_", " ")}</summary>
        <p>Rule version {change.version}</p>
        <ul>{change.criteria.map((rule) => <li key={rule.code}>{rule.label} · {rule.before} → {rule.after}</li>)}</ul>
      </details>)}
    </article>)}
  </details>;
}
