import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpenCheck, Check, CircleUserRound, Info, UserRoundPlus } from "lucide-react";
import { personas, profileLabel, useLocalProfiles } from "../app/LocalProfiles";
import logo from "../assets/setu.svg";

export function ProfileAccessPage() {
  const { profiles, active, register, logIn } = useLocalProfiles();
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"register" | "login">(profiles.length ? "login" : "register");
  const [persona, setPersona] = useState<(typeof personas)[number]>("Other");
  const [selected, setSelected] = useState(String(profiles[0]?.id ?? ""));
  const requested = (location.state as { from?: string } | null)?.from;
  const destination = requested?.startsWith("/") && !requested.startsWith("//") && !requested.startsWith("/login") ? requested : "/dashboard";
  function submit(event: FormEvent) {
    event.preventDefault();
    if (mode === "register") register(persona);
    else if (selected) logIn(Number(selected));
    else return;
    navigate(destination, { replace: true });
  }
  return <div className="access-layout">
    <section className="access-intro">
      <img src={logo} alt="" width="72" height="62"/>
      <p className="section-kicker">NagrikSetu workspace</p>
      <h1>Start with a profile</h1>
      <p>Keep your scheme checks and document checklist together while you explore.</p>
      <ul>
        <li><CircleUserRound size={21}/> Answer questions at your own pace</li>
        <li><BookOpenCheck size={21}/> Review scheme conditions and sources</li>
        <li><Check size={21}/> Return to your checklist in this tab</li>
      </ul>
    </section>
    <section className="access-card" aria-label="Profile access">
      <div className="access-tabs" role="group" aria-label="Profile access options">
        <button type="button" aria-pressed={mode === "register"} onClick={() => setMode("register")}>Register</button>
        <button type="button" aria-pressed={mode === "login"} onClick={() => setMode("login")}>Log in</button>
      </div>
      <h2>{mode === "register" ? "Create a demo profile" : "Log in to a demo profile"}</h2>
      <p>{mode === "register" ? "Choose a starting persona. You can answer or skip each scheme question later." : "Select a profile created in this tab."}</p>
      <form onSubmit={submit}>
        {mode === "register" ? <label>Starting persona
          <select value={persona} onChange={(e) => setPersona(e.target.value as typeof persona)}>
            {personas.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label> : profiles.length ? <label>Demo profile
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {profiles.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
          </select>
        </label> : <p role="status">No profiles in this tab yet. Register to create one.</p>}
        <button className="action-button access-submit" type="submit" disabled={mode === "login" && !profiles.length}>
          {mode === "register" ? <UserRoundPlus size={19}/> : <CircleUserRound size={19}/>}
          {mode === "register" ? "Create profile" : "Continue to workspace"} <ArrowRight size={18}/>
        </button>
      </form>
      {active && <button type="button" className="text-link" onClick={() => navigate(destination)}>Continue with {profileLabel(active)}</button>}
      <div className="access-note"><Info size={18} aria-hidden="true"/>
        <span>Demo profiles are local to this tab. Synthetic answers may be sent to the NagrikSetu API for screening. No password, identity verification or government account is involved.</span>
      </div>
    </section>
  </div>;
}
