import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Info, RotateCcw, ClipboardList } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useCaseProfile } from "../app/CaseContext";
import { JourneyProgress } from "../components/ui/JourneyProgress";
import { citizenProfileSchema, type CitizenProfileFormValues } from "../features/profile/profileSchema";
import type { LanguageCode, TriStateAnswer } from "../lib/types";
import { CATEGORY_OPTIONS, MAHARASHTRA_DISTRICTS, OCCUPATION_OPTIONS } from "../services/catalogueService";

const COPY: Record<
  LanguageCode,
  {
    step1Title: string;
    step1Subtitle: string;
    step2Title: string;
    step2Subtitle: string;
    basic: string;
    profile: string;
    review: string;
    stateLabel: string;
    districtLabel: string;
    selectDistrict: string;
    residenceQuestion: string;
    ruralArea: string;
    urbanArea: string;
    ageLabel: string;
    unknownHint: string;
    unknownLabel: string;
    occupationLabel: string;
    incomeLabel: string;
    categoryLabel: string;
    bankLabel: string;
    taxLabel: string;
    farmLabel: string;
    enrolledLabel: string;
    sscLabel: string;
    institutionLabel: string;
    professionalLabel: string;
    capLabel: string;
    incomeCertLabel: string;
    yes: string;
    no: string;
    back: string;
    continueBtn: string;
    reviewBtn: string;
    reset: string;
    loadDemo: string;
    privacyNote: string;
  }
