import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpenCheck, Check, CircleUserRound, Info, UserRoundPlus } from "lucide-react";
import { personas, profileLabel, useLocalProfiles } from "../app/LocalProfiles";
import { usesBrowserApi } from "../lib/api";
import logo from "../assets/nagriksetu-mark.png";

export function ProfileAccessPage() {
  const { profiles, active, register, logIn } = useLocalProfiles();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<"register" | "login">(profiles.length ? "login" : "register");
  const [persona, setPersona] = useState<(typeof personas)[number]>("Other");
  const [selected, setSelected] = useState(String(profiles[0]?.id ?? ""));
  const requested = (location.state as { from?: string } | null)?.from;
  const home = () => navigate("/", { replace: true, state: requested ? { resume: requested } : null });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (mode === "register") register(persona);
    else if (selected) logIn(Number(selected));
    else return;
    home();
  }
  return <div className="access-layout">
    <section className="access-intro">
      <img src={logo} alt="" width="72" height="72" className="official-mark"/>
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
        <button id="guide-register-tab" type="button" aria-pressed={mode === "register"} onClick={() => setMode("register")}>Register</button>
        <button type="button" aria-pressed={mode === "login"} onClick={() => setMode("login")}>Log in</button>
      </div>
      <h2>{mode === "register" ? "Create a demo profile" : "Log in to a demo profile"}</h2>
      <p>{mode === "register" ? "Choose a starting persona. You can answer or skip each scheme question later." : "Select a profile created in this tab."}</p>
      <form onSubmit={submit}>
        {mode === "register" ? <label>Starting persona
          <select id="guide-profile-access" value={persona} onChange={(e) => setPersona(e.target.value as typeof persona)}>
            {personas.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label> : profiles.length ? <label>Demo profile
          <select id="guide-profile-access" value={selected} onChange={(e) => setSelected(e.target.value)}>
            {profiles.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
          </select>
        </label> : <p role="status">No profiles in this tab yet. Register to create one.</p>}
        <button className="action-button access-submit" type="submit" disabled={mode === "login" && !profiles.length}>
          {mode === "register" ? <UserRoundPlus size={19}/> : <CircleUserRound size={19}/>}
          {mode === "register" ? "Create profile" : "Continue to workspace"} <ArrowRight size={18}/>
        </button>
      </form>
      {active && <button type="button" className="text-link" onClick={home}>Continue with {profileLabel(active)}</button>}
      <div className="access-note"><Info size={18} aria-hidden="true"/>
        <span><strong>Use synthetic data only.</strong> Anyone using this tab can reopen a profile after sign-out. Close the tab when finished.{" "}
          {usesBrowserApi ? "Screening runs in this tab." : "The server stores synthetic cases separately until the operator removes the demo database."}
        </span>
      </div>
    </section>
  </div>;
}
