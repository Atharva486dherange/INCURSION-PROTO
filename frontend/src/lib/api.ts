import { browserRequest } from "./browserApi";
import type { CandidateMatchStatus, ConflictResolutionAction, CitizenProfileInput, EvidenceState, HealthResponse, LanguageCode, RuleStatus } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
export const usesBrowserApi = (import.meta.env.VITE_PAGES_BUILD === "true" || import.meta.env.MODE === "pages") && !API_BASE;

function buildUrl(path: string): string {
  // In Vite dev mode, relative /api routes proxy cleanly to localhost:8000.
  if (import.meta.env.DEV && !import.meta.env.VITE_FORCE_DIRECT_API) {
    return path;
  }
  return API_BASE ? `${API_BASE}${path}` : path;
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = usesBrowserApi ? await browserRequest("/api/health", "GET") : await fetch(buildUrl("/api/health"), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Health check failed with HTTP ${response.status}`);
  }

  return (await response.json()) as HealthResponse;
}

export function formatUtcToIst(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

export interface ServerEvaluation {
  scheme_slug: string;
  aggregate_status: "READY_FOR_OFFICIAL_HANDOVER" | "MORE_INFORMATION_REQUIRED" | "MANUAL_REVIEW_REQUIRED" | "NOT_A_MATCH_BASED_ON_KNOWN_FACTS";
  candidate_status: CandidateMatchStatus;
  reason: string;
  results: {
    code: string;
    status: RuleStatus;
    explanation: string;
    follow_up: string | null;
    input_snapshot: Record<string, string | number | boolean | null>;
  }[];
  ordered_documents: string[];
  conditional_documents: string[];
  documents_ready: boolean;
}

export interface ServerCase {
  case_id: string;
  case_ref: string;
  case_token?: string;
  profile: { annualHouseholdIncome: number | null };
  conflicts: {
    id: string;
    value_a: number;
    value_b: number;
    source_a: string;
    source_b: string;
    source_a_date: string;
    source_b_date: string;
    status: string;
    resolved_value: number | null;
  }[];
}

export function buildJourneyInput(
  profile: CitizenProfileInput,
  language: LanguageCode,
  documentStates: Record<string, EvidenceState>,
  conflictSample: boolean,
) {
  const answer = (value: "yes" | "no" | "unknown") => value === "unknown" ? null : value === "yes";
  const input = {
    language,
    actor_mode: profile.actorMode,
    consent_flag: profile.consentFlag,
    state: profile.state === "unknown" ? null : profile.state,
    categoryGroup: profile.categoryUnknown ? null : profile.categoryGroup || null,
    ageYears: profile.ageUnknown ? null : profile.ageYears,
    annualHouseholdIncome: profile.incomeUnknown ? null : profile.annualHouseholdIncome,
    parentAnnualIncome: profile.parentAnnualIncome,
    answers: profile.answers,
    currentlyEnrolledPostMatric: answer(profile.currentlyEnrolledPostMatric),
    sscPassed: answer(profile.sscPassed),
    institutionInMaharashtra: answer(profile.institutionInMaharashtra),
    professionalCourse: answer(profile.professionalCourse),
    admittedThroughCap: answer(profile.admittedThroughCap),
    farmerCultivableLand: answer(profile.farmerCultivableLand),
    incomeTaxPayerInHousehold: answer(profile.incomeTaxPayerInHousehold),
    hasEligibleBankAccount: answer(profile.hasEligibleBankAccount),
    document_states: documentStates,
    conflict_sample: conflictSample ? "income" : null,
  };
  const fields: Record<string, unknown> = { ...input, ...profile.answers };
  return { ...input, unsure_fields: (profile.unsureFields ?? []).filter((key) => fields[key] == null) };
}

export const TOKEN_KEY = "nagriksetu_case_token";
let activeToken: string | undefined;

export function setCaseToken(token?: string) {
  activeToken = token;
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch { /* Keep the credential in memory if storage is unavailable. */ }
}

export async function request(path: string, method: string, body?: unknown): Promise<Response> {
  if (!path.startsWith("/api/")) throw new Error("Expected a local API path");
  try { activeToken ??= sessionStorage.getItem(TOKEN_KEY) ?? undefined; } catch { /* In-memory mode. */ }
  const privateRequest = path.startsWith("/api/cases/") || path.startsWith("/api/evaluations/") ||
    (path === "/api/setuai/explain" && !!(body as { case_id?: string })?.case_id);
  const authorization = privateRequest && activeToken ? "Bearer " + activeToken : undefined;
  const headers = new Headers();
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (authorization) headers.set("Authorization", authorization);
  const response = usesBrowserApi ? await browserRequest(path, method, body, authorization) : await fetch(buildUrl(path), {
    method,
    headers, redirect: "error",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Request failed (HTTP ${response.status})`);
  return response;
}

export async function saveJourney(input: ReturnType<typeof buildJourneyInput>, caseId?: string): Promise<ServerCase> {
  const path = caseId ? `/api/cases/${caseId}/profile` : "/api/cases";
  const saved = await (await request(path, caseId ? "PATCH" : "POST", input)).json();
  if (typeof saved?.case_id !== "string" || !Array.isArray(saved.conflicts)) {
    throw new Error("The saved case response was unavailable");
  }
  return saved as ServerCase;
}

export async function discoverJourney(caseId: string): Promise<ServerEvaluation[]> {
  const evaluations: unknown = await (await request(`/api/cases/${caseId}/discover?persist=false`, "POST")).json();
  if (!Array.isArray(evaluations)) throw new Error("The evaluation response was unavailable");
  return evaluations as ServerEvaluation[];
}

export async function resolveJourneyConflict(
  caseId: string, conflictId: string, action: ConflictResolutionAction, correctedValue?: number | null,
): Promise<ServerCase> {
  return (await request(`/api/cases/${caseId}/conflicts/${conflictId}/resolve`, "POST", {
    action,
    corrected_value: correctedValue ?? null,
  })).json();
}

export async function downloadJourneyReport(caseId: string, slug: string): Promise<void> {
  const query = new URLSearchParams({ slug, format: "pdf" });
  const response = await request(`/api/cases/${caseId}/report?${query}`, "POST");
  if (!response.headers.get("Content-Type")?.startsWith("application/pdf")) {
    throw new Error("The report response was unavailable");
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = "nagriksetu-readiness.pdf";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface DemoScenario {
  id: string;
  label: string;
  status: RuleStatus;
  outcome: ServerEvaluation["aggregate_status"];
  next: string;
  facts: { resident: boolean | null; residence_certificate: string | null };
  documents: { name: string; available: boolean }[];
}

interface Score {
  passed: number;
  total: number;
}

export interface DemoExercise {
  scenarios: DemoScenario[];
  eligibility_accuracy: Score;
  checklist_completeness: Score & { order_passed: boolean };
  uncertainty_handling: Score;
}

export async function fetchDemoExercise(): Promise<DemoExercise> {
  return (await request("/api/demo/exercise", "GET")).json();
}
