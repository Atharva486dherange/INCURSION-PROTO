import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { downloadJourneyReport } from "../lib/api";
import { readinessLabels } from "../components/ui/EligibilityStatus";
import { catalogueService, documentPlan, SCHEMES } from "../services/catalogueService";

export function ApplicationReadinessPage() {
  const [params, setParams] = useSearchParams();
  const {profile, documentStates, evaluationBySlug, serverCaseId, syncStatus, retrySync, hasUnresolvedConflict} = useCaseProfile();
  const [error,setError] = useState(false);
  const scheme = catalogueService.getSchemeBySlug(params.get("scheme") ?? SCHEMES[0].slug) ?? SCHEMES[0];
  const result = evaluationBySlug[scheme.slug];
  const plan = documentPlan(scheme,profile,result);
  const ready = plan.filter((d) => documentStates[d.id] === "AVAILABLE").length;
  async function download() {
    if (!serverCaseId) return;
    try { await downloadJourneyReport(serverCaseId,scheme.slug); setError(false); } catch { setError(true); }
  }
  return <div className="readiness-page">
    <header className="detail-mast"><div><p className="section-kicker">Application preparation</p><h1>Your application readiness</h1></div></header>
    <section className="detail-section">
      <label className="question-field">Selected scheme<select value={scheme.slug} onChange={(e) => setParams({scheme:e.target.value})}>
        {SCHEMES.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label>
      <h2>{scheme.name}</h2>
      {result && <strong>{readinessLabels[result.aggregate_status]}</strong>}
      {syncStatus === "loading" ? <p role="status">Checking the saved answers…</p> :
        <p>{result?.reason ?? "Complete the scheme questions to check your answers."}</p>}
      {hasUnresolvedConflict && <Link className="text-link" to={"/conflicts?scheme=" + scheme.slug}>Review conflicting answers</Link>}
      <p><strong>{ready} of {plan.length} preparation items ready</strong></p>
      <progress value={ready} max={plan.length || 1} aria-label="Document preparation progress"/>
      <h3 id="readiness-next" tabIndex={-1}>Next step</h3>
      <p>Rule version {scheme.versionLabel} · Source {scheme.verificationStatus.replaceAll("_", " ").toLowerCase()}</p>
      <p>NagrikSetu provides independent guidance. Confirm requirements and apply through the issuing authority.</p>
      <div className="detail-actions">
        <Link className="action-button" to={"/documents?scheme=" + scheme.slug}>Open checklist <ArrowRight size={17}/></Link>
        <Link className="text-link" to={"/schemes/" + scheme.slug}>Review eligibility</Link>
        <a className="text-link" href={scheme.officialUrl} target="_blank" rel="noreferrer">Official service</a>
        {serverCaseId && <button className="text-link" onClick={() => void download()}><Download size={17}/> Download PDF</button>}
      </div>
      {syncStatus === "error" && <p role="alert">The evaluation could not be loaded. <button className="text-link" onClick={retrySync}>Retry evaluation</button></p>}
      {error && serverCaseId && <p role="alert">The PDF could not be downloaded. <button className="text-link" onClick={() => void download()}>Retry download</button></p>}
    </section>
  </div>;
}
