import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { ConflictWorkbench } from "../features/conflicts/ConflictWorkbench";

export function ConflictResolutionPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Profile Review", to: "/profile/review" },
          { label: "Resolve Conflicting Information", to: "/conflicts" },
        ]}
      />

      <h1 id="page-title" tabIndex={-1}>Review conflicting answers</h1>
      <ConflictWorkbench />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Link
          to="/profile/review"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold border border-[#CBD5E1] text-[#18344F] bg-white rounded-sm hover:bg-[#F8FAFC] no-underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </Link>
        <Link
          to="/readiness"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-[#168447] text-white rounded-sm hover:bg-[#116B3A] no-underline"
        >
          <span>Continue to Readiness</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
