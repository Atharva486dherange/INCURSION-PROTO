export type LanguageCode = "en" | "mr" | "hi";

export interface HealthResponse {
  status: "ok" | "degraded";
  service: string;
  version: string;
  database: "connected" | "disconnected";
  ai_enabled: boolean;
  timestamp_utc: string;
  notice: string;
}

export type TriStateAnswer = "yes" | "no" | "unknown";

export type VerificationStatus = "DRAFT" | "NEEDS_REVIEW" | "VERIFIED" | "SUPERSEDED" | "DEMO_ONLY";

export type CandidateMatchStatus =
  | "POTENTIAL_MATCH"
  | "MORE_INFORMATION_REQUIRED"
  | "NOT_A_MATCH_BASED_ON_KNOWN_FACTS"
  | "MANUAL_REVIEW";

export type RuleStatus =
  | "PASS"
  | "FAIL"
  | "UNKNOWN"
  | "NEEDS_EVIDENCE"
  | "MANUAL_REVIEW"
  | "NOT_APPLICABLE";

export type EvidenceState =
  | "NOT_REQUESTED"
  | "AVAILABLE"
  | "NOT_AVAILABLE"
  | "IN_PROGRESS"
  | "NEED_HELP";

export type Jurisdiction = "Maharashtra" | "Central";

export type SchemeCategory =
  | "Education & Scholarships"
  | "Agriculture & Farmers"
  | "Women & Child Welfare"
  | "Skill & Livelihood"
  | "Banking & Insurance"
  | "Pensions & Social Security"
  | "Housing & Energy"
  | "Health & Wellness";

export interface CitizenProfileInput {
  caseRef: string;
  actorMode: "CITIZEN" | "FAMILY_HELPER" | "CSC_OPERATOR";
  consentFlag: boolean;

  // Section A: Basic Information
  ageYears: number | null;
  ageUnknown: boolean;
  state: "Maharashtra" | "Other" | "unknown";
  district: string;
  districtUnknown: boolean;
  residenceType: "rural" | "urban" | "unknown";

  // Section B: Socioeconomic Information
  occupation: string;
  occupationUnknown: boolean;
  annualHouseholdIncome: number | null;
  incomeUnknown: boolean;
  categoryGroup: string;
  categoryUnknown: boolean;
  hasEligibleBankAccount: TriStateAnswer;
  farmerCultivableLand: TriStateAnswer;
  incomeTaxPayerInHousehold: TriStateAnswer;

  unsureFields?: string[];
  answers: Record<string, boolean>;
  parentAnnualIncome: number | null;

  // Section C: Scheme-Specific Information
  currentlyEnrolledPostMatric: TriStateAnswer;
  sscPassed: TriStateAnswer;
  institutionInMaharashtra: TriStateAnswer;
  professionalCourse: TriStateAnswer;
  admittedThroughCap: TriStateAnswer;
  incomeCertificateStatus: EvidenceState | "unknown";
}

export interface ProfileUnknownItem {
  fieldKey: string;
  label: string;
  step: 1 | 2 | 3;
  impactNote: string;
}

export interface ProfileWarningItem {
  id: string;
  severity: "warning" | "info";
  title: string;
  detail: string;
  step?: 1 | 2 | 3;
}

export type ConflictStatus =
  | "UNRESOLVED"
  | "RESOLVED_CONFIRMED_A"
  | "RESOLVED_CONFIRMED_B"
  | "RESOLVED_CORRECTED"
  | "KEPT_FOR_MANUAL_REVIEW";

export type ConflictResolutionAction =
  | "CONFIRM_A"
  | "CONFIRM_B"
  | "CORRECTED_VALUE"
  | "KEEP_UNRESOLVED";

export interface CaseConflictRecord {
  id: string;
  caseRef: string;
  fieldPath: string;
  fieldLabel: string;
  valueA: string;
  rawA: number | string;
  sourceA: string;
  sourceADate: string;
  valueB: string;
  rawB: number | string;
  sourceB: string;
  sourceBDate: string;
  status: ConflictStatus;
  clarificationPrompt: string;
  affectedRuleCodes: string[];
  resolvedValue?: string;
  resolutionNote?: string;
  resolvedAtIst?: string;
}

export interface AuditEventRecord {
  id: string;
  timestampIst: string;
  actor: string;
  action: string;
  entityLabel: string;
  previousValue: string;
  newValue: string;
  note: string;
}

export interface SchemeSourceReference {
  sourceId: string;
  title: string;
  issuingAuthority: string;
  officialUrl: string;
  snapshotDate: string;
  verificationStatus: VerificationStatus;
}

export interface Applicability {
  field: string;
  operator: "is_true" | "is_false" | "in" | "eq";
  value?: number | string[];
  question?: string;
}

export interface SchemeCriterionPreview {
  code: string;
  label: string;
  expectedCondition: string;
  sourceRef: string;
  fieldKey: string;
  question?: string;
  appliesWhen?: Applicability;
  incomeBasis?: "parent";
  evidence?: string;
  sourceUrl?: string;
  ruleVersion?: string;
  suppliedFactDisplay?: string;
  previewStatus?: RuleStatus;
  previewReason?: string;
}

export interface SchemeDocumentRequirement {
  id: string;
  name: string;
  requirementType: "REQUIRED" | "CONDITIONAL";
  issuingAuthority: string;
  whyNeeded: string;
  appliesWhen?: Applicability;
}

export interface SchemeSummary {
  slug: string;
  name: string;
  department: string;
  jurisdiction: Jurisdiction;
  category: SchemeCategory;
  shortDescription: string;
  verificationStatus: VerificationStatus;
  versionLabel: string;
  officialUrl: string;
  keywords: string;
}

export interface SchemeDiscoveryItem extends SchemeSummary {
  candidateStatus: CandidateMatchStatus;
  statusReason: string;
  matchedInputsCount: number;
  unknownInputsCount: number;
}

export interface SchemeDetail extends SchemeSummary {
  benefits: string[];
  eligibilityCriteria: SchemeCriterionPreview[];
  explanatoryNotes: string[];
  requiredDocuments: SchemeDocumentRequirement[];
  applicationProcedure: string[];
  sourceReferences: SchemeSourceReference[];
}

export interface SchemeFilterParams {
  q: string;
  jurisdiction: "ALL" | Jurisdiction;
  category: "ALL" | SchemeCategory;
  status: "ALL" | CandidateMatchStatus;
}
