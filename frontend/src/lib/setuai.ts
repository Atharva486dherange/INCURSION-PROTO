import { browserRequest } from "./browserApi";
import { usesBrowserApi } from "./api";
import type { LanguageCode } from "./types";

interface SetuQuery {
  scheme: string;
  language: LanguageCode;
  intent: "question";
  question: string;
  scenario: "case" | "catalogue";
  case_id?: string;
}

export interface SetuExplanation {
  mode: "gemma" | "template";
  subject: string | null;
  original: string | null;
  explanation: string;
  next_step: string;
  sources: { title: string; url: string }[];
}

export async function requestSetuExplanation(input: SetuQuery): Promise<SetuExplanation> {
  const path = "/api/setuai/explain";
  const base = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
  const response = usesBrowserApi
    ? await browserRequest(path, "POST", input)
    : await fetch(base + path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    });
  if (!response.ok) throw new Error("Explanation unavailable");
  return response.json() as Promise<SetuExplanation>;
}
