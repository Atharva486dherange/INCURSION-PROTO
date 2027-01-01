import { clearBrowserCase } from "../lib/browserApi";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import type {
  AuditEventRecord,
  CaseConflictRecord,
  CitizenProfileInput,
  ConflictResolutionAction,
  EvidenceState,
  LanguageCode,
} from "../lib/types";
import {
  createSeededConflict,
  EMPTY_PROFILE,
  DOCUMENT_IDS,
  SYNTHETIC_DEMO_PROFILE,
} from "../services/catalogueService";

import { setCaseToken, buildJourneyInput, discoverJourney, formatUtcToIst, resolveJourneyConflict, saveJourney, type ServerCase, type ServerEvaluation } from "../lib/api";

const STORAGE_KEY = "nagriksetu_case_v3";
const CASE_ID_KEY = "nagriksetu_server_case";


interface CaseContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  profile: CitizenProfileInput;
  hasSubmittedProfile: boolean;
  conflicts: CaseConflictRecord[];
  auditEvents: AuditEventRecord[];
  documentStates: Record<string, EvidenceState>;
  hasUnresolvedConflict: boolean;
  evaluationBySlug: Record<string, ServerEvaluation>;
  serverCaseId?: string;
  syncStatus: "idle" | "loading" | "ready" | "error";
  retrySync: () => void;
  setProfile: (next: CitizenProfileInput, markSubmitted?: boolean) => void;
  setDocumentState: (docId: string, status: EvidenceState, docLabel?: string) => void;
  loadDemoProfile: () => CitizenProfileInput;
  triggerSeededConflict: () => void;
  resolveConflict: (
    conflictId: string,
    action: ConflictResolutionAction,
    correctedValue?: number | null,
    note?: string
  ) => void;
  resetProfile: () => void;
}

const CaseContext = createContext<CaseContextValue | null>(null);

interface StoredState {
  conflictSample: boolean;
  language: LanguageCode;
  profile: CitizenProfileInput;
  hasSubmittedProfile: boolean;
  conflicts: CaseConflictRecord[];
  auditEvents: AuditEventRecord[];
  documentStates: Record<string, EvidenceState>;
}

function formatNowIst(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
}

function readCaseId() {
  try { return window.sessionStorage.getItem(CASE_ID_KEY) ?? undefined; }
  catch { return undefined; }
}

function loadInitialState(): StoredState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (parsed && parsed.profile) {
        return {
          language: parsed.language ?? "en",
          conflictSample: parsed.conflictSample === true,
          profile: { ...EMPTY_PROFILE, ...parsed.profile },
          hasSubmittedProfile: Boolean(parsed.hasSubmittedProfile),
          conflicts: Array.isArray(parsed.conflicts) ? parsed.conflicts : [],
          auditEvents: Array.isArray(parsed.auditEvents) ? parsed.auditEvents : [],
          documentStates:
            parsed.documentStates && typeof parsed.documentStates === "object"
              ? Object.fromEntries(Object.entries(parsed.documentStates).filter(([key]) => DOCUMENT_IDS.has(key)))
              : {},
        };
      }
    }
  } catch {
    // Ignore sessionStorage errors cleanly
  }
  return {
    language: "en",
    profile: EMPTY_PROFILE,
    hasSubmittedProfile: false,
    conflictSample: false,
    conflicts: [],
    documentStates: {},
    auditEvents: [],
  };
}

function conflictRows(server: ServerCase): CaseConflictRecord[] {
  return server.conflicts.map((row) => ({
    ...createSeededConflict(server.case_ref, row.value_a),
    id: row.id,
    valueB: `₹${row.value_b.toLocaleString("en-IN")}`,
    rawB: row.value_b,
    sourceA: row.source_a,
    sourceB: row.source_b,
    sourceADate: formatUtcToIst(row.source_a_date),
    sourceBDate: formatUtcToIst(row.source_b_date),
    status: row.status as CaseConflictRecord["status"],
    resolvedValue: row.resolved_value === null ? undefined : `₹${row.resolved_value.toLocaleString("en-IN")}`,
  }));
}

