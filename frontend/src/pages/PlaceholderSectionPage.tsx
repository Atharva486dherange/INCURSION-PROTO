import { Link } from "react-router-dom";

interface PlaceholderSectionPageProps {
  title: string;
  phaseLabel: string;
  summary: string;
}

export function PlaceholderSectionPage({ title, phaseLabel, summary }: PlaceholderSectionPageProps) {
  return (
    <section className="bg-white border border-slate-300 rounded-sm p-6 space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] m-0">{phaseLabel}</p>
      <h1 id="page-title" tabIndex={-1} className="text-2xl font-bold text-[#0F294A] m-0">
        {title}
      </h1>
      <p className="text-sm text-slate-700 max-w-2xl m-0">{summary}</p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center px-3.5 py-2 text-sm font-medium border border-slate-300 rounded-sm text-[#0F294A] bg-white hover:bg-slate-50 no-underline"
        >
          Return to Home
        </Link>
      </div>
    </section>
  );
}
