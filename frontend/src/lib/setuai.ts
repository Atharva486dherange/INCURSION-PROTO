import { request } from "./api";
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
  const response = await request(path, "POST", input);
  return response.json() as Promise<SetuExplanation>;
}
