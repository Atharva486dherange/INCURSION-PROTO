import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { AppRoutes } from "../app/App";

function renderWithProviders(initialRoute = "/") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("NagrikSetu Application Shell", () => {
  it("renders civic portal header, non-affiliation notice, and core capabilities", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          status: "degraded",
          service: "nagriksetu-api",
          version: "0.1.0",
          database: "disconnected",
          ai_enabled: false,
          timestamp_utc: "2026-12-22T18:30:00Z",
          notice: "Independent prototype",
        }),
      })
    );

    renderWithProviders("/");

    expect(screen.getByText("NagrikSetu")).toBeInTheDocument();
    expect(screen.getByText(/Not an official government portal/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: /From Scheme Discovery to Application Readiness/i })).toBeInTheDocument();
    expect(screen.getByText(/1\. Explainable Eligibility Ledger/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Document Dependency Intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Conflict & Uncertainty Resolution/i)).toBeInTheDocument();

    expect(await screen.findByText(/nagriksetu-api v0\.1\.0/i)).toBeInTheDocument();
    expect(screen.getByText(/Deterministic offline mode/i)).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
