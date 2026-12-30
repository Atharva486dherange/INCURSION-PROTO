import catalogue from "../../../backend/app/catalogue.json";
import type { ServerEvaluation } from "../lib/api";
import type {
  CaseConflictRecord,
  CitizenProfileInput,
  ProfileUnknownItem,
  ProfileWarningItem,
  SchemeCategory,
  SchemeDetail,
  SchemeDiscoveryItem,
  SchemeFilterParams,
  Applicability,
} from "../lib/types";

export const MAHARASHTRA_DISTRICTS = [
  "Ahilyanagar", "Akola", "Amravati", "Beed", "Bhandara", "Buldhana", "Chandrapur",
  "Chhatrapati Sambhajinagar", "Dharashiv", "Dhule", "Gadchiroli", "Gondia", "Hingoli",
  "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur",
  "Nanded", "Nandurbar", "Nashik", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri",
  "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal",
] as const;

export const OCCUPATION_OPTIONS = [
  "Student",
  "Farmer / Cultivator",
  "Salaried / Private Sector",
  "Self-Employed / Micro-Enterprise",
  "Homemaker / Caregiver",
  "Unemployed / Seeking Work",
  "Construction worker",
  "Unorganised worker",
  "Retired",
  "Other",
] as const;

export const CATEGORY_OPTIONS = [
  "General",
  "SC",
  "ST",
  "OBC / VJNT / SBC",
  "Neo-Buddhist",
  "EWS",
] as const;

export const EMPTY_PROFILE: CitizenProfileInput = {
  caseRef: "NS-DRAFT-001",
  actorMode: "CITIZEN",
  consentFlag: true,
  ageYears: null,
  ageUnknown: false,
  state: "Maharashtra",
  district: "",
  districtUnknown: false,
  residenceType: "unknown",
  occupation: "",
  occupationUnknown: false,
  annualHouseholdIncome: null,
  incomeUnknown: false,
  categoryGroup: "",
  categoryUnknown: false,
  hasEligibleBankAccount: "unknown",
  farmerCultivableLand: "unknown",
  incomeTaxPayerInHousehold: "unknown",
  answers: {},
  parentAnnualIncome: null,
  currentlyEnrolledPostMatric: "unknown",
  sscPassed: "unknown",
  institutionInMaharashtra: "unknown",
  professionalCourse: "unknown",
  admittedThroughCap: "unknown",
  incomeCertificateStatus: "unknown",
};

/** Controlled synthetic profile matching Section 14.1 of the NagrikSetu Build Blueprint. */
export const SYNTHETIC_DEMO_PROFILE: CitizenProfileInput = {
  caseRef: "NS-DEMO-001",
  actorMode: "CITIZEN",
  consentFlag: true,
  ageYears: 28,
  ageUnknown: false,
  state: "Maharashtra",
  district: "Pune",
  districtUnknown: false,
  residenceType: "urban",
  occupation: "Student",
  occupationUnknown: false,
  annualHouseholdIncome: 310000,
  incomeUnknown: false,
  categoryGroup: "SC",
  categoryUnknown: false,
  hasEligibleBankAccount: "yes",
  farmerCultivableLand: "no",
  incomeTaxPayerInHousehold: "no",
  answers: {},
  parentAnnualIncome: null,
  currentlyEnrolledPostMatric: "yes",
  sscPassed: "yes",
  institutionInMaharashtra: "yes",
  professionalCourse: "yes",
  admittedThroughCap: "unknown",
  incomeCertificateStatus: "NOT_AVAILABLE",
};

/** Controlled synthetic conflict case matching Appendix B3 (NS-DEMO-014). */
export function createSeededConflict(caseRef = "NS-DEMO-014", profileIncome?: number | null): CaseConflictRecord {
  const userIncome = profileIncome ?? 120000;
  return {
    id: "conflict-income-014",
    caseRef,
    fieldPath: "household.annual_income",
    fieldLabel: "Annual Household Income",
    valueA: `₹${userIncome.toLocaleString("en-IN")}`,
    rawA: userIncome,
    sourceA: "citizen_profile (Self-declared)",
    sourceADate: "2026-12-22 10:15 IST",
    valueB: "₹1,80,000",
    rawB: 180000,
    sourceB: "synthetic_income_certificate_record",
    sourceBDate: "2026-11-04 14:30 IST",
    status: "UNRESOLVED",
    clarificationPrompt:
      "Your entered household income differs from the attached synthetic income certificate record. NagrikSetu will not auto-select a value. Confirm which figure is accurate, enter a corrected amount, or mark for manual review.",
    affectedRuleCodes: ["PARENT_INCOME_ABOVE_250000", "INCOME_MAX_250000"],
  };
}

