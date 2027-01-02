import { SetuAI } from "../components/SetuAI";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, ExternalLink, FileCheck2 } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { readinessLabels } from "../components/ui/EligibilityStatus";
import { SchemeQuestions } from "../components/SchemeQuestions";
import { TopicArt, topicTitle } from "../components/TopicArt";
import { catalogueService } from "../services/catalogueService";

export function SchemeDetailsPage() {
  const { slug = "" } = useParams();
  const { evaluationBySlug, hasSubmittedProfile, syncStatus, retrySync, language } = useCaseProfile();
  const scheme = catalogueService.getSchemeBySlug(slug, evaluationBySlug);
  if (!scheme) return <section><h1>Scheme not found</h1><Link to="/schemes">Browse schemes</Link></section>;
  const result = evaluationBySlug[scheme.slug];
  return (
    <div className="scheme-detail">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Schemes", to: "/schemes" }, { label: scheme.name, to: "/schemes/" + scheme.slug }]} />
      <header className="detail-mast">
        <TopicArt category={scheme.category} />
        <div>
          <p className="section-kicker">{scheme.jurisdiction} · {topicTitle(scheme.category, language)}</p>
          <h1>{scheme.name}</h1>
          <p>{scheme.department}</p>
          <p className="review-label">Rule version {scheme.versionLabel} · Source {scheme.verificationStatus.replaceAll("_", " ").toLowerCase()}</p>
        </div>
      </header>
      <div className="detail-layout">
        <div className="detail-main">
          <section className="detail-section">
            <h2>About this scheme</h2>
            <p>{scheme.shortDescription}</p>
            <h3>Benefits</h3>
            <ul>{scheme.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
          </section>
          {hasSubmittedProfile && result && (
            <section className="result-summary" role="status">
              <p className="section-kicker">Your screening result</p>
              <h2>{result.candidate_status === "POTENTIAL_MATCH" ? "May suit you" :
                result.candidate_status === "NOT_A_MATCH_BASED_ON_KNOWN_FACTS" ? "A listed condition does not match" :
                result.candidate_status === "MANUAL_REVIEW" ? "Confirm a condition" : "More information needed"}</h2>
              <p>{result.reason}</p>
              <p><strong>{readinessLabels[result.aggregate_status]}</strong> · The issuing authority makes the final decision.</p>
            </section>
          )}
          <SchemeQuestions key={scheme.slug + ":" + (hasSubmittedProfile ? "saved" : "new")} scheme={scheme} />
          {syncStatus === "loading" && <p role="status">Checking the saved answers…</p>}
          {syncStatus === "error" && <p role="alert">The evaluator is unavailable. <button className="text-link" onClick={retrySync}>Retry evaluation</button></p>}
          <SetuAI key={scheme.slug} scheme={scheme.slug} />
          <section className="detail-section">
            <h2 id="scheme-eligibility" tabIndex={-1}>Eligibility conditions</h2>
            <ul className="condition-list">
              {scheme.eligibilityCriteria.map((r) => (
                <li key={r.code}>
                  <div className="condition-heading">
                    <span>{r.expectedCondition}</span>
                    {r.previewStatus && <small className={"condition-status status-" + r.previewStatus.toLowerCase()}>{r.previewStatus.replaceAll("_", " ").toLowerCase()}</small>}
                  </div>
                  {r.previewReason && <details className="condition-detail">
                    <summary>Why this result?</summary>
                    <p>{r.previewReason}</p>
                    <p>Answer used · {r.suppliedFactDisplay}</p>
                  </details>}
                  {r.sourceUrl && <a href={r.sourceUrl} target="_blank" rel="noreferrer">Source <ExternalLink size={13} /></a>}
                </li>
              ))}
            </ul>
          </section>
          <section className="detail-section">
            <h2 id="scheme-application" tabIndex={-1}>How to apply</h2>
            <ol>{scheme.applicationProcedure.map((step) => <li key={step}>{step}</li>)}</ol>
            {scheme.explanatoryNotes.map((note) => <p key={note} className="source-note">{note}</p>)}
          </section>
          <section className="detail-section">
            <h2>Official sources</h2>
            <ul className="source-list">{scheme.sourceReferences.map((source) => (
              <li key={source.sourceId}><a href={source.officialUrl} target="_blank" rel="noreferrer">{source.title} <ExternalLink size={14}/></a>
                <small>{source.issuingAuthority} · Snapshot {source.snapshotDate} · {source.verificationStatus.replaceAll("_", " ").toLowerCase()}</small></li>
            ))}</ul>
          </section>
        </div>
        <aside className="detail-aside">
          <FileCheck2 size={27} />
          <h2>Prepare your documents</h2>
          <p>See the records to keep ready and mark your progress.</p>
          <Link className="action-button" to={"/documents?scheme=" + scheme.slug}>Open checklist <ArrowRight size={18}/></Link>
          <a className="text-link" href={scheme.officialUrl} target="_blank" rel="noreferrer">Visit official service <ExternalLink size={16}/></a>
          <small>Independent guidance. Confirm current rules and application windows with the authority.</small>
        </aside>
      </div>
    </div>
  );
}