> = {
  en: {
    step1Title: "Tell us a little about yourself",
    step1Subtitle: "This helps us find schemes that may be suitable for you.",
    step2Title: "Household & background details",
    step2Subtitle: "Select \"I don't know\" whenever you are unsure about any figure or document.",
    basic: "Basic Info",
    profile: "Your Profile",
    review: "Review",
    stateLabel: "State",
    districtLabel: "District",
    selectDistrict: "Select a district",
    residenceQuestion: "Where do you live?",
    ruralArea: "Rural Area",
    urbanArea: "Urban Area",
    ageLabel: "Age (in years)",
    unknownHint: "You can select \"I don't know\" if you are unsure about any information.",
    unknownLabel: "I don't know",
    occupationLabel: "Which option best describes you?",
    incomeLabel: "Approximate annual family income (₹)",
    categoryLabel: "Social category",
    bankLabel: "Do you have an eligible active bank account?",
    taxLabel: "Does anyone in your household pay income tax?",
    farmLabel: "Does your household have cultivable agricultural land?",
    enrolledLabel: "Are you currently enrolled in a post-matric course?",
    sscLabel: "Have you passed Class 10 (SSC) or equivalent?",
    institutionLabel: "Is your educational institution in Maharashtra?",
    professionalLabel: "Are you studying a professional course?",
    capLabel: "Were you admitted through Centralized Admission Process (CAP)?",
    incomeCertLabel: "Income certificate availability",
    yes: "Yes",
    no: "No",
    back: "Back",
    continueBtn: "Continue",
    reviewBtn: "Continue to Review",
    reset: "Reset",
    loadDemo: "Load synthetic demo profile",
    privacyNote: "Use synthetic answers only. Never enter Aadhaar, PAN, bank account numbers, OTPs, or street addresses.",
  },
  hi: {
    step1Title: "अपने बारे में थोड़ी जानकारी दें",
    step1Subtitle: "इससे हमें आपके लिए उपयुक्त योजनाएँ खोजने में मदद मिलती है।",
    step2Title: "परिवार एवं पृष्ठभूमि विवरण",
    step2Subtitle: "यदि किसी जानकारी को लेकर संदेह हो, तो 'मुझे नहीं पता' चुनें।",
    basic: "बुनियादी जानकारी",
    profile: "आपकी प्रोफ़ाइल",
    review: "समीक्षा",
    stateLabel: "राज्य",
    districtLabel: "जिला",
    selectDistrict: "जिला चुनें",
    residenceQuestion: "आप कहाँ रहते हैं?",
    ruralArea: "ग्रामीण क्षेत्र",
    urbanArea: "शहरी क्षेत्र",
    ageLabel: "उम्र (वर्षों में)",
    unknownHint: "यदि आपको कोई जानकारी सुनिश्चित नहीं है तो आप \"मुझे नहीं पता\" चुन सकते हैं।",
    unknownLabel: "मुझे नहीं पता",
    occupationLabel: "इनमें से कौन सा विकल्प आप पर लागू होता है?",
    incomeLabel: "अनुमानित वार्षिक पारिवारिक आय (₹)",
    categoryLabel: "सामाजिक श्रेणी",
    bankLabel: "क्या आपके पास पात्र सक्रिय बैंक खाता है?",
    taxLabel: "क्या परिवार में कोई आयकर देता है?",
    farmLabel: "क्या आपके परिवार के पास खेती योग्य भूमि है?",
    enrolledLabel: "क्या आप वर्तमान में पोस्ट-मैट्रिक पाठ्यक्रम में पढ़ रहे हैं?",
    sscLabel: "क्या आपने कक्षा 10 (SSC) उत्तीर्ण की है?",
    institutionLabel: "क्या आपका संस्थान महाराष्ट्र में है?",
    professionalLabel: "क्या आप व्यावसायिक पाठ्यक्रम पढ़ रहे हैं?",
    capLabel: "क्या प्रवेश CAP के माध्यम से हुआ?",
    incomeCertLabel: "आय प्रमाणपत्र की स्थिति",
    yes: "हाँ",
    no: "नहीं",
    back: "पीछे",
    continueBtn: "आगे बढ़ें",
    reviewBtn: "समीक्षा पर जाएँ",
    reset: "रीसेट",
    loadDemo: "डेमो जानकारी भरें",
    privacyNote: "केवल नमूना जानकारी दें। आधार, पैन, बैंक खाता संख्या या OTP कभी दर्ज न करें।",
  },
  mr: {
    step1Title: "तुमच्याबद्दल थोडी माहिती द्या",
    step1Subtitle: "यामुळे तुमच्यासाठी योग्य ठरू शकणाऱ्या योजना शोधण्यास मदत होते.",
    step2Title: "कुटुंब व पार्श्वभूमी माहिती",
    step2Subtitle: "एखाद्या गोष्टीची खात्री नसल्यास 'मला माहीत नाही' निवडा.",
    basic: "मूलभूत माहिती",
    profile: "तुमची माहिती",
    review: "तपासणी",
    stateLabel: "राज्य",
    districtLabel: "जिल्हा",
    selectDistrict: "जिल्हा निवडा",
    residenceQuestion: "तुम्ही कुठे राहता?",
    ruralArea: "ग्रामीण भाग",
    urbanArea: "शहरी भाग",
    ageLabel: "वय (वर्षांत)",
    unknownHint: "एखाद्या माहितीबद्दल खात्री नसल्यास तुम्ही \"मला माहीत नाही\" निवडू शकता.",
    unknownLabel: "मला माहीत नाही",
    occupationLabel: "तुमचे वर्णन करणारा योग्य पर्याय निवडा",
    incomeLabel: "कुटुंबाचे अंदाजे वार्षिक उत्पन्न (₹)",
    categoryLabel: "सामाजिक प्रवर्ग",
    bankLabel: "तुमच्याकडे पात्र सक्रिय बँक खाते आहे का?",
    taxLabel: "कुटुंबातील कोणी आयकर भरतो का?",
    farmLabel: "कुटुंबाकडे लागवडीयोग्य शेतजमीन आहे का?",
    enrolledLabel: "तुम्ही सध्या पोस्ट-मॅट्रिक अभ्यासक्रमात शिकत आहात का?",
    sscLabel: "तुम्ही दहावी (SSC) उत्तीर्ण आहात का?",
    institutionLabel: "तुमची शैक्षणिक संस्था महाराष्ट्रात आहे का?",
    professionalLabel: "तुम्ही व्यावसायिक अभ्यासक्रम शिकत आहात का?",
    capLabel: "तुम्हाला CAP प्रक्रियेतून प्रवेश मिळाला का?",
    incomeCertLabel: "उत्पन्नाचा दाखला स्थिती",
    yes: "होय",
    no: "नाही",
    back: "मागे",
    continueBtn: "पुढे जा",
    reviewBtn: "माहिती तपासा",
    reset: "रीसेट करा",
    loadDemo: "नमुना माहिती भरा",
    privacyNote: "फक्त नमुना माहिती द्या. आधार, पॅन, बँक खाते क्रमांक किंवा OTP कधीही देऊ नका.",
  },
};