export const SCHEMES = catalogue as SchemeDetail[];
export const DOCUMENT_IDS = new Set(SCHEMES.flatMap((scheme) => scheme.requiredDocuments.map((doc) => doc.id)));
export const EMPTY_FILTERS: SchemeFilterParams = { q: "", jurisdiction: "ALL", category: "ALL", status: "ALL" };
export const TOPICS: SchemeCategory[] = [
  "Agriculture & Farmers", "Education & Scholarships", "Women & Child Welfare", "Skill & Livelihood",
  "Pensions & Social Security", "Health & Wellness", "Banking & Insurance", "Housing & Energy",
];

export function extractProfileUnknowns(profile: CitizenProfileInput): ProfileUnknownItem[] {
  const items: ProfileUnknownItem[] = [];

  if (profile.ageUnknown || profile.ageYears === null) {
    items.push({
      fieldKey: "ageYears",
      label: "Applicant Age",
      step: 1,
      impactNote: "Some age-based scheme conditions cannot be checked yet.",
    });
  }
  if (profile.state === "unknown") {
    items.push({
      fieldKey: "state",
      label: "State of Residence",
      step: 1,
      impactNote: "Location-based scheme information needs your state.",
    });
  }
  if (profile.districtUnknown || !profile.district.trim()) {
    items.push({
      fieldKey: "district",
      label: "District",
      step: 1,
      impactNote: "Some local options need your district.",
    });
  }
  if (profile.residenceType === "unknown") {
    items.push({
      fieldKey: "residenceType",
      label: "Rural / Urban Residence",
      step: 1,
      impactNote: "Some options depend on whether you live in a rural or urban area.",
    });
  }
  if (profile.occupationUnknown || !profile.occupation.trim()) {
    items.push({
      fieldKey: "occupation",
      label: "Primary Occupation",
      step: 2,
      impactNote: "Your occupation may help narrow the scheme information.",
    });
  }
  if (profile.incomeUnknown || profile.annualHouseholdIncome === null) {
    items.push({
      fieldKey: "annualHouseholdIncome",
      label: "Annual Household Income",
      step: 2,
      impactNote: "Some schemes ask about household income. Add an estimate if you know it.",
    });
  }
  if (profile.categoryUnknown || !profile.categoryGroup.trim()) {
    items.push({
      fieldKey: "categoryGroup",
      label: "Social Category",
      step: 2,
      impactNote: "Some education support depends on social category.",
    });
  }
  if (profile.hasEligibleBankAccount === "unknown") {
    items.push({
      fieldKey: "hasEligibleBankAccount",
      label: "Eligible Active Bank Account",
      step: 2,
      impactNote: "Some payment schemes ask whether you have an eligible active bank account.",
    });
  }
  if (profile.professionalCourse === "yes" && profile.admittedThroughCap === "unknown") {
    items.push({
      fieldKey: "admittedThroughCap",
      label: "CAP Admission Route",
      step: 3,
      impactNote: "Some student schemes may ask how you were admitted.",
    });
  }
  if (profile.occupation === "Student" && (profile.incomeCertificateStatus === "unknown" || profile.incomeCertificateStatus === "NOT_AVAILABLE")) {
    items.push({
      fieldKey: "incomeCertificateStatus",
      label: "Income Certificate Availability",
      step: 3,
      impactNote: "Some income conditions need documentary proof.",
    });
  }
  return items;
}

export function extractProfileWarnings(profile: CitizenProfileInput): ProfileWarningItem[] {
  const warnings: ProfileWarningItem[] = [];

  if (!profile.consentFlag) {
    warnings.push({
      id: "consent-missing",
      severity: "warning",
      title: "Please confirm these answers are okay to use",
      detail: "Confirm that the profile uses sample information or details entered with the applicant's consent.",
      step: 1,
    });
  }

  if (profile.state === "Other") {
    warnings.push({
      id: "non-mh-state",
      severity: "info",
      title: "You selected a state outside Maharashtra",
      detail: "Some Maharashtra-only schemes may not apply. Central scheme information can still be reviewed.",
      step: 1,
    });
  }

  if (
    !profile.incomeUnknown &&
    profile.annualHouseholdIncome !== null &&
    (profile.incomeCertificateStatus === "NOT_AVAILABLE" || profile.incomeCertificateStatus === "unknown")
  ) {
    warnings.push({
      id: "income-proof-unconfirmed",
      severity: "warning",
      title: "Income proof has not been confirmed",
      detail: "Some income conditions may need a certificate even when you have entered an estimate.",
      step: 3,
    });
  }

  return warnings;
}

