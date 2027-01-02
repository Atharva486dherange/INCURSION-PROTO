import { EligibilityReplay } from "../components/EligibilityReplay";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Edit3, HelpCircle } from "lucide-react";

import { useCaseProfile } from "../app/CaseContext";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { JourneyProgress } from "../components/ui/JourneyProgress";
import { SectionLink } from "../components/ui/SectionLink";
import { ConflictWorkbench } from "../features/conflicts/ConflictWorkbench";
import { extractProfileUnknowns, extractProfileWarnings } from "../services/catalogueService";

function formatTriState(val: "yes" | "no" | "unknown"): string {
  if (val === "yes") return "Yes";
  if (val === "no") return "No";
  return "Unknown / not sure";
}

function formatEvidenceState(val: string): string {
  const map: Record<string, string> = {
    AVAILABLE: "Available",
    IN_PROGRESS: "In progress",
    NOT_AVAILABLE: "Not available",
    NOT_REQUESTED: "Not requested",
    NEED_HELP: "Need help",
    unknown: "Unknown / not checked",
  };
  return map[val] ?? val;
}

export function ProfileReviewPage() {
  const navigate = useNavigate();
  const { profile, setProfile, hasUnresolvedConflict } = useCaseProfile();

  const unknowns = extractProfileUnknowns(profile);
  const warnings = extractProfileWarnings(profile);

  const summaryRows = [
    {
      section: "Basic",
      step: 1,
      field: "Applicant age",
      value:
        profile.ageUnknown || profile.ageYears === null
          ? "Unknown (not assumed)"
          : `${profile.ageYears} years`,
      isUnknown: profile.ageUnknown || profile.ageYears === null,
    },
    {
      section: "Basic",
      step: 1,
      field: "State & district",
      value:
        profile.state === "unknown"
          ? "Unknown"
          : `${profile.state} / ${
              profile.districtUnknown || !profile.district ? "District unknown" : profile.district
            }`,
      isUnknown: profile.state === "unknown" || profile.districtUnknown || !profile.district,
    },
    {
      section: "Basic",
      step: 1,
      field: "Rural / urban residence",
      value:
        profile.residenceType === "unknown"
          ? "Unknown"
          : profile.residenceType === "urban"
            ? "Urban"
            : "Rural",
      isUnknown: profile.residenceType === "unknown",
    },
    {
      section: "Socioeconomic",
      step: 2,
      field: "Occupation",
      value: profile.occupationUnknown || !profile.occupation ? "Unknown" : profile.occupation,
      isUnknown: profile.occupationUnknown || !profile.occupation,
    },
    {
      section: "Socioeconomic",
      step: 2,
      field: "Social category",
      value: profile.categoryUnknown || !profile.categoryGroup ? "Unknown" : profile.categoryGroup,
      isUnknown: profile.categoryUnknown || !profile.categoryGroup,
    },
    {
      section: "Socioeconomic",
      step: 2,
      field: "Annual household income",
      value:
        profile.incomeUnknown || profile.annualHouseholdIncome === null
          ? "Unknown (never defaulted to ₹0)"
          : `₹${profile.annualHouseholdIncome.toLocaleString("en-IN")}`,
      isUnknown: profile.incomeUnknown || profile.annualHouseholdIncome === null,
    },
    {
      section: "Socioeconomic",
      step: 2,
      field: "Eligible active bank account",
      value: formatTriState(profile.hasEligibleBankAccount),
      isUnknown: profile.hasEligibleBankAccount === "unknown",
    },
    {
      section: "Socioeconomic",
      step: 2,
      field: "Cultivable land (farmer family)",
      value: formatTriState(profile.farmerCultivableLand),
      isUnknown: profile.farmerCultivableLand === "unknown",
    },
    {
      section: "Socioeconomic",
      step: 2,
      field: "Income-tax payer in household",
      value: formatTriState(profile.incomeTaxPayerInHousehold),
      isUnknown: profile.incomeTaxPayerInHousehold === "unknown",
    },
    {
      section: "Scheme-Specific",
      step: 2,
      field: "Education checks (SSC / MH institution / professional)",
      value: `SSC: ${formatTriState(profile.sscPassed)} · MH Inst: ${formatTriState(
        profile.institutionInMaharashtra
      )} · Prof: ${formatTriState(profile.professionalCourse)}`,
      isUnknown:
        profile.sscPassed === "unknown" ||
        profile.institutionInMaharashtra === "unknown" ||
        profile.professionalCourse === "unknown",
    },
    {
      section: "Scheme-Specific",
      step: 2,
      field: "CAP admission route",
      value:
        profile.professionalCourse === "no"
          ? "Not applicable (non-professional course)"
          : formatTriState(profile.admittedThroughCap),
      isUnknown: profile.professionalCourse !== "no" && profile.admittedThroughCap === "unknown",
    },
    {
      section: "Scheme-Specific",
      step: 2,
      field: "Income certificate availability",
      value: formatEvidenceState(profile.incomeCertificateStatus),
      isUnknown: profile.incomeCertificateStatus === "unknown",
    },
  ];

  function handleContinueToDiscovery() {
    setProfile(profile, true);
    navigate("/schemes");
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Citizen profile", to: "/profile" },
          { label: "Profile review", to: "/profile/review" },
        ]}
      />

      <div className="space-y-1">
        <h1 id="page-title" tabIndex={-1} className="text-[#20283A] m-0">
          Review your answers
        </h1>
        <p className="text-sm text-[#69737D] m-0">
          Check your answers and review any flagged differences before exploring scheme information.
        </p>
      </div>

      <div className="max-w-3xl mx-auto bg-white border border-[#D9E1DD] rounded-sm px-4 sm:px-8 py-5">
        <JourneyProgress currentStep={3} labels={["Basic info", "Your profile", "Review"]} />
      </div>

      {hasUnresolvedConflict && (
        <AlertBanner
          variant="warning"
          title="One answer needs review"
          action={
            <SectionLink id="conflict-resolution-section" className="text-action font-semibold text-[#20283A] underline">
              Jump to conflict workbench
            </SectionLink>
          }
        >
          Two household income figures differ. Review them before relying on an income related scheme result.
        </AlertBanner>
      )}

      {warnings.length > 0 && (
        <section aria-labelledby="warnings-heading" className="space-y-2">
          <h2 id="warnings-heading" className="text-[#20283A] m-0">
            A few things to check
          </h2>
          <div className="space-y-2">
            {warnings.map((w) => (
              <AlertBanner
                key={w.id}
                variant={w.severity}
                title={w.title}
                action={
                  w.step ? (
                    <Link to={`/profile?step=${w.step}`} className="text-action font-semibold text-[#20283A] underline">
                      Edit step {w.step}
                    </Link>
                  ) : undefined
                }
              >
                {w.detail}
              </AlertBanner>
            ))}
          </div>
        </section>
      )}

      {/* Unknown / Unanswered Fields */}
      <section aria-labelledby="unknowns-heading" className="bg-white border border-[#D9E1DD] rounded-xs p-5 space-y-3">
        <div className="flex items-center gap-2 border-b border-[#D9E1DD] pb-2">
          <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <h2 id="unknowns-heading" className="text-[#20283A] m-0">
            Answers you can still add ({unknowns.length})
          </h2>
        </div>

        {unknowns.length === 0 ? (
          <p className="text-sm text-[#168447] m-0">All tracked profile fields have explicit answers.</p>
        ) : (
          <ul className="divide-y divide-[#D9E1DD] list-none m-0 p-0">
            {unknowns.map((item) => (
              <li key={item.fieldKey} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <span className="font-semibold text-[#20283A]">{item.label}</span>
                  <span className="ml-2 text-sm px-2 py-0.5 bg-amber-50 text-amber-950 border border-amber-400 rounded-xs font-semibold">
                    Not sure yet
                  </span>
                  <p className="text-sm text-[#69737D] mt-1 mb-0">{item.impactNote}</p>
                </div>
                <Link
                  to={`/profile?step=${item.step}`}
                  className="inline-flex items-center gap-1 text-action font-semibold text-[#20283A] underline shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Update in Step {item.step}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Entered Information Table */}
      <section aria-labelledby="entered-info-heading" className="space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 id="entered-info-heading" className="text-[#20283A] m-0">
            Your answers
          </h2>
          <Link to="/profile?step=1" className="text-action font-semibold text-[#20283A] underline">
            Edit from step 1
          </Link>
        </div>

        <div className="ns-table-wrapper" tabIndex={0} role="region" aria-labelledby="entered-info-heading">
          <table className="text-sm">
            <thead>
              <tr className="bg-[#EEF2F5] border-b border-[#D9E1DD] text-sm text-[#45576C]">
                <th scope="col" className="py-2.5 px-3 font-semibold">Section</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Field</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Recorded value</th>
                <th scope="col" className="py-2.5 px-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E1DD]">
              {summaryRows.map((row) => (
                <tr key={row.field} className={row.isUnknown ? "bg-amber-50/30" : ""}>
                  <td className="py-2.5 px-3 text-sm text-[#69737D]">{row.section}</td>
                  <th scope="row" className="py-2.5 px-3 font-semibold text-[#20283A]">
                    {row.field}
                  </th>
                  <td className="py-2.5 px-3 text-[#253746]">
                    {row.isUnknown ? (
                      <span className="font-medium text-amber-950">{row.value}</span>
                    ) : (
                      row.value
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <Link
                      to={`/profile?step=${row.step}`}
                      className="inline-flex items-center gap-1 text-action font-semibold text-[#20283A] underline"
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Innovation C: Functional Conflict & Uncertainty Resolution Workbench */}
      <section id="conflict-resolution-section" tabIndex={-1} className="pt-2 border-t border-[#D9E1DD]">
        <ConflictWorkbench />
      </section>

      <EligibilityReplay />

      {/* Navigation controls */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/profile?step=2"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-action font-semibold border border-[#CBD5E1] text-[#18344F] bg-white rounded-sm hover:bg-[#F8FAFC] no-underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </Link>

        <button
          type="button"
          id="finder-results"
          onClick={handleContinueToDiscovery}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#168447] text-white rounded-sm hover:bg-[#116B3A] cursor-pointer"
        >
          <span>Find schemes</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