export function SchemeFinderWizard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile, setProfile, language, resetProfile, loadDemoProfile } = useCaseProfile();
  const t = COPY[language];

  const [step, setStep] = useState<1 | 2>(() => (searchParams.get("step") === "2" ? 2 : 1));
  const [showResetDialog, setShowResetDialog] = useState(false);

  const form = useForm<CitizenProfileFormValues>({
    resolver: zodResolver(citizenProfileSchema),
    defaultValues: profile,
    mode: "onChange",
  });
  const values = form.watch();

  const isFarmer = useMemo(
    () => (values.occupation ?? "").toLowerCase().includes("farmer"),
    [values.occupation]
  );
  const isStudent = values.occupation === "Student";

  const step1AnyUnknown = values.ageUnknown && values.districtUnknown;

  function handleStep1UnknownToggle(checked: boolean) {
    form.setValue("ageUnknown", checked, { shouldValidate: true });
    if (checked) {
      form.setValue("ageYears", null, { shouldValidate: true });
      form.setValue("districtUnknown", true, { shouldValidate: true });
      form.setValue("district", "", { shouldValidate: true });
      form.setValue("residenceType", "unknown", { shouldValidate: true });
    } else {
      form.setValue("districtUnknown", false, { shouldValidate: true });
    }
  }

  function validateStepFields(fieldNames: (keyof CitizenProfileFormValues)[]) {
    form.clearErrors();
    const parsed = citizenProfileSchema.safeParse(form.getValues());
    if (parsed.success) return true;

    let firstErrorField: keyof CitizenProfileFormValues | null = null;
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof CitizenProfileFormValues | undefined;
      if (key && fieldNames.includes(key)) {
        if (!firstErrorField) firstErrorField = key;
        form.setError(key, { type: "manual", message: issue.message });
      }
    }
    if (firstErrorField) {
      try {
        form.setFocus(firstErrorField);
      } catch {
        // Ignore if disabled or non-focusable
      }
      return false;
    }
    return true;
  }

  async function handleContinue() {
    if (step === 1) {
      const ok = validateStepFields([
        "state",
        "district",
        "districtUnknown",
        "residenceType",
        "ageYears",
        "ageUnknown",
      ]);
      if (!ok) return;
      setProfile(form.getValues(), false);
      setStep(2);
      setSearchParams({ step: "2" }, { replace: true });
      return;
    }

    const ok = validateStepFields([
      "occupation",
      "occupationUnknown",
      "annualHouseholdIncome",
      "incomeUnknown",
      "categoryGroup",
      "categoryUnknown",
      "hasEligibleBankAccount",
      "incomeTaxPayerInHousehold",
    ]);
    if (!ok) return;
    const latest = form.getValues();
    setProfile({ ...latest, consentFlag: true }, true);
    navigate("/profile/review");
  }

  function handleBack() {
    setProfile(form.getValues(), false);
    if (step === 2) {
      setStep(1);
      setSearchParams({ step: "1" }, { replace: true });
    } else {
      navigate("/");
    }
  }

  function handleReset() {
    resetProfile();
    form.reset();
    setStep(1);
    setShowResetDialog(false);
  }

  function renderTriStateButtons(
    label: string,
    field:
      | "hasEligibleBankAccount"
      | "incomeTaxPayerInHousehold"
      | "farmerCultivableLand"
      | "currentlyEnrolledPostMatric"
      | "sscPassed"
      | "institutionInMaharashtra"
      | "professionalCourse"
      | "admittedThroughCap",
    val: TriStateAnswer
  ) {
    return (
      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-[#18344F] m-0">{label}</p>
        <div role="group" aria-label={label} className="grid grid-cols-3 gap-2">
          {(
            [
              { key: "yes", text: t.yes },
              { key: "no", text: t.no },
              { key: "unknown", text: t.unknownLabel },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              aria-pressed={val === opt.key}
              onClick={() => form.setValue(field, opt.key, { shouldValidate: true })}
              className={`px-3 py-2 min-h-10 text-xs sm:text-sm font-medium border rounded-sm cursor-pointer transition-colors ${
                val === opt.key
                  ? "border-[#168447] bg-[#ECF7F1] text-[#18344F] font-semibold"
                  : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#168447]"
              }`}
            >
              {opt.text}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="finder-page">
      <div className="finder-layout">
        {/* Top Centered Stepper matching Panel 2 */}
        <div className="finder-rail">
          <JourneyProgress currentStep={step} labels={[t.basic, t.profile, t.review]} />
        </div>

        <section
          aria-labelledby="page-title"
          className="bg-white border border-[#E2E8F0] rounded-md shadow-xs overflow-hidden"
        >
          <div className="p-6 sm:p-8 space-y-6">
            <div className="service-mast finder-mast flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h1 id="page-title" tabIndex={-1} className="text-2xl font-bold text-[#18344F] m-0">
                  {step === 1 ? t.step1Title : t.step2Title}
                </h1>
                <p className="text-sm text-[#5B6875] m-0">
                  {step === 1 ? t.step1Subtitle : t.step2Subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const demo = loadDemoProfile();
                  form.reset(demo);
                  setProfile(demo, false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168447] bg-[#ECF7F1] border border-[#CFE8D9] px-3 py-1.5 rounded-sm cursor-pointer hover:bg-[#DFF2E7]"
              >
                <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.loadDemo}</span>
              </button>
            </div>

            {step === 1 ? (
              <div className="space-y-5">
                {/* 2-Column State & District Row matching Panel 2 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="wizard-state" className="block text-sm font-semibold text-[#18344F] mb-1.5">
                      {t.stateLabel} <span className="text-[#B42318]">*</span>
                    </label>
                    <select
                      id="wizard-state"
                      value={values.state}
                      onChange={(e) =>
                        form.setValue("state", e.target.value as CitizenProfileFormValues["state"], {
                          shouldValidate: true,
                        })
                      }
                      className="ns-select w-full px-3"
                    >
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Other">Other Indian State / UT</option>
                      <option value="unknown">{t.unknownLabel}</option>
                    </select>
                  </div>

                  {values.state !== "unknown" && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="wizard-district" className="block text-sm font-semibold text-[#18344F]">
                          {t.districtLabel} <span className="text-[#B42318]">*</span>
                        </label>
                        <button
                          type="button"
                          aria-pressed={values.districtUnknown}
                          onClick={() => {
                            form.setValue("districtUnknown", !values.districtUnknown, { shouldValidate: true });
                            form.setValue("district", "", { shouldValidate: true });
                          }}
                          className="text-xs font-semibold text-[#168447] underline bg-transparent border-0 p-0 cursor-pointer"
                        >
                          {values.districtUnknown ? "Enter district" : t.unknownLabel}
                        </button>
                      </div>

                      {values.state === "Maharashtra" ? (
                        <select
                          id="wizard-district"
                          disabled={values.districtUnknown}
                          value={values.district}
                          aria-invalid={!!form.formState.errors.district}
                          onChange={(e) =>
                            form.setValue("district", e.target.value, { shouldValidate: true })
                          }
                          className="ns-select w-full px-3"
                        >
                          <option value="">{t.selectDistrict}</option>
                          {MAHARASHTRA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="wizard-district"
                          type="text"
                          disabled={values.districtUnknown}
                          value={values.district}
                          onChange={(e) =>
                            form.setValue("district", e.target.value, { shouldValidate: true })
                          }
                          className="ns-input w-full px-3"
                        />
                      )}
                      {form.formState.errors.district && (
                        <p role="alert" className="text-xs text-[#B42318] mt-1 mb-0">
                          {form.formState.errors.district.message}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline Radio Residence Question + Age Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <fieldset className="border-0 p-0 m-0 space-y-2">
                    <legend className="text-sm font-semibold text-[#18344F] mb-1">
                      {t.residenceQuestion}
                    </legend>
                    <div className="flex flex-wrap items-center gap-5 pt-1">
                      <label className="inline-flex items-center gap-2 text-sm text-[#253746] cursor-pointer">
                        <input
                          type="radio"
                          name="residenceType"
                          checked={values.residenceType === "rural"}
                          onChange={() =>
                            form.setValue("residenceType", "rural", { shouldValidate: true })
                          }
                          className="w-4 h-4 accent-[#168447]"
                        />
                        <span>{t.ruralArea}</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-sm text-[#253746] cursor-pointer">
                        <input
                          type="radio"
                          name="residenceType"
                          checked={values.residenceType === "urban"}
                          onChange={() =>
                            form.setValue("residenceType", "urban", { shouldValidate: true })
                          }
                          className="w-4 h-4 accent-[#168447]"
                        />
                        <span>{t.urbanArea}</span>
                      </label>
                    </div>
                  </fieldset>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="wizard-age" className="block text-sm font-semibold text-[#18344F]">
                        {t.ageLabel} <span className="text-[#B42318]">*</span>
                      </label>
                      <button
                        type="button"
                        aria-pressed={values.ageUnknown}
                        onClick={() => {
                          form.setValue("ageUnknown", !values.ageUnknown, { shouldValidate: true });
                          form.setValue("ageYears", null, { shouldValidate: true });
                        }}
                        className="text-xs font-semibold text-[#168447] underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {values.ageUnknown ? "Enter age" : t.unknownLabel}
                      </button>
                    </div>
                    <input
                      id="wizard-age"
                      type="number"
                      min="0"
                      max="120"
                      inputMode="numeric"
                      disabled={values.ageUnknown}
                      value={values.ageYears ?? ""}
                      onChange={(e) =>
                        form.setValue(
                          "ageYears",
                          e.target.value === "" ? null : Number(e.target.value),
                          { shouldValidate: true }
                        )
                      }
                      aria-invalid={!!form.formState.errors.ageYears}
                      placeholder={values.ageUnknown ? t.unknownLabel : "e.g. 28"}
                      className="ns-input w-full px-3"
                    />
                    {form.formState.errors.ageYears && (
                      <p role="alert" className="text-xs text-[#B42318] mt-1 mb-0">
                        {form.formState.errors.ageYears.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Soft Blue "I don't know" Guidance Box matching Panel 2 */}
                <div className="bg-[#EDF5FB] border border-[#D1E3F0] rounded-sm p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#18344F]">
                    <Info className="w-4 h-4 text-[#1E4E79] shrink-0" aria-hidden="true" />
                    <span>{t.unknownHint}</span>
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-[#18344F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={step1AnyUnknown}
                      onChange={(e) => handleStep1UnknownToggle(e.target.checked)}
                      className="w-4 h-4 accent-[#168447]"
                    />
                    <span>{t.unknownLabel}</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Occupation Selector */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-[#18344F]">
                    {t.occupationLabel} <span className="text-[#B42318]">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      ...OCCUPATION_OPTIONS.map((o) => ({ value: o, label: o })),
                      { value: "__unknown", label: t.unknownLabel },
                    ].map((opt) => {
                      const active =
                        opt.value === "__unknown"
                          ? values.occupationUnknown
                          : !values.occupationUnknown && values.occupation === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            form.setValue("occupation", opt.value === "__unknown" ? "" : opt.value, {
                              shouldValidate: true,
                            });
                            form.setValue("occupationUnknown", opt.value === "__unknown", {
                              shouldValidate: true,
                            });
                          }}
                          className={`px-3.5 py-2.5 min-h-11 text-left text-xs sm:text-sm border rounded-sm cursor-pointer transition-colors ${
                            active
                              ? "border-[#168447] bg-[#ECF7F1] text-[#18344F] font-semibold"
                              : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#168447]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {form.formState.errors.occupation && (
                    <p role="alert" className="text-xs text-[#B42318] m-0">
                      {form.formState.errors.occupation.message}
                    </p>
                  )}
                </div>

                {/* Annual Household Income & Social Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="wizard-income" className="block text-sm font-semibold text-[#18344F]">
                        {t.incomeLabel} <span className="text-[#B42318]">*</span>
                      </label>
                      <button
                        type="button"
                        aria-pressed={values.incomeUnknown}
                        onClick={() => {
                          form.setValue("incomeUnknown", !values.incomeUnknown, { shouldValidate: true });
                          form.setValue("annualHouseholdIncome", null, { shouldValidate: true });
                        }}
                        className="text-xs font-semibold text-[#168447] underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {values.incomeUnknown ? "Enter income" : t.unknownLabel}
                      </button>
                    </div>
                    <input
                      id="wizard-income"
                      type="number"
                      min="0"
                      inputMode="numeric"
                      disabled={values.incomeUnknown}
                      value={values.annualHouseholdIncome ?? ""}
                      onChange={(e) =>
                        form.setValue(
                          "annualHouseholdIncome",
                          e.target.value === "" ? null : Number(e.target.value),
                          { shouldValidate: true }
                        )
                      }
                      placeholder={values.incomeUnknown ? t.unknownLabel : "e.g. 150000"}
                      aria-invalid={!!form.formState.errors.annualHouseholdIncome}
                      className="ns-input w-full px-3"
                    />
                    {form.formState.errors.annualHouseholdIncome && (
                      <p role="alert" className="text-xs text-[#B42318] mt-1 mb-0">
                        {form.formState.errors.annualHouseholdIncome.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="wizard-category" className="block text-sm font-semibold text-[#18344F] mb-1.5">
                      {t.categoryLabel} <span className="text-[#B42318]">*</span>
                    </label>
                    <select
                      id="wizard-category"
                      value={values.categoryUnknown ? "unknown" : values.categoryGroup}
                      onChange={(e) => {
                        const v = e.target.value;
                        form.setValue("categoryUnknown", v === "unknown");
                        form.setValue("categoryGroup", v === "unknown" ? "" : v, { shouldValidate: true });
                      }}
                      className="ns-select w-full px-3"
                    >
                      <option value="">Choose option...</option>
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="unknown">{t.unknownLabel}</option>
                    </select>
                    {form.formState.errors.categoryGroup && (
                      <p role="alert" className="text-xs text-[#B42318] mt-1 mb-0">
                        {form.formState.errors.categoryGroup.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderTriStateButtons(t.bankLabel, "hasEligibleBankAccount", values.hasEligibleBankAccount)}
                  {renderTriStateButtons(t.taxLabel, "incomeTaxPayerInHousehold", values.incomeTaxPayerInHousehold)}
                </div>

                {/* Contextual Scheme Questions */}
                {isFarmer && (
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-sm p-4 space-y-3">
                    {renderTriStateButtons(t.farmLabel, "farmerCultivableLand", values.farmerCultivableLand)}
                  </div>
                )}

                {isStudent && (
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-sm p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {renderTriStateButtons(
                        t.enrolledLabel,
                        "currentlyEnrolledPostMatric",
                        values.currentlyEnrolledPostMatric
                      )}
                      {renderTriStateButtons(t.sscLabel, "sscPassed", values.sscPassed)}
                      {renderTriStateButtons(
                        t.institutionLabel,
                        "institutionInMaharashtra",
                        values.institutionInMaharashtra
                      )}
                      {renderTriStateButtons(t.professionalLabel, "professionalCourse", values.professionalCourse)}
                      {values.professionalCourse === "yes" &&
                        renderTriStateButtons(t.capLabel, "admittedThroughCap", values.admittedThroughCap)}
                    </div>

                    <div>
                      <label htmlFor="wizard-income-cert" className="block text-sm font-semibold text-[#18344F] mb-1.5">
                        {t.incomeCertLabel}
                      </label>
                      <select
                        id="wizard-income-cert"
                        value={values.incomeCertificateStatus}
                        onChange={(e) =>
                          form.setValue(
                            "incomeCertificateStatus",
                            e.target.value as CitizenProfileFormValues["incomeCertificateStatus"]
                          )
                        }
                        className="ns-select w-full max-w-xs px-3"
                      >
                        <option value="unknown">{t.unknownLabel}</option>
                        <option value="AVAILABLE">Available</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="NOT_AVAILABLE">Not Available</option>
                        <option value="NOT_REQUESTED">Not Requested Yet</option>
                        <option value="NEED_HELP">Need Help Getting It</option>
                      </select>
                    </div>
                  </div>
                )}

                <p className="text-xs text-[#5B6875] m-0">{t.privacyNote}</p>
              </div>
            )}
          </div>

          {/* Card Footer Action Row matching Panel 2 */}
          <footer className="border-t border-[#E2E8F0] px-6 sm:px-8 py-4 flex items-center justify-between gap-3 bg-[#F8FAFC]">
            <button
              type="button"
              onClick={handleBack}
              className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold border border-[#CBD5E1] bg-white text-[#18344F] rounded-sm hover:bg-[#F1F5F9] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.back}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetDialog(true)}
              className="inline-flex items-center gap-1 text-xs text-[#5B6875] hover:text-[#18344F] bg-transparent border-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.reset}</span>
            </button>

            <button
              type="button"
              onClick={handleContinue}
              className="min-h-10 inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-[#168447] hover:bg-[#116B3A] text-white rounded-sm cursor-pointer"
            >
              <span>{step === 1 ? t.continueBtn : t.reviewBtn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </footer>
        </section>
      </div>

      {showResetDialog && (
        <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
            className="bg-white border border-[#E2E8F0] rounded-md shadow-lg p-6 max-w-sm w-full space-y-4"
          >
            <h2 id="reset-dialog-title" className="text-lg font-bold text-[#18344F] m-0">
              Reset answers?
            </h2>
            <p className="text-sm text-[#5B6875] m-0">
              This clears all answers in the questionnaire so you can start over.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetDialog(false)}
                className="px-3 py-2 text-sm border border-[#CBD5E1] rounded-sm bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-2 text-sm font-semibold bg-[#168447] text-white rounded-sm cursor-pointer"
              >
                Clear answers
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
