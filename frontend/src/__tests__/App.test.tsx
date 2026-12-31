import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../app/App";
import { SCHEMES, documentPlan, EMPTY_PROFILE } from "../services/catalogueService";

function renderApp(route = "/", signedIn = true) {
  if (signedIn) {
    sessionStorage.setItem("nagriksetu_demo_profiles_v1", JSON.stringify([{ id: 1, persona: "Other" }]));
    sessionStorage.setItem("nagriksetu_active_demo_profile_v1", "1");
  }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[route]}>
    <AppRoutes />
  </MemoryRouter></QueryClientProvider>);
}

describe("NagrikSetu citizen journeys", () => {
  let submitted: Record<string, unknown>;
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    submitted = {};
    vi.stubGlobal("fetch", vi.fn(async (path: string, init?: RequestInit) => {
      if (path.includes("/preparation")) return { ok: true, json: async () => ({ questions: [], tasks: [] }) };
      if (path.includes("/replay")) return { ok: true, json: async () => [] };
      if (path.includes("/discover")) {
        return { ok: true, json: async () => SCHEMES.map((scheme) => ({
          scheme_slug: scheme.slug, aggregate_status: "MANUAL_REVIEW_REQUIRED",
          candidate_status: "MORE_INFORMATION_REQUIRED", reason: "Still to check.",
          results: [], ordered_documents: scheme.requiredDocuments.map((d) => d.id),
          conditional_documents: [], documents_ready: false,
        })) };
      }
      if (init?.body) submitted = JSON.parse(String(init.body));
      return { ok: true, json: async () => ({
        case_id: "test-case", case_ref: "NS-TEST", profile: { annualHouseholdIncome: null }, conflicts: [],
      }) };
    }));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it("lands on home after registration and offers to reopen the scheme", async () => {
    const user = userEvent.setup();
    renderApp("/schemes/in-pm-kisan", false);
    expect(await screen.findByRole("heading", { name: /Start with a profile/i })).toBeVisible();
    await user.selectOptions(screen.getByLabelText(/Starting persona/i), "Farmer");
    await user.click(screen.getByRole("button", { name: /Create profile/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /Which schemes can I apply for/i })).toBeVisible();
    await user.click(screen.getByRole("link", { name: /Return to the page you opened/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /PM-KISAN/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Menu/i }));
    await user.click(screen.getByRole("button", { name: /Sign out/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /Which schemes can I apply for/i })).toBeVisible();
    await user.click(screen.getByRole("link", { name: /Sign in or register/i }));
    expect(await screen.findByRole("heading", { name: /Log in to a demo profile/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Continue to workspace/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /Which schemes can I apply for/i })).toBeVisible();
  });

  it("restores synthetic answers when a demo profile is reopened", async () => {
    const user = userEvent.setup();
    renderApp("/schemes/in-pm-kisan", false);
    await user.click(await screen.findByRole("button", { name: /Create profile/i }));
    await user.click(await screen.findByRole("link", { name: /Return to the page you opened/i }));
    await user.selectOptions(await screen.findByLabelText(/Does the farmer family own cultivable land/i), "yes");
    await user.click(screen.getByRole("button", { name: /Check eligibility/i }));
    await waitFor(() => expect(sessionStorage.getItem("nagriksetu_case_v3")).toContain('"farmerCultivableLand":"yes"'));
    await user.click(screen.getByRole("button", { name: /Menu/i }));
    await user.click(screen.getByRole("button", { name: /Sign out/i }));
    await user.click(await screen.findByRole("link", { name: /Sign in or register/i }));
    await user.click(await screen.findByRole("button", { name: /Continue to workspace/i }));
    await screen.findByRole("heading", { level: 1, name: /Which schemes can I apply for/i });
    expect(sessionStorage.getItem("nagriksetu_case_v3")).toContain('"farmerCultivableLand":"yes"');
  });

  it("shows catalogue provenance and allows device appearance", async () => {
    const user = userEvent.setup();
    renderApp("/sources", false);
    expect(screen.getByRole("heading", { name: /Where the scheme information comes from/i })).toBeVisible();
    expect(screen.getByText(/not a government data feed/i)).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Menu/i }));
    await user.selectOptions(screen.getByLabelText(/Appearance/i), "system");
    expect(localStorage.getItem("setu-theme")).toBe("system");
  });

  it("opens the circular guide and shows translated tips without synthetic speech", async () => {
    const user = userEvent.setup();
    renderApp();
    const trigger = screen.getByRole("button", { name: /Open Setu Guide/i });
    await user.click(trigger);
    expect(screen.getByRole("region", { name: /Setu Guide/i })).toBeVisible();
    expect(screen.getByText(/human recording has not been added/i)).toBeVisible();
    await user.selectOptions(screen.getByLabelText(/Guide language/i), "mr");
    expect(screen.getByText(/मानवी ध्वनिमुद्रण अजून जोडलेले नाही/i)).toBeVisible();
    await user.click(screen.getByRole("button", { name: /पुढील सूचना/i }));
    expect(within(screen.getByRole("region", { name: /सेतू मार्गदर्शक/i })).getByText("श्रेणी किंवा सरकारी स्तरानुसार योजना पाहा. अटी आणि स्रोत पाहण्यासाठी योजना उघडा.")).toBeVisible();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("shows the landing page, live catalogue counts and interactive featured guides", async () => {
    const user = userEvent.setup();
    renderApp();
    expect(screen.getByRole("heading", { level: 1, name: /Which schemes can I apply for/i })).toBeVisible();
    const stats = screen.getByRole("navigation", { name: /Maharashtra \/ Central/i });
    expect(within(stats).getByRole("link", { name: /22 Total schemes/i })).toHaveAttribute("href", "/schemes");
    expect(within(stats).getByRole("link", { name: /11 Maharashtra schemes/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Next slide/i }));
    expect(screen.getByRole("heading", { name: /Preparing for college/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Next slide/i }));
    expect(screen.getByRole("link", { name: /Explore PM-KISAN/i })).toHaveAttribute("href", "/schemes/in-pm-kisan");
    await user.click(screen.getByRole("button", { name: /Previous slide/i }));
    expect(screen.getByRole("heading", { name: /Preparing for college/i })).toBeVisible();
  });

  it("switches browsing tabs and opens department results", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("tab", { name: /Citizen Needs/i }));
    expect(screen.getByRole("heading", { name: /Who are you looking for/i })).toBeVisible();
    await user.click(screen.getByRole("tab", { name: /Departments/i }));
    const links = within(screen.getByRole("tabpanel")).getAllByRole("link");
    expect(links.length).toBeGreaterThan(5);
    const department = links[0].textContent?.split("schemes")[0] ?? "";
    await user.click(links[0]);
    expect(await screen.findByRole("heading", { name: /Explore schemes/i })).toBeVisible();
    expect(screen.getByText(/Department ·/)).toBeVisible();
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);
    expect(department.length).toBeGreaterThan(0);
  });

  it("changes language and remembers the display theme", async () => {
    const user = userEvent.setup();
    renderApp();
    const theme = screen.getByRole("switch", { name: /Dark mode/i });
    await user.click(theme);
    expect(theme).toHaveAttribute("aria-checked", "true");
    expect(localStorage.getItem("setu-theme")).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    await user.selectOptions(screen.getByRole("combobox", { name: /Language/i }), "mr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("शासकीय योजना");
    await user.click(screen.getByRole("switch", { name: /गडद मोड/i }));
    expect(localStorage.getItem("setu-theme")).toBe("light");
  });

  it("searches, filters and clears the real catalogue", async () => {
    const user = userEvent.setup();
    renderApp("/schemes");
    expect(screen.getByText("22 of 22 schemes")).toBeVisible();
    await user.click(screen.getByRole("checkbox", { name: "Central" }));
    expect(screen.getByText("11 of 22 schemes")).toBeVisible();
    await user.type(screen.getByRole("searchbox", { name: /Search schemes/i }), "PM-KISAN");
    expect(screen.getByText("1 of 22 schemes")).toBeVisible();
    await user.clear(screen.getByRole("searchbox", { name: /Search schemes/i }));
    await user.type(screen.getByRole("searchbox", { name: /Search schemes/i }), "no-such-scheme");
    expect(screen.getByRole("heading", { name: /No matching schemes found/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Clear filters/i }));
    expect(screen.getByText("22 of 22 schemes")).toBeVisible();
  });

  it("submits scheme-specific answers to the evaluator and links to the checklist", async () => {
    const user = userEvent.setup();
    renderApp("/schemes/in-pm-kisan");
    expect(screen.getByRole("heading", { level: 1, name: /PM-KISAN/i })).toBeVisible();
    await user.selectOptions(screen.getByLabelText(/Does the farmer family own cultivable land/i), "yes");
    await user.click(screen.getByRole("button", { name: /Check eligibility/i }));
    await waitFor(() => expect(submitted.farmerCultivableLand).toBe(true));
    expect(await screen.findByText("Still to check.")).toBeVisible();
    await user.click(screen.getByRole("link", { name: /Open checklist/i }));
    expect(await screen.findByRole("heading", { name: /Your document checklist/i })).toBeVisible();
    expect(screen.getByLabelText("Selected scheme")).toHaveValue("in-pm-kisan");
  });

  it("tracks document progress separately by document and filters ready items", async () => {
    const user = userEvent.setup();
    renderApp("/documents?scheme=in-pm-kisan");
    const status = screen.getByLabelText(/Preparation status for Aadhaar card/i);
    await user.selectOptions(status, "AVAILABLE");
    expect(screen.getByText(/1 of 5 items ready/i)).toBeVisible();
    await user.click(screen.getByRole("checkbox", { name: /Show remaining only/i }));
    expect(screen.queryByLabelText(/Preparation status for Aadhaar card/i)).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Selected scheme"), "in-pm-ujjwala");
    expect(screen.getByRole("heading", { name: /Your document checklist/i })).toBeVisible();
  });

  it("hides conditional documents when the relevant answer is known", () => {
    const scheme = SCHEMES.find((s) => s.slug === "mh-post-matric-freeship-sc")!;
    const unknown = documentPlan(scheme, EMPTY_PROFILE);
    const no = documentPlan(scheme, { ...EMPTY_PROFILE, professionalCourse: "no" });
    expect(unknown.some((d) => d.conditional)).toBe(true);
    expect(no.length).toBeLessThan(unknown.length);
  });

  it("asks for category when a document depends on it", () => {
    renderApp("/schemes/mh-farm-mechanisation");
    expect(screen.getByLabelText(/Social category/i)).toBeVisible();
    expect(screen.getByLabelText(/Are you applying for tractor-operated equipment/i)).toBeVisible();
  });

  it("preserves the preparation order returned by the evaluator", () => {
    const scheme = SCHEMES.find((s) => s.slug === "in-pm-kisan")!;
    const ids = scheme.requiredDocuments.map((d) => d.id).reverse();
    const plan = documentPlan(scheme, EMPTY_PROFILE, {
      scheme_slug: scheme.slug, aggregate_status: "MANUAL_REVIEW_REQUIRED",
      candidate_status: "MORE_INFORMATION_REQUIRED", reason: "", results: [],
      ordered_documents: ids, conditional_documents: [], documents_ready: false,
    });
    expect(plan.map((d) => d.id)).toEqual(ids);
  });

  it("validates the guided profile and supports unknown answers", async () => {
    const user = userEvent.setup();
    renderApp("/profile");
    expect(screen.getByRole("heading", { level: 1, name: /Tell us a little about yourself/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /^Continue$/i }));
    expect(await screen.findByText(/Enter age in years/i)).toBeVisible();
    await user.click(screen.getByRole("checkbox", { name: /I don't know/i }));
    await user.click(screen.getByRole("button", { name: /^Continue$/i }));
    expect(await screen.findByRole("heading", { name: /Household & background details/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /^Back$/i }));
    expect(await screen.findByRole("heading", { name: /Tell us a little about yourself/i })).toBeVisible();
  });

  it("supports navigation and keyboard dismissal", async () => {
    const user = userEvent.setup();
    renderApp();
    const menu = screen.getByRole("button", { name: /Menu/i });
    await user.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    await user.click(menu);
    await user.click(within(screen.getByRole("navigation", { name: /Menu/i })).getByRole("link", { name: /Explore Schemes/i }));
    expect(await screen.findByRole("heading", { name: /Explore schemes/i })).toBeVisible();
  });
});
