import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { SCHEMES } from "../services/catalogueService";

export function CatalogueSourcesPage() {
  const sources = new Set(SCHEMES.flatMap((s) => s.sourceReferences.map((r) => r.officialUrl)));
  const reviewed = SCHEMES.filter((s) => s.verificationStatus === "VERIFIED").length;
  const documents = SCHEMES.flatMap((s) => s.requiredDocuments);
  const mappedDocuments = documents.filter((d) => "sourceRef" in d).length;
  return <div className="sources-page">
    <Breadcrumbs items={[{label:"Home",to:"/"},{label:"Catalogue sources",to:"/sources"}]}/>
    <header className="directory-mast">
      <p className="section-kicker">Catalogue notes</p>
      <h1>Where the scheme information comes from</h1>
      <p>NagrikSetu uses a project-curated catalogue linked to public authority pages. It is not a government data feed.</p>
    </header>
    <div className="source-overview">
      <BookOpen size={24} aria-hidden="true"/>
      <div><strong>{SCHEMES.length} schemes · {sources.size} distinct source pages</strong>
        <p>{reviewed} marked verified in this catalogue. Other records require independent review before a definitive decision.</p></div>
    </div>
    <section className="detail-section">
      <h2>How to read these records</h2>
      <p>The project structures published conditions into rules for preliminary screening. The catalogue was compiled with AI assistance and requires human review. Source links and snapshot dates are listed below. Check the issuing authority for current rules, application windows and documents.</p>
      <p>Document lists are preparation aids. Requirements may differ by application route and year. {mappedDocuments} of {documents.length} document entries have an individual source reference. Scheme-level links are provided above and below for further review.</p>
    </section>
    <section className="detail-section">
      <h2>Sources by scheme</h2>
      <div className="source-records">{SCHEMES.map((scheme) => <article key={scheme.slug}>
        <div><p className="section-kicker">{scheme.jurisdiction} · {scheme.verificationStatus.replaceAll("_"," ").toLowerCase()}</p>
          <h3>{scheme.name}</h3></div>
        <ul>{scheme.sourceReferences.map((source) => <li key={source.sourceId}>
          <a href={source.officialUrl} target="_blank" rel="noreferrer">{source.title} <ExternalLink size={14}/></a>
          <small>{source.issuingAuthority} · Snapshot {source.snapshotDate}</small>
        </li>)}</ul>
        <Link className="text-link" to={"/schemes/" + scheme.slug}>View scheme <ArrowRight size={16}/></Link>
      </article>)}</div>
    </section>
  </div>;
}
