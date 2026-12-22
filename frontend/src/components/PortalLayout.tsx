import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X, ShieldAlert } from "lucide-react";

interface PortalLayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/profile", label: "Check Schemes", end: false },
  { to: "/schemes", label: "Browse Catalogue", end: false },
  { to: "/how-it-works", label: "How It Works", end: false },
  { to: "/help", label: "Help", end: false },
] as const;

export function PortalLayout({ children }: PortalLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Prototype non-affiliation notice */}
      <div className="bg-[#0F294A] text-slate-100 border-b border-slate-700 text-xs">
        <div className="max-w-6xl mx-auto px-4 py-1.5 flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 m-0">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
            <span>
              Independent pre-application readiness prototype (INCURSION 2027 · GW-2). Not an official government portal.
            </span>
          </p>
          <span className="hidden sm:inline text-slate-300 whitespace-nowrap">
            Synthetic demo data only
          </span>
        </div>
      </div>

      {/* Primary civic portal header */}
      <header className="bg-white border-b border-slate-300">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <NavLink
              to="/"
              className="flex items-baseline gap-2 no-underline text-[#0F294A] focus-visible:rounded"
            >
              <span className="inline-block w-2.5 h-6 bg-[#0F766E] rounded-xs shrink-0 self-center" aria-hidden="true" />
              <span className="text-xl font-bold tracking-tight">NagrikSetu</span>
              <span className="hidden md:inline text-xs font-medium text-slate-600 border-l border-slate-300 pl-2">
                Scheme Discovery to Benefit Readiness
              </span>
            </NavLink>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="language-select" className="sr-only">
              Display language
            </label>
            <select
              id="language-select"
              defaultValue="en"
              className="text-xs border border-slate-300 bg-white text-slate-800 rounded px-2 py-1.5"
              aria-label="Display language"
            >
              <option value="en">English</option>
              <option value="mr" disabled>
                Marathi (Planned)
              </option>
              <option value="hi" disabled>
                Hindi (Planned)
              </option>
            </select>

            <button
              type="button"
              className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-slate-300 rounded text-sm font-medium text-[#0F294A] bg-white hover:bg-slate-100"
              aria-expanded={mobileMenuOpen}
              aria-controls="primary-navigation-list"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Navigation bar */}
        <nav aria-label="Primary" className="border-t border-slate-200 bg-slate-50/70">
          <div className="max-w-6xl mx-auto px-4">
            <ul
              id="primary-navigation-list"
              className={`${
                mobileMenuOpen ? "flex" : "hidden"
              } md:flex flex-col md:flex-row md:items-center gap-1 py-2 md:py-0 list-none m-0 p-0`}
            >
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block px-3 py-2.5 text-sm font-medium border-b-2 transition-colors no-underline ${
                        isActive
                          ? "border-[#0F766E] text-[#0F294A] bg-white md:bg-transparent font-semibold"
                          : "border-transparent text-slate-700 hover:text-[#0F294A] hover:border-slate-300"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      {/* Main page content */}
      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {children}
      </main>

      {/* Civic portal footer */}
      <footer className="bg-white border-t border-slate-300 mt-10">
        <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600">
          <div>
            <h2 className="text-sm font-semibold text-[#0F294A] mb-1.5">Official Source Policy</h2>
            <p className="m-0">
              Every eligibility rule and document prerequisite cites a dated government source or official department
              portal. Unverified rule packs surface as Manual Review.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#0F294A] mb-1.5">Privacy &amp; Synthetic Data</h2>
            <p className="m-0">
              This prototype does not collect Aadhaar numbers, PAN, bank account numbers, OTPs, passwords, or real
              certificates. Use synthetic citizen cases only.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#0F294A] mb-1.5">Non-Approval Notice</h2>
            <p className="m-0">
              NagrikSetu is an independent informational readiness guide (INCURSION 2027 · GW-2). Official department
              rules, document verification, and benefit decisions prevail.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