function displayFact(value: string | boolean | number | null | undefined): string {
  if (value === undefined || value === null) return "Not provided";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function normalizedSearch(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

const topicKeywords: Record<SchemeCategory, string> = {
  "Agriculture & Farmers": "किसान शेतकरी शेती कृषि जमीन खेती",
  "Education & Scholarships": "student विद्यार्थी छात्र शिक्षण छात्रवृत्ति शिष्यवृत्ती फी शिक्षा",
  "Women & Child Welfare": "महिला महिलाएँ girl बच्ची मुलगी",
  "Skill & Livelihood": "workers jobs training कौशल्य कौशल प्रशिक्षण रोजगार",
  "Pensions & Social Security": "retirement pension पेन्शन पेंशन निवृत्ती",
  "Health & Wellness": "health healthcare स्वास्थ्य आरोग्य",
  "Banking & Insurance": "बँक बैंक विमा बीमा",
  "Housing & Energy": "घर आवास ऊर्जा",
};

const aliases = new Map(["in-pm-kisan", "mh-majhi-ladki-bahin", "mh-post-matric-freeship-sc"]
  .map((slug) => [slug + "-demo", slug]));

export function answerFor(profile: CitizenProfileInput, field: string) {
  if (field === "ageYears") return profile.ageUnknown ? null : profile.ageYears;
  if (field === "categoryGroup") return profile.categoryUnknown ? null : profile.categoryGroup || null;
  if (field === "annualHouseholdIncome") return profile.incomeUnknown ? null : profile.annualHouseholdIncome;
  if (!Object.hasOwn(profile, field)) return profile.answers[field] ?? null;
  const raw = profile[field as keyof CitizenProfileInput];
  if (raw === "unknown") return null;
  if (raw === "yes" || raw === "no") return raw === "yes";
  return typeof raw === "object" ? null : raw;
}

// Reveal relevant questions and document prompts. Eligibility decisions come from FastAPI.
export function appliesTo(condition: Applicability | undefined, profile: CitizenProfileInput) {
  if (!condition) return true;
  const value = answerFor(profile, condition.field);
  if (value == null) return null;
  if (condition.operator === "in") return Array.isArray(condition.value) && condition.value.includes(String(value));
  if (condition.operator === "eq") return condition.value === value;
  return value === (condition.operator === "is_true");
}

export function documentPlan(scheme: SchemeDetail, profile: CitizenProfileInput, evaluation?: ServerEvaluation) {
  const documents = evaluation
    ? evaluation.ordered_documents.flatMap((id) => {
        const doc = scheme.requiredDocuments.find((item) => item.id === id);
        return doc ? [doc] : [];
      })
    : scheme.requiredDocuments;
  return documents.flatMap((item) => {
    const applies = appliesTo(item.appliesWhen, profile);
    if (!evaluation && applies === false) return [];
    const conditional = evaluation?.conditional_documents?.includes(item.id) ?? (applies === null);
    return [{ ...item, conditional }];
  });
}

export const catalogueService = {
  listSchemes(filters: SchemeFilterParams = EMPTY_FILTERS, evaluations: Record<string, ServerEvaluation> = {}): SchemeDiscoveryItem[] {
    const terms = normalizedSearch(filters.q).split(" ").filter(Boolean);
    return SCHEMES.map((scheme) => {
      const evaluated = evaluations[scheme.slug];
      return {
        ...scheme,
        candidateStatus: evaluated?.candidate_status ?? "MORE_INFORMATION_REQUIRED",
        statusReason: evaluated?.reason ?? "Check the conditions against your answers.",
        matchedInputsCount: evaluated?.results.filter((r) => r.status === "PASS" || r.status === "NEEDS_EVIDENCE").length ?? 0,
        unknownInputsCount: evaluated?.results.filter((r) => r.status === "UNKNOWN").length ?? 0,
      };
    }).filter((item) => {
      if (filters.jurisdiction !== "ALL" && item.jurisdiction !== filters.jurisdiction) return false;
      if (filters.category !== "ALL" && item.category !== filters.category) return false;
      if (filters.status !== "ALL" && item.candidateStatus !== filters.status) return false;
      if (!terms.length) return true;
      const text = normalizedSearch([
        item.name, item.department, item.category, item.jurisdiction, item.shortDescription,
        item.keywords, topicKeywords[item.category],
      ].join(" "));
      return terms.every((term) => text.includes(term));
    });
  },

  getSchemeBySlug(slug: string, evaluations: Record<string, ServerEvaluation> = {}) {
    const scheme = SCHEMES.find((item) => item.slug === (aliases.get(slug) ?? slug));
    if (!scheme) return null;
    const evaluation = evaluations[scheme.slug];
    return {
      ...scheme,
      eligibilityCriteria: scheme.eligibilityCriteria.map((criterion) => {
        const row = evaluation?.results.find((result) => result.code === criterion.code);
        return {
          ...criterion,
          ruleVersion: scheme.versionLabel,
          sourceUrl: scheme.sourceReferences.find((s) => s.sourceId === criterion.sourceRef)?.officialUrl,
          suppliedFactDisplay: row ? displayFact(row.input_snapshot[criterion.fieldKey]) : undefined,
          previewStatus: row?.status,
          previewReason: row?.explanation,
        };
      }),
      candidateStatus: evaluation?.candidate_status ?? "MORE_INFORMATION_REQUIRED",
      statusReason: evaluation?.reason ?? "Check the conditions against your answers.",
    };
  },

  getCategories: () => TOPICS,
  getTotalSchemeCount: () => SCHEMES.length,
};
