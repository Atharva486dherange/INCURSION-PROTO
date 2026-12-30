import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { downloadJourneyReport } from "../lib/api";
import { catalogueService, documentPlan, SCHEMES } from "../services/catalogueService";

export function ApplicationReadinessPage() {
  const [params, setParams] = useSearchParams();
  const {profile, documentStates, evaluationBySlug, serverCaseId, syncStatus, retrySync} = useCaseProfile();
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
      <p>{result?.reason ?? "Complete the scheme questions to check your answers."}</p>
      <p><strong>{ready} of {plan.length} preparation items ready</strong></p>
      <progress value={ready} max={plan.length || 1}/>
      <h3>Next step</h3>
      <p>Review the listed conditions and confirm current requirements with the official authority.</p>
      <div className="detail-actions">
        <Link className="action-button" to={"/documents?scheme=" + scheme.slug}>Open checklist <ArrowRight size={17}/></Link>
        <Link className="text-link" to={"/schemes/" + scheme.slug}>Review eligibility</Link>
        <a className="text-link" href={scheme.officialUrl} target="_blank" rel="noreferrer">Official service</a>
        {serverCaseId && <button className="text-link" onClick={() => void download()}><Download size={17}/> Download PDF</button>}
      </div>
      {(error || syncStatus === "error") && <p role="alert">The report or evaluation could not be loaded. <button onClick={retrySync}>Retry evaluation</button></p>}
    </section>
  </div>;
}
