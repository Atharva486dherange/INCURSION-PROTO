import type { GuideLanguage, VoiceTopic } from "./voiceGuide";
import { catalogueService, SCHEMES } from "../services/catalogueService";

const labels = {
  find: { en: "Find schemes for me", hi: "मेरे लिए योजनाएँ खोजें", mr: "माझ्यासाठी योजना शोधा" },
  browse: { en: "Browse all schemes", hi: "सभी योजनाएँ देखें", mr: "सर्व योजना पाहा" },
  resume: { en: "Return to your selected scheme", hi: "चुनी हुई योजना पर वापस जाएँ", mr: "निवडलेल्या योजनेवर परत जा" },
  profile: { en: "Create or reopen a demo profile", hi: "डेमो प्रोफ़ाइल बनाएँ या खोलें", mr: "नमुना प्रोफाइल तयार करा किंवा उघडा" },
  location: { en: "Go to state and district", hi: "राज्य और ज़िले पर जाएँ", mr: "राज्य आणि जिल्ह्यावर जा" },
  age: { en: "Go to the age question", hi: "उम्र के सवाल पर जाएँ", mr: "वयाच्या प्रश्नावर जा" },
  occupation: { en: "Go to the occupation question", hi: "काम के सवाल पर जाएँ", mr: "व्यवसायाच्या प्रश्नावर जा" },
  income: { en: "Go to the income question", hi: "आय के सवाल पर जाएँ", mr: "उत्पन्नाच्या प्रश्नावर जा" },
  review: { en: "Show the review button", hi: "समीक्षा बटन दिखाएँ", mr: "माहिती तपासा बटण दाखवा" },
  results: { en: "Show the Find schemes button", hi: "योजनाएँ खोजें बटन दिखाएँ", mr: "योजना शोधा बटण दाखवा" },
  search: { en: "Search by name or keyword", hi: "नाम या शब्द से खोजें", mr: "नाव किंवा शब्दाने शोधा" },
  filters: { en: "Go to scheme filters", hi: "योजना फ़िल्टर पर जाएँ", mr: "योजनांच्या गाळण्यांवर जा" },
  conditions: { en: "Show eligibility conditions", hi: "पात्रता की शर्तें देखें", mr: "पात्रतेच्या अटी पाहा" },
  checklist: { en: "Open document checklist", hi: "दस्तावेज़ सूची खोलें", mr: "कागदपत्रांची यादी उघडा" },
  status: { en: "Go to the checklist", hi: "दस्तावेज़ सूची पर जाएँ", mr: "कागदपत्रांच्या यादीवर जा" },
  procedure: { en: "Show application steps", hi: "आवेदन के चरण देखें", mr: "अर्जाचे टप्पे पाहा" },
  readiness: { en: "Check application readiness", hi: "आवेदन की तैयारी जाँचें", mr: "अर्जाची तयारी तपासा" },
  summary: { en: "Show your readiness summary", hi: "तैयारी का सार देखें", mr: "तयारीचा सारांश पाहा" },
  faq: { en: "Find answers in Help", hi: "सहायता में जवाब खोजें", mr: "मदतीमध्ये उत्तरे शोधा" },
};

type Action = { label: string } & ({ to: string } | { targets: string[] });

export function guideActions(path: string, search: string, topic: VoiceTopic, language: GuideLanguage, resume?: unknown): Action[] {
  const link = (label: keyof typeof labels, to: string): Action => ({ label: labels[label][language], to });
  const show = (label: keyof typeof labels, ...targets: string[]): Action => ({ label: labels[label][language], targets });
  const params = new URLSearchParams(search);

  if (topic === "faq") return path === "/help" ? [show("faq", "faq-section")] : [link("faq", "/help")];
  if (path === "/" && typeof resume === "string" && resume.startsWith("/schemes/")) {
    const scheme = catalogueService.getSchemeBySlug(resume.slice("/schemes/".length).split("?")[0]);
    if (scheme) return [link("resume", "/schemes/" + scheme.slug), link("find", "/profile"), link("browse", "/schemes")];
  }
  if (path === "/login") return [show("profile", "guide-profile-access", "guide-register-tab")];
  if (path === "/profile") {
    if (params.get("step") !== "2") {
      return topic === "age" ? [show("age", "wizard-age", "wizard-age-heading")]
        : [show("location", "wizard-state")];
    }
    if (topic === "income") return [show("income", "wizard-income", "wizard-income-heading")];
    if (topic === "matching") return [show("review", "finder-continue")];
    return [show("occupation", "wizard-occupation"), show("review", "finder-continue")];
  }
  if (path === "/profile/review") return [show("results", "finder-results")];
  if (path === "/schemes") {
    return [show("search", "scheme-search"), show("filters", "scheme-filter-toggle", "scheme-filter-first")];
  }
  if (path.startsWith("/schemes/")) {
    const scheme = catalogueService.getSchemeBySlug(path.slice("/schemes/".length));
    if (!scheme) return [link("browse", "/schemes")];
    const next = link("checklist", "/documents?scheme=" + encodeURIComponent(scheme.slug));
    if (topic === "documents") return [next];
    if (topic === "application" || topic === "procedure") return [show("procedure", "scheme-application"), next];
    return [show("conditions", "scheme-eligibility"), next];
  }
  if (path === "/documents") {
    const scheme = catalogueService.getSchemeBySlug(params.get("scheme") ?? "") ?? SCHEMES[0];
    const next = link("readiness", "/readiness?scheme=" + encodeURIComponent(scheme.slug));
    return topic === "documents" ? [show("status", "checklist-items"), next] : [next];
  }
  if (path === "/readiness") return [show("summary", "readiness-next")];
  return [link("find", "/profile"), link("browse", "/schemes")];
}

const journey = {
  en: ["Find schemes", "Answer questions", "Compare schemes", "Prepare documents", "Review readiness"],
  hi: ["योजनाएँ खोजें", "सवालों के जवाब दें", "योजनाओं की तुलना करें", "दस्तावेज़ तैयार करें", "तैयारी जाँचें"],
  mr: ["योजना शोधा", "प्रश्नांची उत्तरे द्या", "योजनांची तुलना करा", "कागदपत्रे तयार करा", "तयारी तपासा"],
};

export function guideStage(path: string, language: GuideLanguage) {
  const stages = journey[language];
  if (path === "/") return [stages[0], stages[2], stages[3]].join(" → ");
  const stage = path === "/profile" || path === "/profile/review" ? 1
    : path.startsWith("/schemes") ? 2 : path === "/documents" ? 3 : path === "/readiness" ? 4 : undefined;
  if (stage === undefined) return undefined;
  const step = { en: "Step", hi: "चरण", mr: "टप्पा" }[language];
  return step + " " + (stage + 1) + "/" + stages.length + " · " + stages[stage];
}
