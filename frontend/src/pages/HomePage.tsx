import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircle2, FileCheck2, GitCompare, AlertTriangle, Server } from "lucide-react";

import { fetchHealth, formatUtcToIst } from "../lib/api";

export function HomePage() {
  const healthQuery = useQuery({
    queryKey: ["system-health"],
    queryFn: ({ signal }) => fetchHealth(signal),
    retry: 1,
  });

  return (
    <div className="space-y-6">
      {/* Intro & Core Value Panel */}
      <section className="bg-white border border-slate-300 rounded-sm p-6">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] m-0">
            Maharashtra &amp; Selected Central Welfare Schemes · Pre-Application Readiness
          </p>
          <h1 id="page-title" tabIndex={-1} className="text-2xl sm:text-3xl font-bold text-[#0F294A] m-0">
            From Scheme Discovery to Application Readiness
          </h1>
          <p className="text-base text-slate-700 m-0">
            NagrikSetu explains what schemes may match, which deterministic rule criteria pass, fail, or remain
            unknown, what prerequisite documents are required first, and how to resolve conflicting facts before
            visiting an official government portal.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-[#0F294A] text-white rounded-sm hover:bg-[#1E3A5F] no-underline"
            >
              Check schemes for me
            </Link>
            <Link
              to="/schemes"
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-white text-[#0F294A] border border-[#0F294A] rounded-sm hover:bg-slate-100 no-underline"
            >
              Browse schemes
            </Link>
          </div>
        </div>
      </section>

      {/* Three Signature Innovations */}
      <section aria-labelledby="capabilities-heading" className="space-y-3">
        <h2 id="capabilities-heading" className="text-lg font-bold text-[#0F294A] m-0">
          Core Readiness Capabilities
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="bg-white border border-slate-300 rounded-sm p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#0F294A]">
              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold m-0">1. Explainable Eligibility Ledger</h3>
            </div>
            <p className="text-sm text-slate-700 m-0">
              Evaluates dated, source-linked rules deterministically without AI guesswork. Every criterion records
              PASS, FAIL, UNKNOWN, NEEDS EVIDENCE, or MANUAL REVIEW with rule version and official URL.
            </p>
          </article>

          <article className="bg-white border border-slate-300 rounded-sm p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#0F294A]">
              <FileCheck2 className="w-5 h-5 text-[#0F766E] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold m-0">2. Document Dependency Intelligence</h3>
            </div>
            <p className="text-sm text-slate-700 m-0">
              Maps required, conditional, and alternative documents alongside issuing authorities and verified
              prerequisite order so citizens know what certificate to obtain first.
            </p>
          </article>

          <article className="bg-white border border-slate-300 rounded-sm p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#0F294A]">
              <GitCompare className="w-5 h-5 text-[#0F294A] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold m-0">3. Conflict &amp; Uncertainty Resolution</h3>
            </div>
            <p className="text-sm text-slate-700 m-0">
              Flags missing facts instead of assuming false/zero, detects mismatches across synthetic records, displays
              both sources side by side, and logs explicit user review decisions.
            </p>
          </article>
        </div>
      </section>

      {/* Live Backend Connectivity & Architecture Shell Status */}
      <section aria-labelledby="system-status-heading" className="bg-white border border-slate-300 rounded-sm p-5">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-200 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-[#0F294A]" aria-hidden="true" />
            <h2 id="system-status-heading" className="text-base font-semibold text-[#0F294A] m-0">
              Platform Scaffold &amp; API Health Status
            </h2>
          </div>
          <span className="text-xs text-slate-600">Phase 0 Initialization Shell</span>
        </div>

        {healthQuery.isLoading && (
          <p className="text-sm text-slate-600 m-0">Checking backend API health (`/api/health`)…</p>
        )}

        {healthQuery.isError && (
          <div className="flex items-start gap-2 text-sm text-amber-900 bg-amber-50 border border-amber-300 rounded-sm p-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold m-0">Backend API unreachable</p>
              <p className="text-xs mt-1 mb-0">
                Start the FastAPI backend on port 8000 (`uvicorn app.main:app --reload --port 8000`) to connect the
                UI shell to `/api/health`.
              </p>
            </div>
          </div>
        )}

        {healthQuery.data && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">Live backend health check metrics</caption>
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th scope="col" className="py-2 pr-4 font-semibold">Service</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">API Status</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Database</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Offline / No-LLM</th>
                  <th scope="col" className="py-2 font-semibold">Checked (IST)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-2 pr-4 font-mono text-xs">{healthQuery.data.service} v{healthQuery.data.version}</td>
                  <td className="py-2 pr-4">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-sm ${
                        healthQuery.data.status === "ok"
                          ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                          : "bg-amber-100 text-amber-900 border border-amber-300"
                      }`}
                    >
                      {healthQuery.data.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2 pr-4">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-sm ${
                        healthQuery.data.database === "connected"
                          ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                          : "bg-slate-100 text-slate-800 border border-slate-300"
                      }`}
                    >
                      {healthQuery.data.database}
                    </span>
                  </td>
                  <td className="py-2 pr-4 text-xs text-slate-700">
                    {healthQuery.data.ai_enabled ? "LLM paraphrase enabled" : "Deterministic offline mode"}
                  </td>
                  <td className="py-2 text-xs text-slate-700">
                    {formatUtcToIst(healthQuery.data.timestamp_utc)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
