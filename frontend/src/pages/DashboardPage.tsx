import { SmartClarification } from "../components/SmartClarification";
import { PersonalisedSchemes } from "../components/PersonalisedSchemes";
import { EligibilityReplay } from "../components/EligibilityReplay";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  Settings,
  User,
} from "lucide-react";

import { useCaseProfile } from "../app/CaseContext";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import type { LanguageCode } from "../lib/types";
import { extractProfileUnknowns } from "../services/catalogueService";

function formatEventTitle(action: string): string {
  const labels: Record<string, string> = {
    CONFLICT_DETECTED: "Different income information found",
    CONFLICT_TRIGGERED: "Sample conflict loaded",
    CONFLICT_CONFIRM_A: "Confirmed citizen profile value",
    CONFLICT_CONFIRM_B: "Confirmed synthetic record value",
    CONFLICT_CORRECTED_VALUE: "Corrected income saved",
    CONFLICT_KEEP_UNRESOLVED: "Kept conflict for manual review",
    DEMO_PROFILE_LOADED: "Demo profile loaded",
    PROFILE_UPDATED: "Profile Updated",
    DOCUMENTS_CHECKED: "Documents Checked",
  };
  return labels[action] ?? action.replaceAll("_", " ");
}

export function DashboardPage() {
  const {
    language,
    setLanguage,
    profile,
    hasSubmittedProfile,
    hasUnresolvedConflict,
    auditEvents,
    documentStates,
    loadDemoProfile,
    triggerSeededConflict,
    resetProfile,
  } = useCaseProfile();

  const [activeTab, setActiveTab] = useState<"overview" | "settings">("overview");
  const unknowns = extractProfileUnknowns(profile);
  const readyDocCount = Object.values(documentStates).filter((s) => s === "AVAILABLE").length;
  const recentEvents = auditEvents.slice(0, 6);

  return (
    <div className="space-y-4">
      <SmartClarification />
      <EligibilityReplay />
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Dashboard", to: "/dashboard" },
        ]}
      />

      <div className="bg-white border border-[#E2E8F0] rounded-md shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
        {/* Left Navigation Sidebar matching Panel 5 */}
        <aside
          aria-label="Citizen workspace navigation"
          className="lg:col-span-3 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] p-4"
        >
          <nav aria-label="Dashboard sections">
            <ul className="list-none m-0 p-0 space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-sm border-0 text-left cursor-pointer ${
                    activeTab === "overview"
                      ? "bg-[#ECF7F1] text-[#146C3B] font-semibold"
                      : "bg-transparent text-[#334155] hover:bg-white font-medium"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Dashboard</span>
                </button>
              </li>
              <li>
                <Link
                  to={hasSubmittedProfile ? "/profile/review" : "/profile"}
                  className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-white rounded-sm no-underline"
                >
                  <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>My Profile</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/schemes"
                  className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-white rounded-sm no-underline"
                >
                  <BookmarkCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Explore Schemes</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/readiness"
                  className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-white rounded-sm no-underline"
                >
                  <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Application Status</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/documents"
                  className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-white rounded-sm no-underline"
                >
                  <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Document Checklist</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/help"
                  className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-white rounded-sm no-underline"
                >
                  <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Help &amp; Support</span>
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-sm border-0 text-left cursor-pointer ${
                    activeTab === "settings"
                      ? "bg-[#ECF7F1] text-[#146C3B] font-semibold"
                      : "bg-transparent text-[#334155] hover:bg-white font-medium"
                  }`}
                >
                  <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Settings</span>
                </button>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Right Workspace Content */}
        <section className="lg:col-span-9 p-5 sm:p-7 space-y-6">
          {activeTab === "overview" ? (
            <>
              <header className="space-y-1">
                <h1 id="page-title" tabIndex={-1} className="text-2xl font-bold text-[#18344F] m-0">
                  Welcome back!
                </h1>
                <p className="text-sm text-[#5B6875] m-0">
                  Here&apos;s a quick overview of your activity. Demo profiles stay in this tab. Synthetic answers may be sent to the NagrikSetu API for screening.
                </p>
              </header>

              {/* Soft Mint Status Card matching Panel 5 */}
              <div className="bg-[#ECF7F1] border border-[#CFE8D9] rounded-md p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-full bg-[#168447] text-white inline-flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5">
                    <h2 className="text-base font-bold text-[#18344F] m-0">
                      {hasSubmittedProfile
                        ? unknowns.length === 0
                          ? "Your profile is complete"
                          : `Your profile is saved (${unknowns.length} unknown field${unknowns.length === 1 ? "" : "s"} left)`
                        : "Ready to discover schemes"}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#253746] m-0">
                      {hasSubmittedProfile
                        ? `District: ${profile.district || "Not specified"} · Marked ${readyDocCount} document${readyDocCount === 1 ? "" : "s"} ready.`
                        : "Answer a few simple questions to see relevant Maharashtra and Central scheme options."}
                    </p>
                  </div>
                </div>

                <Link
                  to={hasSubmittedProfile ? "/schemes" : "/profile"}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-10 bg-[#168447] hover:bg-[#116B3A] text-white text-sm font-semibold rounded-sm no-underline shrink-0"
                >
                  <span>{hasSubmittedProfile ? "Explore Schemes" : "Find Schemes for Me"}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <PersonalisedSchemes />

              {hasUnresolvedConflict && (
                <AlertBanner
                  variant="warning"
                  title="One record needs your confirmation"
                  action={
                    <Link to="/conflicts" className="text-xs font-semibold text-[#18344F] underline">
                      Review now
                    </Link>
                  }
                >
                  Two household income records differ. Confirm the accurate amount before checking final scheme readiness.
                </AlertBanner>
              )}

              {/* Your Recent Activity Card matching Panel 5 */}
              <div className="border border-[#E2E8F0] rounded-md overflow-hidden bg-white">
                <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#18344F] m-0">Your Recent Activity</h2>
                  <Link
                    to="/conflicts"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#168447] no-underline hover:underline"
                  >
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {recentEvents.length === 0 ? (
                  <p className="p-5 text-sm text-[#5B6875] m-0">
                    No activity recorded in this session yet. Start by exploring schemes or answering the questionnaire.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F5F9]">
                    {recentEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="px-5 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 items-center text-xs sm:text-sm"
                      >
                        <div className="sm:col-span-4 font-medium text-[#5B6875]">
                          {formatEventTitle(evt.action)}
                        </div>
                        <div className="sm:col-span-5 font-semibold text-[#18344F] truncate">
                          {evt.entityLabel}
                          {evt.newValue ? ` · ${evt.newValue}` : ""}
                        </div>
                        <div className="sm:col-span-3 sm:text-right text-xs text-[#5B6875]">
                          {evt.timestampIst}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-6">
              <header className="space-y-1">
                <h1 id="page-title" tabIndex={-1} className="text-2xl font-bold text-[#18344F] m-0">
                  Workspace Settings &amp; Demo Controls
                </h1>
                <p className="text-sm text-[#5B6875] m-0">
                  Adjust display language or manage synthetic demonstration records stored in this browser session.
                </p>
              </header>

              <div className="border border-[#E2E8F0] rounded-md p-5 space-y-4">
                <div>
                  <label htmlFor="dashboard-lang-select" className="block text-sm font-semibold text-[#18344F] mb-1.5">
                    Portal Language
                  </label>
                  <select
                    id="dashboard-lang-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="ns-select w-full max-w-xs px-3"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी</option>
                    <option value="mr">मराठी</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      loadDemoProfile();
                      setActiveTab("overview");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#168447] text-white rounded-sm hover:bg-[#116B3A] cursor-pointer"
                  >
                    <User className="w-4 h-4" aria-hidden="true" />
                    <span>Load Synthetic Demo Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerSeededConflict();
                      setActiveTab("overview");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold border border-[#CBD5E1] bg-white text-[#18344F] rounded-sm hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>Load Sample Conflict</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      resetProfile();
                      setActiveTab("overview");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold border border-red-300 bg-white text-[#B42318] rounded-sm hover:bg-red-50 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Reset Session Answers</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