export function CaseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredState>(loadInitialState);
  const currentCase = useRef<string | undefined>(undefined);
  const generation = useRef(0);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const [retry, setRetry] = useState(0);
  const [notice, setNotice] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [result, setResult] = useState<{
    input: string;
    caseId: string;
    evaluations: Record<string, ServerEvaluation>;
  }>();
  const serialized = JSON.stringify(buildJourneyInput(state.profile, state.language, state.documentStates, state.conflictSample));
  const activeResult = state.hasSubmittedProfile && result?.input === serialized ? result : undefined;
  const syncStatus = state.hasSubmittedProfile
    ? (activeResult ? notice : notice === "error" ? "error" : "loading")
    : "idle";

  useEffect(() => {
    if (!state.hasSubmittedProfile) return;
    let active = true;
    const requestGeneration = generation.current;
    const input = JSON.parse(serialized) as ReturnType<typeof buildJourneyInput>;
    setNotice("loading");
    queue.current = queue.current.then(async () => {
      if (!active || requestGeneration !== generation.current) return;
      const caseId = currentCase.current ?? readCaseId();
      let server: ServerCase;
      try {
        server = await saveJourney(input, caseId);
      } catch (error) {
        if (!(error instanceof Error) || error.message !== "Request failed (HTTP 404)" || !caseId) throw error;
        server = await saveJourney(input);
      }
      if (!active || requestGeneration !== generation.current) return;
      if (server.case_token) setCaseToken(server.case_token);
      currentCase.current = server.case_id;
      try { window.sessionStorage.setItem(CASE_ID_KEY, server.case_id); } catch { /* Session-only fallback */ }
      if (!active) return;
      setState((previous) => ({ ...previous, conflicts: conflictRows(server) }));
      const evaluations = await discoverJourney(server.case_id);
      if (active && requestGeneration === generation.current) {
        setResult({ input: serialized, caseId: server.case_id, evaluations: Object.fromEntries(
          evaluations.map((evaluation) => [evaluation.scheme_slug, evaluation]),
        ) });
        setNotice("ready");
      }
    }).catch(() => {
      if (active && requestGeneration === generation.current) setNotice("error");
    });
    return () => { active = false; };
  }, [serialized, retry, state.hasSubmittedProfile]);

  function beginNewCase() {
    generation.current += 1;
    currentCase.current = undefined;
    setCaseToken();
    try { window.sessionStorage.removeItem(CASE_ID_KEY); } catch { /* Storage disabled */ }
    setResult(undefined);
    setRetry((n) => n + 1);
  }


  useEffect(() => {
    document.documentElement.lang = state.language;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const setLanguage = (language: LanguageCode) => {
    setState((prev) => ({ ...prev, language }));
  };

  const setProfile = (next: CitizenProfileInput, markSubmitted = false) => {
    setState((prev) => ({
      ...prev,
      profile: next,
      documentStates: {
        ...prev.documentStates,
        ...(next.incomeCertificateStatus !== "unknown" ? { "doc-income-cert": next.incomeCertificateStatus } : {}),
      },
      hasSubmittedProfile: markSubmitted ? true : prev.hasSubmittedProfile,
      auditEvents: markSubmitted
        ? [
            {
              id: `evt-${Date.now()}`,
              timestampIst: formatNowIst(),
              actor: next.actorMode,
              action: "PROFILE_UPDATED",
              entityLabel: next.district || next.state || "Citizen Profile",
              previousValue: prev.hasSubmittedProfile ? "Submitted profile" : "Draft",
              newValue: `Income: ${
                next.incomeUnknown || next.annualHouseholdIncome === null
                  ? "Unknown"
                  : `₹${next.annualHouseholdIncome.toLocaleString("en-IN")}`
              }`,
              note: "Saved profile information for scheme matching.",
            },
            ...prev.auditEvents,
          ]
        : prev.auditEvents,
    }));
  };

  const setDocumentState = (docId: string, docStatus: EvidenceState, docLabel?: string) => {
    setState((prev) => ({
      ...prev,
      documentStates: {
        ...prev.documentStates,
        [docId]: docStatus,
      },
      profile: docId === "doc-income-cert" ? { ...prev.profile, incomeCertificateStatus: docStatus } : prev.profile,
      auditEvents: [
        {
          id: `evt-${Date.now()}`,
          timestampIst: formatNowIst(),
          actor: prev.profile.actorMode,
          action: "DOCUMENTS_CHECKED",
          entityLabel: docLabel ?? docId,
          previousValue: prev.documentStates[docId] ?? "NOT_REQUESTED",
          newValue: docStatus,
          note: "Updated self-reported document preparation status.",
        },
        ...prev.auditEvents,
      ],
    }));
  };

  const loadDemoProfile = (): CitizenProfileInput => {
    beginNewCase();
    const demoCopy = { ...SYNTHETIC_DEMO_PROFILE };
    setState((prev) => ({
      ...prev,
      profile: demoCopy,
      hasSubmittedProfile: false,
      conflictSample: false,
      conflicts: [],
      documentStates: {},
      auditEvents: [
        {
          id: `evt-${Date.now()}`,
          timestampIst: formatNowIst(),
          actor: demoCopy.actorMode,
          action: "DEMO_PROFILE_LOADED",
          entityLabel: demoCopy.caseRef,
          previousValue: prev.profile.caseRef,
          newValue: demoCopy.caseRef,
          note: "Loaded synthetic demonstration profile NS-DEMO-001.",
        },
        ...prev.auditEvents,
      ],
    }));
    return demoCopy;
  };

  const triggerSeededConflict = () => {
    beginNewCase();
    setState((prev) => ({
      ...prev,
      profile: { ...SYNTHETIC_DEMO_PROFILE, caseRef: "NS-DEMO-014", annualHouseholdIncome: 120000 },
      hasSubmittedProfile: true,
      conflictSample: true,
      conflicts: [],
      documentStates: {},
      auditEvents: [],
    }));
  };

  const resolveConflict = (
    conflictId: string,
    action: ConflictResolutionAction,
    correctedValue?: number | null,
    note?: string,
  ) => {
    const caseId = currentCase.current;
    if (!caseId || syncStatus !== "ready") return;
    const requestGeneration = generation.current;
    setNotice("loading");
    queue.current = queue.current.then(async () => {
      const server = await resolveJourneyConflict(caseId, conflictId, action, correctedValue);
      if (requestGeneration !== generation.current) return;
      setState((prev) => ({
        ...prev,
        conflicts: conflictRows(server),
        conflictSample: action === "KEEP_UNRESOLVED" && prev.conflictSample,
        profile: {
          ...prev.profile,
          annualHouseholdIncome: server.profile.annualHouseholdIncome,
          incomeUnknown: server.profile.annualHouseholdIncome === null,
        },
        auditEvents: [{
          id: crypto.randomUUID(),
          timestampIst: formatNowIst(),
          actor: prev.profile.actorMode,
          action: `CONFLICT_${action}`,
          entityLabel: "Annual Household Income",
          previousValue: String(prev.profile.annualHouseholdIncome ?? "Unknown"),
          newValue: String(server.profile.annualHouseholdIncome ?? "Unknown"),
          note: note ?? "",
        }, ...prev.auditEvents],
      }));
      setRetry((n) => n + 1);
    }).catch(() => {
      if (requestGeneration === generation.current) setNotice("error");
    });
  };

  const resetProfile = () => {
    clearBrowserCase();
    beginNewCase();
    setState((prev) => ({
      ...prev,
      profile: { ...EMPTY_PROFILE },
      hasSubmittedProfile: false,
      conflictSample: false,
      conflicts: [],
      documentStates: {},
      auditEvents: [],
    }));
  };

  const hasUnresolvedConflict = state.conflicts.some(
    (c) => c.status === "UNRESOLVED" || c.status === "KEPT_FOR_MANUAL_REVIEW"
  );

  return (
    <CaseContext.Provider
      value={{
        language: state.language,
        setLanguage,
        profile: state.profile,
        hasSubmittedProfile: state.hasSubmittedProfile,
        conflicts: state.conflicts,
        auditEvents: state.auditEvents,
        documentStates: state.documentStates,
        hasUnresolvedConflict,
        evaluationBySlug: activeResult?.evaluations ?? {},
        serverCaseId: activeResult?.caseId,
        syncStatus,
        retrySync: () => setRetry((n) => n + 1),
        setProfile,
        setDocumentState,
        loadDemoProfile,
        triggerSeededConflict,
        resolveConflict,
        resetProfile,
      }}
    >
      {children}
    </CaseContext.Provider>
  );
}

export function useCaseProfile(): CaseContextValue {
  const ctx = useContext(CaseContext);
  if (!ctx) {
    throw new Error("useCaseProfile must be used inside CaseProvider");
  }
  return ctx;
}
