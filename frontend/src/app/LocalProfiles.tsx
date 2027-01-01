import { createContext, useContext, useState, type ReactNode } from "react";
import { TOKEN_KEY, setCaseToken } from "../lib/api";
import { clearBrowserCase } from "../lib/browserApi";

type Persona = "Farmer" | "Student" | "Worker" | "Household" | "Other";
export interface LocalProfile { id: number; persona: Persona }
interface ProfileStore {
  profiles: LocalProfile[];
  active: LocalProfile | null;
  register: (persona: Persona) => void;
  logIn: (id: number) => void;
  logOut: () => void;
}
const Context = createContext<ProfileStore | null>(null);
const REGISTRY = "nagriksetu_demo_profiles_v1";
const ACTIVE = "nagriksetu_active_demo_profile_v1";
const CASE_KEYS = [TOKEN_KEY, "nagriksetu_case_v3", "nagriksetu_server_case", "nagriksetu_session_db_v2"];
const snapshotKey = (id: number) => "nagriksetu_demo_snapshot_" + id;
export const profileLabel = (profile: LocalProfile) => profile.persona + " profile " + profile.id;

function readProfiles(): LocalProfile[] {
  try {
    const value = JSON.parse(sessionStorage.getItem(REGISTRY) ?? "[]");
    return Array.isArray(value) ? value.filter((p) => Number.isInteger(p.id) && ["Farmer", "Student", "Worker", "Household", "Other"].includes(p.persona)) : [];
  } catch { return []; }
}
function readActive(): LocalProfile | null {
  try { return readProfiles().find((p) => String(p.id) === sessionStorage.getItem(ACTIVE)) ?? null; }
  catch { return null; }
}
function saveCurrent(id: number) {
  try {
    const data = Object.fromEntries(CASE_KEYS.map((key) => [key, sessionStorage.getItem(key)]));
    sessionStorage.setItem(snapshotKey(id), JSON.stringify(data));
  } catch { /* Storage may be unavailable. */ }
}
function restore(id: number) {
  clearBrowserCase();
  setCaseToken();
  try {
    CASE_KEYS.forEach((key) => sessionStorage.removeItem(key));
    const data = JSON.parse(sessionStorage.getItem(snapshotKey(id)) ?? "{}") as Record<string, string | null>;
    CASE_KEYS.forEach((key) => { if (typeof data[key] === "string") sessionStorage.setItem(key, data[key]!); });
    sessionStorage.setItem(ACTIVE, String(id));
  } catch { /* Storage may be unavailable. */ }
}
export function LocalProfilesProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState(readProfiles);
  const [active, setActive] = useState<LocalProfile | null>(readActive);
  function activate(profile: LocalProfile) {
    if (active?.id === profile.id) return;
    if (active) saveCurrent(active.id);
    restore(profile.id);
    setActive(profile);
  }
  function register(persona: Persona) {
    const profile = { id: Math.max(0, ...profiles.map((p) => p.id)) + 1, persona };
    const next = [...profiles, profile];
    try { sessionStorage.setItem(REGISTRY, JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
    setProfiles(next);
    activate(profile);
  }
  function logIn(id: number) {
    const profile = profiles.find((p) => p.id === id);
    if (profile) activate(profile);
  }
  function logOut() {
    if (active) saveCurrent(active.id);
    clearBrowserCase();
    setCaseToken();
    try {
      CASE_KEYS.forEach((key) => sessionStorage.removeItem(key));
      sessionStorage.removeItem(ACTIVE);
    } catch { /* Storage may be unavailable. */ }
    setActive(null);
  }
  return <Context.Provider value={{ profiles, active, register, logIn, logOut }}>{children}</Context.Provider>;
}
export function useLocalProfiles() {
  const context = useContext(Context);
  if (!context) throw new Error("Local profiles are unavailable");
  return context;
}
export const personas = ["Farmer", "Student", "Worker", "Household", "Other"] as const;
