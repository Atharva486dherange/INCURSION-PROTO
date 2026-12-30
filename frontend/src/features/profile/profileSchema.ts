import { z } from "zod";

const SENSITIVE_PATTERN = /\b\d{12}\b|\b[A-Z]{5}\d{4}[A-Z]\b/i;

function noSensitiveIdentifier(val: string): boolean {
  return !SENSITIVE_PATTERN.test(val.trim());
}

const triStateSchema = z.enum(["yes", "no", "unknown"]);

export const citizenProfileSchema = z
  .object({
    caseRef: z
      .string()
      .trim()
      .min(2, "Case reference must be at least 2 characters.")
      .max(40, "Case reference must be under 40 characters.")
      .refine(noSensitiveIdentifier, "Do not enter Aadhaar or PAN numbers as case references."),
    actorMode: z.enum(["CITIZEN", "FAMILY_HELPER", "CSC_OPERATOR"]),
    consentFlag: z.boolean(),

    // Step 1: Basic Information
    ageYears: z.number().nullable(),
    ageUnknown: z.boolean(),
    state: z.enum(["Maharashtra", "Other", "unknown"]),
    district: z
      .string()
      .max(80, "District name is too long.")
      .refine(noSensitiveIdentifier, "Do not enter sensitive identifiers."),
    districtUnknown: z.boolean(),
    residenceType: z.enum(["rural", "urban", "unknown"]),

    // Step 2: Socioeconomic Information
    occupation: z.string(),
    occupationUnknown: z.boolean(),
    annualHouseholdIncome: z.number().nullable(),
    incomeUnknown: z.boolean(),
    categoryGroup: z.string(),
    categoryUnknown: z.boolean(),
    hasEligibleBankAccount: triStateSchema,
    farmerCultivableLand: triStateSchema,
    incomeTaxPayerInHousehold: triStateSchema,

    // Step 3: Scheme-Specific Information
    answers: z.record(z.string(), z.boolean()),
    parentAnnualIncome: z.number().min(0).max(100000000).nullable(),
    currentlyEnrolledPostMatric: triStateSchema,
    sscPassed: triStateSchema,
    institutionInMaharashtra: triStateSchema,
    professionalCourse: triStateSchema,
    admittedThroughCap: triStateSchema,
    incomeCertificateStatus: z.enum([
      "NOT_REQUESTED",
      "AVAILABLE",
      "NOT_AVAILABLE",
      "IN_PROGRESS",
      "NEED_HELP",
      "unknown",
    ]),
  })
  .superRefine((data, ctx) => {
    if (!data.ageUnknown) {
      if (data.ageYears === null || Number.isNaN(data.ageYears)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ageYears"],
          message: "Enter age in years (0–120), or select 'I don't know'.",
        });
      } else if (!Number.isInteger(data.ageYears) || data.ageYears < 0 || data.ageYears > 120) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ageYears"],
          message: "Age must be a whole number between 0 and 120.",
        });
      }
    }

    if (data.state !== "unknown" && !data.districtUnknown && !data.district.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["district"],
        message: "Select or enter a district, or select 'I don't know'.",
      });
    }

    if (!data.occupationUnknown && !data.occupation.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["occupation"],
        message: "Select an occupation, or select 'I don't know'.",
      });
    }

    if (!data.incomeUnknown) {
      if (data.annualHouseholdIncome === null || Number.isNaN(data.annualHouseholdIncome)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["annualHouseholdIncome"],
          message: "Enter annual household income in INR, or select 'I don't know'.",
        });
      } else if (data.annualHouseholdIncome < 0 || data.annualHouseholdIncome > 100000000) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["annualHouseholdIncome"],
          message: "Enter a valid non-negative annual income.",
        });
      }
    }

    if (!data.categoryUnknown && !data.categoryGroup.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["categoryGroup"],
        message: "Select a social category, or select 'I don't know'.",
      });
    }
  });

export type CitizenProfileFormValues = z.infer<typeof citizenProfileSchema>;
