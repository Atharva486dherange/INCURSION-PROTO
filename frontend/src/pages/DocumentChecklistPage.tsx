import { BenefitUnlockMap } from "../components/BenefitUnlockMap";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import type { EvidenceState } from "../lib/types";
import { catalogueService, documentPlan, SCHEMES } from "../services/catalogueService";

export function DocumentChecklistPage() {
  const [params, setParams] = useSearchParams();
  const { profile, documentStates, setDocumentState, evaluationBySlug, syncStatus, retrySync } = useCaseProfile();
  const [pendingOnly, setPendingOnly] = useState(false);
  const scheme = catalogueService.getSchemeBySlug(params.get("scheme") ?? SCHEMES[0].slug) ?? SCHEMES[0];
  const plan = documentPlan(scheme, profile, evaluationBySlug[scheme.slug]);
  const ready = plan.filter((doc) => documentStates[doc.id] === "AVAILABLE").length;
  const items = pendingOnly ? plan.filter((doc) => documentStates[doc.id] !== "AVAILABLE") : plan;
  return (
    <div className="checklist-page">
      <Breadcrumbs items={[{label:"Home",to:"/"},{label:"Document checklist",to:"/documents"}]} />
      <header className="detail-mast">
        <span className="document-icon"><FileText size={27} aria-hidden="true"/></span>
        <div><p className="section-kicker">Application preparation</p><h1>Your document checklist</h1>
          <p>Keep track of the records you need for your chosen scheme.</p></div>
      </header>
      <section className="detail-section checklist-card">
        <label className="question-field">Selected scheme
          <select value={scheme.slug} onChange={(e) => { setParams({scheme:e.target.value}); setPendingOnly(false); }}>
            {SCHEMES.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </label>
        <div className="check-progress">
          <strong>{ready} of {plan.length} items ready</strong>
          <progress value={ready} max={plan.length || 1} aria-label="Document preparation progress"/>
          <label><input type="checkbox" checked={pendingOnly} onChange={(e) => setPendingOnly(e.target.checked)}/> Show remaining only</label>
        </div>
        <p className="checklist-note">Use sample records in this demo. Confirm the current document requirements with the issuing authority.</p>
        {syncStatus === "loading" && <p role="status">Updating the checklist…</p>}
        {syncStatus === "error" && <p role="alert">Showing a catalogue preview. Your changes could not be confirmed. <button className="text-link" onClick={retrySync}>Retry</button></p>}
        <h2 id="checklist-items" className="checklist-list-title" tabIndex={-1}>Documents to prepare</h2>
        {items.length > 0 && <ul className="document-list" aria-labelledby="checklist-items">
          {items.map((doc) => {
            const status = documentStates[doc.id] ?? "NOT_REQUESTED";
            return <li key={doc.id} className="document-row" data-status={status}>
              <span className="document-row-icon"><FileText size={19} aria-hidden="true"/></span>
              <div className="document-copy">
                <div className="document-name">
                  <h3>{doc.name}</h3>
                  {doc.conditional && <span className="document-conditional">If applicable</span>}
                </div>
                <p className="document-issuer"><span>Issuing authority</span> {doc.issuingAuthority}</p>
                <p className="document-purpose">{doc.whyNeeded}</p>
              </div>
              <label className="document-state">
                <span aria-hidden="true">Preparation status</span>
                <span className="sr-only">Preparation status for {doc.name}</span>
                <select value={status} onChange={(e) => setDocumentState(doc.id, e.target.value as EvidenceState, doc.name)}>
                  <option value="NOT_REQUESTED">Not checked</option><option value="AVAILABLE">Ready</option>
                  <option value="IN_PROGRESS">In progress</option><option value="NOT_AVAILABLE">Pending</option>
                  <option value="NEED_HELP">Need help</option>
                </select>
              </label>
            </li>;
          })}
        </ul>}
        {items.length === 0 && <p role="status" className="checklist-empty">
          {plan.length === 0 ? "No preparation items are listed for your answers." : "All listed items are marked ready."}
        </p>}
        <details className="checklist-help"><summary>Where to get your documents</summary>
          <h2>Recommended preparation order</h2>
          <ol>{plan.map((doc) => <li key={doc.id}><strong>{doc.name}</strong> · {doc.issuingAuthority}. {doc.whyNeeded}</li>)}</ol>
          <a href={scheme.sourceReferences[0].officialUrl} target="_blank" rel="noreferrer">Read the official source</a>
        </details>
        <div className="detail-actions">
          <Link className="text-link" to={"/schemes/" + scheme.slug}>View scheme and eligibility questions</Link>
          <Link className="action-button" to={"/readiness?scheme=" + scheme.slug}>Check readiness <ArrowRight size={18}/></Link>
        </div>
      </section>
      <BenefitUnlockMap key={scheme.slug} initial={scheme.slug} />
    </div>
  );
}
