import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useCaseProfile } from "../app/CaseContext";
import { SCHEMES } from "../services/catalogueService";
import { TopicArt } from "./TopicArt";

export function PersonalisedSchemes() {
  const { hasSubmittedProfile, syncStatus, evaluationBySlug } = useCaseProfile();
  if (!hasSubmittedProfile || syncStatus !== "ready") return null;
  const matches = SCHEMES.filter((s) => evaluationBySlug[s.slug]?.candidate_status === "POTENTIAL_MATCH");
  return <section className="personalised-schemes" aria-labelledby="personalised-title">
    <div className="section-heading"><div><p className="section-kicker">Based on your answers</p>
      <h2 id="personalised-title">Schemes to look at</h2></div>
      <Link className="text-link" to="/schemes">All results <ArrowRight size={17}/></Link>
    </div>
    <p>These are potential matches for preliminary screening. Confirm current conditions with the issuing authority.</p>
    {matches.length ? <div className="personalised-grid">{matches.slice(0,3).map((s) =>
      <Link key={s.slug} to={"/schemes/" + s.slug}>
        <TopicArt category={s.category}/>
        <span><small>{s.jurisdiction} · Potential match</small><strong>{s.name}</strong></span><ArrowRight size={18}/>
      </Link>)}</div> : <p>No potential matches are shown from the answers entered yet. Review the full results for questions or conditions to confirm.</p>}
  </section>;
}
