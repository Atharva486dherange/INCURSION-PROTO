import { afterEach, expect, it, vi } from "vitest";
import { request, setCaseToken } from "../lib/api";

afterEach(() => { setCaseToken(); vi.unstubAllGlobals(); });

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
