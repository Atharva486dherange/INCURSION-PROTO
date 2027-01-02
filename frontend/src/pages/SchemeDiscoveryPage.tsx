import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useCaseProfile } from "../app/CaseContext";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { topicTitle } from "../components/TopicArt";
import { catalogueService, TOPICS } from "../services/catalogueService";
import type { CandidateMatchStatus, Jurisdiction } from "../lib/types";

export function SchemeDiscoveryPage() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { language, hasSubmittedProfile, evaluationBySlug, syncStatus, retrySync } = useCaseProfile();
  const q = params.get("q") ?? "";
  const levels = params.getAll("jurisdiction");
  const categories = params.getAll("category");
  const department = params.get("department");
  const status = params.get("status");
  const sort = params.get("sort") === "name";
  const schemes = catalogueService.listSchemes({q, jurisdiction:"ALL", category:"ALL", status:"ALL"}, evaluationBySlug)
    .filter((s) => (!levels.length || levels.includes(s.jurisdiction)) &&
      (!categories.length || categories.includes(s.category)) && (!department || s.department === department) &&
      (!status || s.candidateStatus === status));
  if (sort) schemes.sort((a,b) => a.name.localeCompare(b.name));
  else if (hasSubmittedProfile) {
    const rank: Record<CandidateMatchStatus,number> = {POTENTIAL_MATCH:0,MORE_INFORMATION_REQUIRED:1,MANUAL_REVIEW:2,NOT_A_MATCH_BASED_ON_KNOWN_FACTS:3};
    schemes.sort((a,b) => rank[a.candidateStatus] - rank[b.candidateStatus]);
  }
  function update(key: string, value: string, multiple = false) {
    const next = new URLSearchParams(params);
    if (multiple) {
      if (next.getAll(key).includes(value)) next.delete(key,value); else next.append(key,value);
    } else if (value) next.set(key,value); else next.delete(key);
    setParams(next,{replace:true});
  }
  return (
    <div className="directory">
      <Breadcrumbs items={[{label:"Home",to:"/"},{label:"Explore schemes",to:"/schemes"}]}/>
      <header className="directory-mast">
        <h1>Explore schemes</h1><p>Browse Maharashtra and Central programmes and check their requirements.</p>
        <Link className="text-link" to="/sources">About the catalogue and sources <ArrowRight size={16}/></Link></header>
      <div className="directory-search">
        <Search size={21} aria-hidden="true"/>
        <input id="scheme-search" type="search" value={q} placeholder="Search schemes..." aria-label="Search schemes" onChange={(e) => update("q",e.target.value)}/>
      </div>
      <button id="scheme-filter-toggle" type="button" className="filter-toggle" aria-controls="scheme-directory-filters" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={18}/> Filters</button>
      <div className="directory-layout">
        <aside id="scheme-directory-filters" className={"directory-filters " + (filtersOpen ? "is-open" : "")}>
          <div className="section-heading"><h2>Filters</h2><button className="text-link" onClick={() => setParams({})}>Clear all</button></div>
          <fieldset><legend>Government level</legend>
            {(["Maharashtra","Central"] as Jurisdiction[]).map((v) => <label key={v}><input id={v === "Maharashtra" ? "scheme-filter-first" : undefined} type="checkbox" checked={levels.includes(v)} onChange={() => update("jurisdiction",v,true)}/>{v}</label>)}
          </fieldset>
          <fieldset><legend>Category</legend>
            {TOPICS.map((v) => <label key={v}><input type="checkbox" checked={categories.includes(v)} onChange={() => update("category",v,true)}/>{topicTitle(v,language)}</label>)}
          </fieldset>
          {hasSubmittedProfile && <fieldset><legend>Screening result</legend>
            {[["","All results"],["POTENTIAL_MATCH","May suit you"],["MORE_INFORMATION_REQUIRED","More information"],["MANUAL_REVIEW","Confirm a condition"],["NOT_A_MATCH_BASED_ON_KNOWN_FACTS","Condition not met"]].map(([v,label]) =>
              <label key={v}><input type="radio" name="status" checked={(status ?? "") === v} onChange={() => update("status",v)}/>{label}</label>)}
          </fieldset>}
        </aside>
        <section aria-label="Scheme results">
          <div className="results-heading"><strong aria-live="polite">{schemes.length} of {catalogueService.getTotalSchemeCount()} schemes</strong>
            <label>Sort <select value={sort ? "name" : "default"} onChange={(e) => update("sort",e.target.value === "name" ? "name" : "")}>
              <option value="default">{hasSubmittedProfile ? "Best fit" : "Default"}</option><option value="name">Name A–Z</option>
            </select></label>
          </div>
          {department && <p>Department · {department} <button className="text-link" onClick={() => update("department","")}>Remove</button></p>}
          {syncStatus === "loading" && <p role="status">Checking your answers…</p>}
          {syncStatus === "error" && <p role="alert">Results are unavailable. <button onClick={retrySync}>Try again</button></p>}
          {!schemes.length && <div className="detail-section"><h2>No matching schemes found</h2><p>Try another search or clear your filters.</p><button className="action-button" onClick={() => setParams({})}>Clear filters</button></div>}
          {(hasSubmittedProfile && syncStatus === "ready"
            ? [
                { label: "Possible matches", items: schemes.filter((s) => s.candidateStatus === "POTENTIAL_MATCH") },
                { label: "More details or review needed", items: schemes.filter((s) => ["MORE_INFORMATION_REQUIRED", "MANUAL_REVIEW"].includes(s.candidateStatus)) },
                { label: "Known condition does not match", items: schemes.filter((s) => s.candidateStatus === "NOT_A_MATCH_BASED_ON_KNOWN_FACTS") },
              ]
            : [{ label: "", items: schemes }]
          ).filter((group) => group.items.length > 0).map((group) => <div key={group.label}>
          {group.label && <h2 className="section-kicker">{group.label}</h2>}
          <div className="result-list">{group.items.map((s) => (
            <article key={s.slug} className="scheme-result">
              <div><p className="section-kicker">{s.jurisdiction} · {topicTitle(s.category,language)}</p>
                <h2><Link to={"/schemes/" + s.slug}>{s.name}</Link></h2>
                <small>{s.department}</small><p>{s.shortDescription}</p>
                <span className="source-state">Source · {s.verificationStatus.replaceAll("_", " ").toLowerCase()}</span>
                {hasSubmittedProfile && evaluationBySlug[s.slug] && <small>{s.statusReason}</small>}
              </div>
              <Link className="result-open" to={"/schemes/" + s.slug}>View details <ArrowRight size={17}/></Link>
            </article>
          ))}</div></div>)}
        </section>
      </div>
    </div>
  );
}
