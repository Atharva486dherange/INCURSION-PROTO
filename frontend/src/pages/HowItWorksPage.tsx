import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { Breadcrumbs } from "../components/ui/Breadcrumbs";

export function HowItWorksPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "How It Works", to: "/how-it-works" },
        ]}
      />

      <section className="bg-white border border-[#D9E1DD] rounded-xs p-6 space-y-2.5">
        <h1 id="page-title" tabIndex={-1} className="text-2xl font-bold text-[#20283A] m-0">
          How NagrikSetu Bridges Discovery to Application Readiness
        </h1>
        <p className="text-sm text-[#253746] max-w-3xl m-0">
          Discovery portals show scheme names, leaving citizens to decipher rule circulars, discover certificate
          prerequisites late, and resolve contradictory records manually. NagrikSetu makes pre-application readiness
          transparent and deterministic.
        </p>
      </section>

      <section aria-labelledby="comparison-heading" className="space-y-3">
        <h2 id="comparison-heading" className="text-base font-bold text-[#20283A] m-0">
          Baseline Discovery vs. NagrikSetu Readiness Workflow
        </h2>
        <div className="ns-table-wrapper" tabIndex={0} role="region" aria-labelledby="comparison-heading">
          <table className="text-sm">
            <thead>
              <tr className="bg-[#EEF2F5] border-b border-[#D9E1DD] text-xs uppercase text-[#69737D]">
                <th scope="col" className="py-2.5 px-4 font-semibold">Pre-Application Stage</th>
                <th scope="col" className="py-2.5 px-4 font-semibold">Typical Fragmented Experience</th>
                <th scope="col" className="py-2.5 px-4 font-semibold">NagrikSetu Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E1DD]">
              <tr>
                <th scope="row" className="py-3 px-4 font-semibold text-[#20283A]">
                  Uncertain or Missing Fields
                </th>
                <td className="py-3 px-4 text-[#69737D]">Forces guesses or treats blanks as false/zero.</td>
                <td className="py-3 px-4 text-[#253746]">
                  Explicitly supports &ldquo;I don&apos;t know&rdquo; and preserves UNKNOWN with follow-ups.
                </td>
              </tr>
              <tr>
                <th scope="row" className="py-3 px-4 font-semibold text-[#20283A]">
                  Explainable Eligibility Ledger
                </th>
                <td className="py-3 px-4 text-[#69737D]">Opaque percentage scores or generic descriptions.</td>
                <td className="py-3 px-4 text-[#253746]">
                  Criterion-level PASS / FAIL / UNKNOWN / NEEDS EVIDENCE with rule version and source trace.
                </td>
              </tr>
              <tr>
                <th scope="row" className="py-3 px-4 font-semibold text-[#20283A]">
                  Document Dependency Intelligence
                </th>
                <td className="py-3 px-4 text-[#69737D]">Unordered document checklists without prerequisites.</td>
                <td className="py-3 px-4 text-[#253746]">
                  Directed prerequisite map showing issuing authorities, verified edges, and action sequence.
                </td>
              </tr>
              <tr>
                <th scope="row" className="py-3 px-4 font-semibold text-[#20283A]">
                  Conflict &amp; Uncertainty Resolution
                </th>
                <td className="py-3 px-4 text-[#69737D]">Silently overwrites prior values without audit log.</td>
                <td className="py-3 px-4 text-[#253746]">
                  Displays both sources side by side and logs explicit user confirmation decisions.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#20283A] text-white rounded-xs hover:bg-[#141A27] no-underline"
        >
          <span>Start Citizen Questionnaire</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          to="/conflicts"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold border border-[#9FB0BE] text-[#20283A] bg-white rounded-xs hover:bg-[#F6F8F7] no-underline"
        >
          <span>Open Conflict Workbench</span>
        </Link>
      </div>
    </div>
  );
}
