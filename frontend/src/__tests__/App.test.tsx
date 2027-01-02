import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../app/App";
import { assignAnswer } from "../components/SchemeQuestions";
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
    submitted = {};
    vi.stubGlobal("fetch", vi.fn(async (path: string, init?: RequestInit) => {
      if (path.includes("/demo/exercise")) return { ok: true, json: async () => ({
        scenarios: [{ id: "complete", label: "Complete answers", facts: { resident: true, residence_certificate: "AVAILABLE" } }],
        eligibility_accuracy: { passed: 3, total: 4 },
        checklist_completeness: { passed: 6, total: 7, order_passed: false },
        uncertainty_handling: { passed: 1, total: 2 },
      }) };
      if (path.includes("/preparation")) return { ok: true, json: async () => ({ questions: [], tasks: [] }) };
      if (path.includes("/replay")) return { ok: true, json: async () => [] };
      if (path.includes("/discover")) {
        return { ok: true, json: async () => SCHEMES.map((scheme) => ({
          scheme_slug: scheme.slug, aggregate_status: "MANUAL_REVIEW_REQUIRED",
          candidate_status: scheme.slug === "in-pm-kisan" && submitted.ageYears === 42
            ? "POTENTIAL_MATCH" : "MORE_INFORMATION_REQUIRED", reason: "Still to check.",
          results: [], ordered_documents: scheme.requiredDocuments.map((d) => d.id).reverse(),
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

  it("clears only the answered question when a skipped field is revisited", () => {
    const profile = { ...EMPTY_PROFILE, unsureFields: ["publicOffice", "ageYears"] };
    const updated = assignAnswer(profile, "publicOffice", "no");
    expect(updated.answers.publicOffice).toBe(false);
    expect(updated.unsureFields).toEqual(["ageYears"]);
    expect(assignAnswer(updated, "ageYears", "0").unsureFields).toEqual([]);
    expect(profile.unsureFields).toHaveLength(2);
  });

  it("opens a synthetic farmer case from home without losing its answers at sign-in", async () => {
    const user = userEvent.setup();
    renderApp("/", false);
    await user.click(screen.getByRole("link", { name: /GW-2 demo/i }));
    expect(await screen.findByText(/3 of 4 matched/i)).toBeVisible();
    expect(screen.getByText(/6 of 7 expected items listed. Order differed/i)).toBeVisible();
    expect(screen.getByText(/1 of 2 handled as expected/i)).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Open farmer scenario/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /Explore schemes/i })).toBeVisible();
    expect(await screen.findByRole("heading", { name: /Possible matches/i })).toBeVisible();
    const firstMatch = screen.getAllByRole("article")[0];
    await user.click(within(firstMatch).getByRole("link", { name: /PM-KISAN/i }));
    expect(await screen.findByRole("heading", { level: 1, name: /PM-KISAN/i })).toBeVisible();
    await waitFor(() => expect(submitted.farmerCultivableLand).toBe(true));
    expect(submitted.ageYears).toBe(42);
    expect(submitted.parentAnnualIncome).toBeNull();
  });

  it("shows the saved decision without inviting a second confirmation", () => {
    sessionStorage.setItem("nagriksetu_case_v3", JSON.stringify({
      profile: EMPTY_PROFILE,
      conflicts: [{ id: "sample", status: "RESOLVED_CONFIRMED_B", resolvedValue: "₹1,80,000" }],
    }));
    renderApp("/conflicts");
    expect(screen.getByText(/RESOLVED .*SOURCE B CONFIRMED/)).toBeVisible();
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
    expect(screen.queryByText(/Please confirm which/)).not.toBeInTheDocument();
    expect(screen.getByText(/₹1,80,000/)).not.toHaveTextContent("()");
  });

  it("keeps the current profile separate when demonstrating conflicting records", async () => {
    const user = userEvent.setup();
    renderApp("/demo");
    await user.click(screen.getByRole("button", { name: /Open conflicting records scenario/i }));
    expect(await screen.findByRole("heading", { name: /Review conflicting answers/i })).toBeVisible();
    await waitFor(() => expect(submitted.conflict_sample).toBe("income"));
    expect(sessionStorage.getItem("nagriksetu_active_demo_profile_v1")).toBe("2");
    expect(sessionStorage.getItem("nagriksetu_demo_snapshot_1")).not.toContain("NS-DEMO-014");
  });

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

  it("shows catalogue provenance without the appearance and accessibility controls", async () => {
    const user = userEvent.setup();
    renderApp("/sources", false);
    expect(screen.getByRole("heading", { name: /Where the scheme information comes from/i })).toBeVisible();
    expect(screen.getByText(/not a government data feed/i)).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Menu/i }));
    expect(screen.queryByLabelText(/Appearance|Dark mode/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Accessibility settings/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Open Citizen Voice Guide/i })).toBeVisible();
  });

  it("opens the guide without playing and remembers the guide language", async () => {
    const user = userEvent.setup();
    renderApp();
    const launcher = screen.getByRole("button", { name: /Open Citizen Voice Guide/i });
    await user.click(launcher);
    const panel = screen.getByRole("region", { name: /Citizen Voice Guide/i });
    expect(within(panel).getByRole("status")).toHaveTextContent("Ready to play");
    expect(panel.querySelector("audio")).not.toHaveAttribute("autoplay");
    expect(within(panel).getByLabelText("Guidance topic")).toHaveValue("introduction");
    await user.selectOptions(within(panel).getByLabelText("Guide language"), "mr");
    const translatedPanel = screen.getByRole("region", { name: "नागरिक आवाज मार्गदर्शक" });
    await user.selectOptions(within(translatedPanel).getByLabelText("मार्गदर्शनाचा विषय"), "welcome");
    expect(translatedPanel.querySelector("audio")).toHaveAttribute("src", expect.stringContaining("welcome_mr.mp3"));
    await user.selectOptions(within(translatedPanel).getByLabelText("मार्गदर्शनाचा विषय"), "introduction");
    expect(translatedPanel.querySelector("audio")).toHaveAttribute("src", expect.stringContaining("introduction_mr.mp3"));
    expect(translatedPanel.querySelector("audio")).toHaveAttribute("preload", "none");
    await user.click(within(translatedPanel).getByRole("button", { name: "आवाज बंद करा" }));
    expect(translatedPanel.querySelector("audio")?.muted).toBe(true);
    await user.keyboard("{Escape}");
    expect(launcher).toHaveAttribute("aria-expanded", "false");
    await user.click(launcher);
    expect(screen.getByLabelText("मार्गदर्शकाची भाषा")).toHaveValue("mr");
  });

  it("guides a first-time visitor back to the selected scheme after profile creation", async () => {
    const user = userEvent.setup();
    renderApp("/schemes/in-pm-kisan", false);
    const openGuide = () => user.click(screen.getByRole("button", { name: /open citizen voice guide/i }));
    await screen.findByRole("heading", { name: "Start with a profile" });
    await openGuide();
    await user.click(screen.getByRole("button", { name: "Create or reopen a demo profile" }));
    expect(screen.getByLabelText("Starting persona")).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Create profile" }));
    await screen.findByRole("heading", { level: 1, name: /Which schemes can I apply for/i });
    await openGuide();
    const resume = screen.getByRole("link", { name: "Return to your selected scheme" });
    expect(resume).toHaveAttribute("href", "/schemes/in-pm-kisan");
    await user.click(resume);
    expect(screen.getByRole("heading", { name: "Eligibility conditions" })).toBeVisible();
  });

  it("lets the voice guide point to scheme conditions and carry the chosen scheme to readiness", async () => {
    const user = userEvent.setup();
    renderApp("/schemes/in-pm-kisan");
    const openGuide = () => user.click(screen.getByRole("button", { name: /open citizen voice guide/i }));

    await openGuide();
    await user.click(screen.getByRole("button", { name: "Show eligibility conditions" }));
    expect(screen.getByRole("heading", { name: "Eligibility conditions" })).toHaveFocus();

    await openGuide();
    await user.click(screen.getByRole("link", { name: "Open document checklist" }));
    expect(screen.getByLabelText("Selected scheme")).toHaveValue("in-pm-kisan");

    await openGuide();
    await user.click(screen.getByRole("link", { name: "Check application readiness" }));
    expect(screen.getByRole("heading", { name: "Your application readiness" })).toBeVisible();
    expect(screen.getByLabelText("Selected scheme")).toHaveValue("in-pm-kisan");
  });

  it("rotates featured guides by request and links directly to filtered schemes", async () => {
    const user = userEvent.setup();
    renderApp();
    expect(screen.getByRole("heading", { level: 1, name: /Which schemes can I apply for/i })).toBeVisible();
    const stats = screen.getByRole("navigation", { name: /Maharashtra \/ Central/i });
    expect(within(stats).getByRole("link", { name: /22 Total schemes/i })).toHaveAttribute("href", "/schemes");
    expect(within(stats).getByRole("link", { name: /11 Maharashtra schemes/i })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Application guides" })).not.toBeInTheDocument();
    const banner = within(screen.getByRole("region", { name: "Featured schemes and guides" }));
    expect(banner.getByRole("link", { name: "Find schemes for me" })).toHaveAttribute("href", "/profile");
    await user.click(banner.getByRole("button", { name: "Next slide" }));
    expect(banner.getByRole("heading", { level: 1 })).toHaveTextContent("Preparing for college?");
    expect(banner.getByRole("link", { name: "MahaDBT student guide" })).toHaveAttribute("href", "/scholarship-guide");
    await user.keyboard("{ArrowRight}");
    expect(banner.getByRole("heading", { level: 1 })).toHaveTextContent("Support for farmers");
    expect(banner.getByRole("link", { name: "Explore PM-KISAN" })).toHaveAttribute("href", "/schemes/in-pm-kisan");
    expect(banner.queryByRole("link", { name: "MahaDBT student guide" })).not.toBeInTheDocument();
    await user.click(banner.getByRole("button", { name: "Previous slide" }));
    expect(banner.getByRole("heading", { level: 1 })).toHaveTextContent("Preparing for college?");
    await user.click(screen.getByRole("link", { name: /Agriculture & Farmers/i }));
    expect(screen.getByText("2 of 22 schemes")).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "Agriculture & Farmers" })).toBeChecked();
  });

  it("switches browsing tabs and opens department results", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("tab", { name: "By goal" }));
    expect(screen.getByRole("heading", { name: "What would you like help with?" })).toBeVisible();
    const retirement = screen.getByText("Plan for retirement").closest("details");
    expect(retirement).not.toHaveAttribute("open");
    await user.click(screen.getByText("Plan for retirement"));
    expect(retirement).toHaveAttribute("open");
    expect(screen.getByRole("link", { name: /Atal Pension Yojana/i })).toHaveAttribute("href", "/schemes/in-atal-pension");
    await user.click(screen.getByRole("tab", { name: "By department" }));
    const links = within(screen.getByRole("tabpanel")).getAllByRole("link");
    expect(links.length).toBeGreaterThan(5);
    const department = links[0].textContent?.split("schemes")[0] ?? "";
    await user.click(links[0]);
    expect(await screen.findByRole("heading", { name: /Explore schemes/i })).toBeVisible();
    expect(screen.getByText(/Department ·/)).toBeVisible();
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);
    expect(department.length).toBeGreaterThan(0);
  });

  it("changes the language of the homepage and featured slides", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.selectOptions(screen.getByRole("combobox", { name: /Language/i }), "mr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("शासकीय योजना");
    expect(screen.getByRole("region", { name: "निवडक योजना आणि मार्गदर्शिका" })).toBeVisible();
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
    expect(screen.getByText("Manual review required")).toBeVisible();
    await user.click(screen.getByRole("link", { name: /Open checklist/i }));
    expect(await screen.findByRole("heading", { name: /Your document checklist/i })).toBeVisible();
    expect(screen.getByLabelText("Selected scheme")).toHaveValue("in-pm-kisan");
    const scheme = SCHEMES.find((s) => s.slug === "in-pm-kisan")!;
    expect(screen.getAllByLabelText(/Preparation status for/)[0]).toHaveAccessibleName(
      "Preparation status for " + scheme.requiredDocuments.at(-1)!.name,
    );
    await user.click(screen.getByRole("link", { name: /Check readiness/i }));
    expect(await screen.findByText("Manual review required")).toBeVisible();
    expect(screen.getByRole("progressbar", { name: /Document preparation progress/i })).toBeVisible();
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

  it("moves keyboard focus to the requested section without changing the Pages route", async () => {
    const user = userEvent.setup();
    renderApp("/help", false);
    await user.click(screen.getByRole("link", { name: /Skip to main content/i }));
    expect(screen.getByRole("main")).toHaveFocus();
    await user.click(screen.getByRole("link", { name: /FAQs/i }));
    expect(screen.getByRole("region", { name: /Frequently Asked Questions/i })).toHaveFocus();
    expect(window.location.hash).toBe("");
  });

  it("reopens the editable profile step for a scheme-specific answer", async () => {
    const user = userEvent.setup();
    renderApp("/profile/review");
    const row = screen.getByRole("row", { name: /CAP Admission Route/i });
    await user.click(within(row).getByRole("link", { name: /Edit/i }));
    expect(await screen.findByRole("heading", { name: /Household & background details/i })).toBeVisible();
  });
});
