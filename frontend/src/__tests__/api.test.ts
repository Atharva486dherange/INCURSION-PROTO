import { afterEach, expect, it, vi } from "vitest";
import { buildJourneyInput, request, setCaseToken } from "../lib/api";
import { EMPTY_PROFILE } from "../services/catalogueService";

afterEach(() => { setCaseToken(); vi.unstubAllGlobals(); });

it("removes uncertainty when the wizard supplies a value, including zero and no", () => {
  const profile = { ...EMPTY_PROFILE, annualHouseholdIncome: 0, answers: { hosteller: false },
    unsureFields: ["annualHouseholdIncome", "hosteller", "ageYears"] };
  expect(buildJourneyInput(profile, "en", {}, false).unsure_fields).toEqual(["ageYears"]);
});

it("only sends the active token with case-specific requests", async () => {
  const sent: (string | null)[] = [];
  vi.stubGlobal("fetch", async (_path: string, init: RequestInit) => {
    sent.push(new Headers(init.headers).get("Authorization"));
    return new Response("{}");
  });
  setCaseToken("synthetic");
  await request("/api/cases/id/replay", "GET");
  await request("/api/setuai/explain", "POST", { case_id: "id" });
  await request("/api/setuai/explain", "POST", {});
  await request("/api/cases", "POST", {});
  setCaseToken();
  await request("/api/cases/id/replay", "GET");
  expect(sent).toEqual(["Bearer synthetic", "Bearer synthetic", null, null, null]);
  await expect(request("https://example.invalid/", "GET")).rejects.toThrow();
});
