import type { LanguageCode } from "../lib/types";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CitizenNeedLink {
  id: string;
  label: string;
  description: string;
  to: string;
}

export interface PortalCopy {
  topNotice: string;
  languageLabel: string;
  tagline: string;
  navHome: string;
  navFindSchemes: string;
  navExploreSchemes: string;
  navHowItWorks: string;
  navHelp: string;
  headerActionNew: string;
  savedAnswersLink: string;
  skipToContent: string;
  menuButton: string;

  heroEyebrow: string;
  heroHeading: string;
  heroSubtext: string;
  heroImageAlt: string;
  searchPlaceholder: string;
  searchHint: string;
  searchButton: string;
  searchExamplesLabel: string;
  searchExamples: { label: string; to: string }[];
  primaryCta: string;
  secondaryCta: string;
  heroPreviewTitle: string;
  heroPreviewLabel: string;
  heroPreviewSource: string;
  heroPreviewNotice: string;
  heroPreviewFind: string;
  heroImageTagline: string;

  entryHeading: string;
  entryFindTitle: string;
  entryFindDesc: string;
  entryFindCta: string;
  entrySearchTitle: string;
  entrySearchDesc: string;
  entrySearchCta: string;
  entryDocsTitle: string;
  entryDocsDesc: string;
  entryDocsCta: string;

  browseSectionTitle: string;
  browseTabNeeds: string;
  browseTabCategories: string;
  browseTabJurisdiction: string;
  needsSubtext: string;
  citizenNeeds: CitizenNeedLink[];

  categoriesMaharashtra: string;
  categoriesCentral: string;

  previewHeading: string;
  previewNotice: string;
  previewColScheme: string;
  previewColForWhom: string;
  previewColStatus: string;
  previewColAction: string;
  previewStatusSnapshot: string;
  previewStatusDemo: string;
  previewViewAction: string;

  howWorksEyebrow: string;
  howWorksHeading: string;
  howWorksSteps: { num: string; title: string; desc: string }[];

  aboutHeading: string;
  aboutBody: string;
  faqHeading: string;
  faqs: FaqItem[];

  helpHeading: string;
  helpBody: string;
  helpCta: string;
  disclaimerHeading: string;
  disclaimerBody: string;

  footerAboutTitle: string;
  footerAboutBody: string;
  footerLinksTitle: string;
  footerPrivacyTitle: string;
  footerPrivacyBody: string;
  footerNoticeTitle: string;
  footerNoticeBody: string;
}

const COPY: Record<LanguageCode, PortalCopy> = {
  en: {
    topNotice: "Independent citizen assistance portal · Not an official government website",
    languageLabel: "Language",
    tagline: "Discover welfare schemes and prepare required documents",
    navHome: "Home",
    navFindSchemes: "Find schemes",
    navExploreSchemes: "Explore schemes",
    navHowItWorks: "How it works",
    navHelp: "Help",
    headerActionNew: "Find schemes for me",
    savedAnswersLink: "My saved answers",
    skipToContent: "Skip to main content",
    menuButton: "Menu",

    heroEyebrow: "Maharashtra & Central schemes",
    heroHeading: "Which schemes can I apply for?",
    heroSubtext:
      "Discover benefits you may qualify for and get a checklist of documents to prepare before you apply.",
    heroImageAlt: "Smiling Indian farmer standing near green agricultural crops",
    searchPlaceholder: "Search schemes by name or keyword",
    searchHint: "Search schemes",
    searchButton: "Search",
    searchExamplesLabel: "Suggested searches",
    searchExamples: [
      { label: "Help for farmers", to: "/schemes?category=Agriculture+%26+Farmers" },
      { label: "Student scholarship", to: "/schemes?category=Education+%26+Scholarships" },
      { label: "Housing assistance", to: "/schemes?q=housing" },
      { label: "Pension", to: "/schemes?q=pension" },
      { label: "Healthcare support", to: "/schemes?q=health" },
    ],
    primaryCta: "Find schemes for me",
    secondaryCta: "Browse all schemes",
    heroPreviewTitle: "Explore schemes",
    heroPreviewLabel: "Local preview",
    heroPreviewSource: "From the demonstration catalogue",
    heroPreviewNotice: "Sample entries are locally curated previews. Check each source status before relying on scheme details.",
    heroPreviewFind: "Find schemes for me",
    heroImageTagline: "Understand schemes. Prepare with confidence.",

    entryHeading: "Get started in 3 easy steps",
    entryFindTitle: "Find schemes for me",
    entryFindDesc: "Answer a few questions",
    entryFindCta: "Answer simple questions",
    entrySearchTitle: "Search for a scheme",
    entrySearchDesc: "Know what you need",
    entrySearchCta: "Open scheme directory",
    entryDocsTitle: "Get help with documents",
    entryDocsDesc: "Know what to prepare",
    entryDocsCta: "Open checklist",

    browseSectionTitle: "Explore schemes",
    browseTabNeeds: "Citizen needs",
    browseTabCategories: "Scheme categories",
    browseTabJurisdiction: "Maharashtra / Central",
    needsSubtext: "Choose a group or category below to explore relevant schemes.",
    citizenNeeds: [
      {
        id: "farmers",
        label: "Farmers",
        description: "Farm income & land record support",
        to: "/schemes?category=Agriculture+%26+Farmers",
      },
      {
        id: "students",
        label: "Students",
        description: "Scholarships & tuition fee support",
        to: "/schemes?category=Education+%26+Scholarships",
      },
      {
        id: "women",
        label: "Women & families",
        description: "Family welfare & monthly support",
        to: "/schemes?category=Women+%26+Child+Welfare",
      },
      {
        id: "workers",
        label: "Workers & trainees",
        description: "Skill training & livelihood support",
        to: "/schemes?category=Skill+%26+Livelihood",
      },
      {
        id: "seniors",
        label: "Senior citizens",
        description: "Pension & elder support",
        to: "/schemes?q=pension",
      },
      {
        id: "pwd",
        label: "Persons with disabilities",
        description: "Check tailored eligibility options",
        to: "/profile",
      },
      {
        id: "business",
        label: "Small business owners",
        description: "Self-employment & training programs",
        to: "/schemes?category=Skill+%26+Livelihood",
      },
      {
        id: "general",
        label: "Any citizen / not sure",
        description: "Answer simple questions to discover options",
        to: "/profile",
      },
    ],

    categoriesMaharashtra: "Maharashtra state schemes",
    categoriesCentral: "Central government schemes",

    previewHeading: "Explore scheme information",
    previewNotice:
      "Browse a few entries from the directory. Check each source status and the linked official information before acting.",
    previewColScheme: "Scheme name",
    previewColForWhom: "Who it is for & jurisdiction",
    previewColStatus: "Data label",
    previewColAction: "Next step",
    previewStatusSnapshot: "Source review pending",
    previewStatusDemo: "Synthetic demo example",
    previewViewAction: "View details",

    howWorksEyebrow: "How it works",
    howWorksHeading: "Easy steps to check schemes and prepare documents",
    howWorksSteps: [
      {
        num: "1",
        title: "Enter basic details",
        desc: "Create a demo profile to begin. Choose 'I don't know' for any detail you are unsure about.",
      },
      {
        num: "2",
        title: "Discover suitable schemes",
        desc: "See which schemes may suit you and which simple detail or certificate is still needed.",
      },
      {
        num: "3",
        title: "Prepare documents & apply",
        desc: "Review required documents in order, then visit the official government portal to apply.",
      },
    ],

    aboutHeading: "About NagrikSetu",
    aboutBody:
      "NagrikSetu is a citizen-first welfare discovery and pre-application preparation guide built for INCURSION 2027 (GW-2). It helps ordinary citizens, family members, and Common Service Centre (CSC) operators check potential eligibility and gather the right certificates before visiting official portals.",
    faqHeading: "Frequently asked questions",
    faqs: [
      {
        question: "Is NagrikSetu an official government website?",
        answer:
          "No. NagrikSetu is an independent assistance tool. It helps you understand scheme conditions and prepare documents before you apply on an official government website.",
      },
      {
        question: "Do I need to enter my Aadhaar number, bank account number, or OTP?",
        answer:
          "No. NagrikSetu never asks for Aadhaar numbers, PAN numbers, bank account numbers, passwords, or OTPs. Do not upload real certificates here.",
      },
      {
        question: "What if I do not know my exact family income or some details?",
        answer:
          "You can choose 'I don't know' for any field you are unsure about. NagrikSetu will clearly tell you what extra detail is needed instead of guessing.",
      },
      {
        question: "Can I apply for a scheme directly inside NagrikSetu?",
        answer:
          "No. You can review scheme conditions and prepare your documents here. Use the linked official portal to apply.",
      },
    ],

    helpHeading: "Help & citizen support",
    helpBody:
      "Need help answering questions, assisting a family member, or checking what information is safe to enter?",
    helpCta: "Visit help & support",
    disclaimerHeading: "Privacy & official source notice",
    disclaimerBody:
      "Browsing is open to everyone. A tab-local demo profile is needed for scheme checks. Catalogue entries are source-linked screening snapshots and require review. Final approval belongs to the official department.",

    footerAboutTitle: "NagrikSetu",
    footerAboutBody:
      "An independent guide to Maharashtra and Central schemes, eligibility checks and document preparation.",
    footerLinksTitle: "Quick links",
    footerPrivacyTitle: "Your privacy",
    footerPrivacyBody:
      "Use synthetic answers only. Never enter Aadhaar, PAN, bank account numbers, OTPs, or upload real certificates.",
    footerNoticeTitle: "Official disclaimer",
    footerNoticeBody:
      "Not affiliated with or endorsed by the Government of India or Government of Maharashtra. Official portals govern all applications.",
  },
  hi: {
    topNotice: "स्वतंत्र नागरिक सहायता पोर्टल · यह आधिकारिक सरकारी वेबसाइट नहीं है",
    languageLabel: "भाषा",
    tagline: "सरकारी योजनाएँ खोजने और दस्तावेज़ तैयार करने में सरल सहायता",
    navHome: "होम",
    navFindSchemes: "योजनाएँ खोजें",
    navExploreSchemes: "सभी योजनाएँ देखें",
    navHowItWorks: "यह कैसे काम करता है",
    navHelp: "सहायता",
    headerActionNew: "मेरे लिए योजनाएँ खोजें",
    savedAnswersLink: "मेरे सहेजे गए उत्तर",
    skipToContent: "मुख्य सामग्री पर जाएँ",
    menuButton: "मेनू",

    heroEyebrow: "महाराष्ट्र एवं केंद्रीय जन-कल्याण सहायता",
    heroHeading: "वे सरकारी योजनाएँ खोजें जिनके लिए आप पात्र हो सकते हैं",
    heroSubtext:
      "सरकारी योजनाओं को खोजने और आवेदन करने का तरीका समझने के लिए कुछ आसान सवालों के जवाब दें।",
    heroImageAlt: "हरे खेत के पास मुस्कुराते हुए भारतीय किसान",
    searchPlaceholder: "योजना के नाम या अपनी ज़रूरत से खोजें...",
    searchHint: "योजना खोजें",
    searchButton: "खोजें",
    searchExamplesLabel: "प्रमुख खोज:",
    searchExamples: [
      { label: "किसानों के लिए मदद", to: "/schemes?category=Agriculture+%26+Farmers" },
      { label: "छात्र छात्रवृत्ति", to: "/schemes?category=Education+%26+Scholarships" },
      { label: "आवास सहायता", to: "/schemes?q=housing" },
      { label: "पेंशन", to: "/schemes?q=pension" },
      { label: "स्वास्थ्य सहायता", to: "/schemes?q=health" },
    ],
    primaryCta: "मेरे लिए योजनाएँ खोजें",
    secondaryCta: "सभी योजनाएँ देखें",
    heroPreviewTitle: "योजनाएँ देखें",
    heroPreviewLabel: "स्थानीय पूर्वावलोकन",
    heroPreviewSource: "डेमो सूची से योजनाएँ",
    heroPreviewNotice: "ये स्थानीय रूप से तैयार किए गए नमूने हैं। योजना की जानकारी पर भरोसा करने से पहले स्रोत की स्थिति देखें।",
    heroPreviewFind: "मेरे लिए योजनाएँ खोजें",
    heroImageTagline: "योजनाओं को समझें। तैयारी के साथ आगे बढ़ें।",

    entryHeading: "3 आसान चरणों में शुरुआत करें",
    entryFindTitle: "मेरे लिए योजनाएँ खोजें",
    entryFindDesc: "कुछ आसान सवालों के जवाब दें",
    entryFindCta: "आसान सवाल शुरू करें",
    entrySearchTitle: "योजना खोजें",
    entrySearchDesc: "जानें आपको क्या चाहिए",
    entrySearchCta: "योजना सूची खोजें",
    entryDocsTitle: "दस्तावेज़ों में मदद लें",
    entryDocsDesc: "जानें क्या तैयार करना है",
    entryDocsCta: "दस्तावेज़ गाइड देखें",

    browseSectionTitle: "अपनी आवश्यकता और श्रेणियों के आधार पर योजनाएँ खोजें",
    browseTabNeeds: "नागरिक आवश्यकताएँ",
    browseTabCategories: "योजना श्रेणियाँ",
    browseTabJurisdiction: "महाराष्ट्र / केंद्र",
    needsSubtext: "संबंधित योजनाएँ देखने के लिए नीचे कोई वर्ग या श्रेणी चुनें।",
    citizenNeeds: [
      {
        id: "farmers",
        label: "किसान और कृषि श्रमिक",
        description: "किसान सहायता और भूमि रिकॉर्ड जानकारी",
        to: "/schemes?category=Agriculture+%26+Farmers",
      },
      {
        id: "students",
        label: "छात्र एवं विद्यार्थी",
        description: "छात्रवृत्ति, शिक्षण शुल्क और पढ़ाई सहायता",
        to: "/schemes?category=Education+%26+Scholarships",
      },
      {
        id: "women",
        label: "महिलाएँ और परिवार",
        description: "परिवार कल्याण और वित्तीय सहायता",
        to: "/schemes?category=Women+%26+Child+Welfare",
      },
      {
        id: "workers",
        label: "दिहाड़ी और श्रमिक",
        description: "कौशल प्रशिक्षण और आजीविका सहायता",
        to: "/schemes?category=Skill+%26+Livelihood",
      },
      {
        id: "seniors",
        label: "वरिष्ठ नागरिक",
        description: "पेंशन और वरिष्ठ नागरिक सहायता",
        to: "/schemes?q=pension",
      },
      {
        id: "pwd",
        label: "दिव्यांगजन",
        description: "सरल प्रश्नों द्वारा उपयुक्त विकल्प देखें",
        to: "/profile",
      },
      {
        id: "business",
        label: "छोटे व्यवसाय और स्वरोज़गार",
        description: "प्रशिक्षण और स्वरोज़गार सहायता",
        to: "/schemes?category=Skill+%26+Livelihood",
      },
      {
        id: "general",
        label: "कोई भी नागरिक / अनिश्चित",
        description: "विकल्प देखने के लिए कुछ आसान सवालों के जवाब दें",
        to: "/profile",
      },
    ],

    categoriesMaharashtra: "महाराष्ट्र राज्य योजनाएँ",
    categoriesCentral: "केंद्र सरकार की योजनाएँ",

    previewHeading: "योजना की जानकारी देखें",
    previewNotice:
      "निर्देशिका की कुछ प्रविष्टियाँ देखें। आगे बढ़ने से पहले हर स्रोत की स्थिति और आधिकारिक जानकारी जाँचें।",
    previewColScheme: "योजना का नाम",
    previewColForWhom: "किसके लिए है",
    previewColStatus: "डेटा स्थिति",
    previewColAction: "अगला कदम",
    previewStatusSnapshot: "स्रोत की जाँच बाकी",
    previewStatusDemo: "डेमो उदाहरण",
    previewViewAction: "विवरण देखें",

    howWorksEyebrow: "यह कैसे काम करता है",
    howWorksHeading: "सरकारी योजनाएँ खोजने और दस्तावेज़ तैयार करने के 3 आसान चरण",
    howWorksSteps: [
      {
        num: "1",
        title: "सामान्य जानकारी भरें",
        desc: "जाँच शुरू करने के लिए डेमो प्रोफ़ाइल बनाएँ। संदेह हो तो 'मुझे नहीं पता' चुनें।",
      },
      {
        num: "2",
        title: "उपयुक्त योजनाएँ देखें",
        desc: "सरल भाषा में जानें कि कौन सी योजना आपके लिए उपयुक्त हो सकती है।",
      },
      {
        num: "3",
        title: "दस्तावेज़ तैयार कर आवेदन करें",
        desc: "आवश्यक दस्तावेज़ों की सूची देखें और आधिकारिक पोर्टल पर आवेदन करें।",
      },
    ],

    aboutHeading: "नागरिकसेतु के बारे में",
    aboutBody:
      "नागरिकसेतु INCURSION 2027 (GW-2) के लिए बनाया गया एक सरल नागरिक सहायता पोर्टल है, जो नागरिकों, परिवार के सदस्यों और CSC ऑपरेटरों को आधिकारिक आवेदन से पहले सही जानकारी व दस्तावेज़ तैयार करने में मदद करता है।",
    faqHeading: "अक्सर पूछे जाने वाले प्रश्न",
    faqs: [
      {
        question: "क्या नागरिकसेतु एक आधिकारिक सरकारी वेबसाइट है?",
        answer:
          "नहीं। नागरिकसेतु एक स्वतंत्र सूचनात्मक सहायक पोर्टल है। यह आधिकारिक सरकारी पोर्टल पर जाने से पहले तैयारी करने में मदद करता है।",
      },
      {
        question: "क्या मुझे आधार नंबर, बैंक खाता नंबर या OTP दर्ज करना होगा?",
        answer:
          "नहीं। यह पोर्टल कभी भी आधार, पैन, बैंक खाता संख्या, पासवर्ड या OTP नहीं माँगता।",
      },
      {
        question: "अगर मुझे अपनी सही वार्षिक पारिवारिक आय नहीं पता तो क्या करें?",
        answer:
          "आप किसी भी प्रश्न में 'मुझे नहीं पता' चुन सकते हैं। सिस्टम अनुमान लगाने के बजाय स्पष्ट बताएगा कि कौन सी जानकारी चाहिए।",
      },
      {
        question: "क्या मैं नागरिकसेतु के अंदर ही योजना के लिए आवेदन कर सकता हूँ?",
        answer:
          "नहीं। नागरिकसेतु पात्रता व दस्तावेज़ तैयारी में मदद करता है और अंतिम आवेदन के लिए आपको आधिकारिक सरकारी वेबसाइट पर ले जाता है।",
      },
    ],

    helpHeading: "सहायता एवं नागरिक समर्थन",
    helpBody:
      "पोर्टल के उपयोग, परिवार की मदद करने या गोपनीयता नियमों को समझने के लिए सहायता पृष्ठ देखें।",
    helpCta: "सहायता पृष्ठ खोलें",
    disclaimerHeading: "गोपनीयता एवं आधिकारिक स्रोत सूचना",
    disclaimerBody:
      "योजनाएँ देखने के लिए साइन-इन आवश्यक नहीं है। वर्तमान सूची स्थानीय पूर्वावलोकन और डेमो उदाहरणों पर आधारित है (लाइव myScheme API जुड़ा नहीं है)। अंतिम निर्णय केवल संबंधित सरकारी विभाग का होता है।",

    footerAboutTitle: "नागरिकसेतु",
    footerAboutBody: "नागरिकों के लिए सरल योजना खोज और दस्तावेज़ तैयारी सहायक (INCURSION 2027 · GW-2)।",
    footerLinksTitle: "त्वरित लिंक",
    footerPrivacyTitle: "आपकी गोपनीयता",
    footerPrivacyBody: "केवल नमूना जानकारी दें। आधार, पैन, बैंक खाता संख्या या OTP कभी दर्ज न करें।",
    footerNoticeTitle: "आधिकारिक सूचना",
    footerNoticeBody: "भारत सरकार या महाराष्ट्र सरकार से संबद्ध नहीं है। आधिकारिक पोर्टल ही अंतिम मान्य हैं।",
  },
  mr: {
    topNotice: "स्वतंत्र नागरिक सहाय्य पोर्टल · हे अधिकृत सरकारी संकेतस्थळ नाही",
    languageLabel: "भाषा",
    tagline: "शासकीय योजना शोधण्यासाठी व कागदपत्रे तयार करण्यासाठी सोपे सहाय्य",
    navHome: "मुख्यपृष्ठ",
    navFindSchemes: "योजना शोधा",
    navExploreSchemes: "सर्व योजना पहा",
    navHowItWorks: "कार्यपद्धती",
    navHelp: "मदत",
    headerActionNew: "माझ्यासाठी योजना शोधा",
    savedAnswersLink: "माझी जतन केलेली माहिती",
    skipToContent: "मुख्य मजकुराकडे जा",
    menuButton: "मेनू",

    heroEyebrow: "महाराष्ट्र व केंद्र शासन कल्याणकारी योजना सहाय्य",
    heroHeading: "तुम्ही पात्र असू शकता अशा शासकीय योजना शोधा",
    heroSubtext:
      "शासकीय योजना शोधण्यासाठी आणि अर्ज करण्याची पद्धत समजून घेण्यासाठी काही सोप्या प्रश्नांची उत्तरे द्या.",
    heroImageAlt: "हिरव्या शेताजवळ उभे असलेले भारतीय शेतकरी",
    searchPlaceholder: "योजनेचे नाव किंवा तुम्हाला हवी असलेली मदत शोधा...",
    searchHint: "योजना शोधा",
    searchButton: "शोधा",
    searchExamplesLabel: "नेहमीचे शोध:",
    searchExamples: [
      { label: "शेतकऱ्यांसाठी मदत", to: "/schemes?category=Agriculture+%26+Farmers" },
      { label: "विद्यार्थी शिष्यवृत्ती", to: "/schemes?category=Education+%26+Scholarships" },
      { label: "घरकुल मदत", to: "/schemes?q=housing" },
      { label: "निवृत्तीवेतन (पेन्शन)", to: "/schemes?q=pension" },
      { label: "आरोग्य सहाय्य", to: "/schemes?q=health" },
    ],
    primaryCta: "माझ्यासाठी योजना शोधा",
    secondaryCta: "सर्व योजना पहा",
    heroPreviewTitle: "योजना पहा",
    heroPreviewLabel: "स्थानिक पूर्वावलोकन",
    heroPreviewSource: "डेमो यादीतील योजना",
    heroPreviewNotice: "ही स्थानिकरीत्या तयार केलेली नमुना माहिती आहे. तपशीलांवर अवलंबून राहण्यापूर्वी स्रोताची स्थिती तपासा.",
    heroPreviewFind: "माझ्यासाठी योजना शोधा",
    heroImageTagline: "योजना समजून घ्या. आत्मविश्वासाने तयारी करा.",

    entryHeading: "3 सोप्या टप्प्यांत सुरुवात करा",
    entryFindTitle: "माझ्यासाठी योजना शोधा",
    entryFindDesc: "काही सोप्या प्रश्नांची उत्तरे द्या",
    entryFindCta: "सोपे प्रश्न सुरू करा",
    entrySearchTitle: "योजना शोधा",
    entrySearchDesc: "तुम्हाला काय हवे ते जाणून घ्या",
    entrySearchCta: "योजना यादी शोधा",
    entryDocsTitle: "कागदपत्रांसाठी मदत",
    entryDocsDesc: "काय तयार ठेवायचे ते जाणून घ्या",
    entryDocsCta: "कागदपत्र यादी पहा",

    browseSectionTitle: "तुमच्या गरजेनुसार व प्रकारानुसार योजना शोधा",
    browseTabNeeds: "नागरिक गरजा",
    browseTabCategories: "योजना प्रकार",
    browseTabJurisdiction: "महाराष्ट्र / केंद्र",
    needsSubtext: "संबंधित योजना पाहण्यासाठी खालील गट किंवा प्रकार निवडा.",
    citizenNeeds: [
      {
        id: "farmers",
        label: "शेतकरी व शेतमजूर",
        description: "शेतकरी मदत व जमीन नोंदी सहाय्य",
        to: "/schemes?category=Agriculture+%26+Farmers",
      },
      {
        id: "students",
        label: "विद्यार्थी",
        description: "शिष्यवृत्ती व शिक्षण शुल्क सहाय्य",
        to: "/schemes?category=Education+%26+Scholarships",
      },
      {
        id: "women",
        label: "महिला व कुटुंबे",
        description: "आर्थिक मदत व कुटुंब कल्याण योजना",
        to: "/schemes?category=Women+%26+Child+Welfare",
      },
      {
        id: "workers",
        label: "रोजंदारी व कामगार",
        description: "कौशल्य प्रशिक्षण व उपजीविका मदत",
        to: "/schemes?category=Skill+%26+Livelihood",
      },
      {
        id: "seniors",
        label: "ज्येष्ठ नागरिक",
        description: "पेन्शन व ज्येष्ठ नागरिक सहाय्य",
        to: "/schemes?q=pension",
      },
      {
        id: "pwd",
        label: "दिव्यांग व्यक्ती",
        description: "सोप्या प्रश्नांद्वारे योग्य पर्याय पहा",
        to: "/profile",
      },
      {
        id: "business",
        label: "लघु व्यवसाय व स्वयंरोजगार",
        description: "प्रशिक्षण व व्यवसाय सहाय्य",
        to: "/schemes?category=Skill+%26+Livelihood",
      },
      {
        id: "general",
        label: "सर्वसामान्य नागरिक / खात्री नाही",
        description: "पर्याय पाहण्यासाठी काही सोप्या प्रश्नांची उत्तरे द्या",
        to: "/profile",
      },
    ],

    categoriesMaharashtra: "महाराष्ट्र राज्य योजना",
    categoriesCentral: "केंद्र सरकारच्या योजना",

    previewHeading: "योजनांची माहिती पाहा",
    previewNotice:
      "निर्देशिकेतील काही नोंदी पाहा. पुढे जाण्यापूर्वी स्रोताची स्थिती आणि अधिकृत माहिती तपासा.",
    previewColScheme: "योजनेचे नाव",
    previewColForWhom: "कोणासाठी आहे",
    previewColStatus: "माहिती स्थिती",
    previewColAction: "पुढील पाऊल",
    previewStatusSnapshot: "स्रोत तपासणी बाकी",
    previewStatusDemo: "नमुना उदाहरण",
    previewViewAction: "तपशील पहा",

    howWorksEyebrow: "कार्यपद्धती",
    howWorksHeading: "योजना शोधण्यासाठी व कागदपत्रे तयार करण्यासाठी ३ सोपे टप्पे",
    howWorksSteps: [
      {
        num: "1",
        title: "मूलभूत माहिती भरा",
        desc: "तपासणीसाठी नमुना प्रोफाइल तयार करा. माहिती नसल्यास 'मला माहीत नाही' निवडा.",
      },
      {
        num: "2",
        title: "योग्य योजना पहा",
        desc: "योजना कोणासाठी आहे आणि कोणती अतिरिक्त माहिती हवी ते सोप्या भाषेत पहा.",
      },
      {
        num: "3",
        title: "कागदपत्रे तयार करून अर्ज करा",
        desc: "कोणती प्रमाणपत्रे आधी तयार ठेवावीत ते पहा आणि अधिकृत सरकारी पोर्टलवर जा.",
      },
    ],

    aboutHeading: "नागरिकसेतु विषयी",
    aboutBody:
      "नागरिकसेतु हे INCURSION 2027 (GW-2) अंतर्गत नागरिक, कुटुंबीय आणि CSC केंद्र चालकांसाठी बनवलेले सोपे पूर्व-अर्ज सहाय्य पोर्टल आहे.",
    faqHeading: "नेहमी विचारले जाणारे प्रश्न",
    faqs: [
      {
        question: "नागरिकसेतु हे अधिकृत सरकारी पोर्टल आहे का?",
        answer:
          "नाही. नागरिकसेतु हे स्वतंत्र सहाय्य पोर्टल आहे. अधिकृत सरकारी वेबसाइटवर अर्ज करण्यापूर्वी तयारी करण्यासाठी हे मदत करते.",
      },
      {
        question: "मला आधार क्रमांक, बँक खाते क्रमांक किंवा OTP द्यावा लागेल का?",
        answer:
          "नाही. नागरिकसेतु कधीही आधार, पॅन, बँक खाते क्रमांक, पासवर्ड किंवा OTP विचारत नाही.",
      },
      {
        question: "मला कुटुंबाचे नेमके वार्षिक उत्पन्न माहीत नसेल तर काय करावे?",
        answer:
          "तुम्ही कोणत्याही प्रश्नासाठी 'मला माहीत नाही' निवडू शकता. प्रणाली चुकीचा अंदाज न लावता कोणती माहिती हवी ते सांगते.",
      },
      {
        question: "मी थेट नागरिकसेतुवरच योजनेसाठी अर्ज करू शकतो का?",
        answer:
          "नाही. नागरिकसेतु तुम्हाला अटी व कागदपत्रे समजून घेण्यास मदत करते आणि नंतर अधिकृत शासकीय पोर्टलवर नेते.",
      },
    ],

    helpHeading: "मदत व नागरिक सहाय्य",
    helpBody:
      "पोर्टल कसे वापरावे, कुटुंबाला कशी मदत करावी किंवा कोणती माहिती देऊ नये हे जाणून घेण्यासाठी मदत पृष्ठ पहा.",
    helpCta: "मदत पृष्ठ उघडा",
    disclaimerHeading: "गोपनीयता व अधिकृत स्रोत सूचना",
    disclaimerBody:
      "योजना पाहण्यासाठी साइन-इन आवश्यक नाही. सध्याच्या नोंदी स्थानिक पूर्वावलोकन व नमुना उदाहरणांवर आधारित आहेत (थेट myScheme API जोडलेले नाही). अंतिम पात्रता व मंजुरी फक्त संबंधित शासकीय विभागाकडे असते.",

    footerAboutTitle: "नागरिकसेतु",
    footerAboutBody: "नागरिकांसाठी सोपी योजना शोध व कागदपत्र पूर्वतयारी मदत (INCURSION 2027 · GW-2).",
    footerLinksTitle: "महत्त्वाचे दुवे",
    footerPrivacyTitle: "तुमची गोपनीयता",
    footerPrivacyBody: "फक्त नमुना माहिती द्या. आधार, पॅन, बँक खाते क्रमांक किंवा OTP देऊ नका.",
    footerNoticeTitle: "अधिकृत अस्वीकरण",
    footerNoticeBody: "भारत सरकार किंवा महाराष्ट्र शासनाशी संलग्न नाही. सर्व अंतिम निर्णय अधिकृत पोर्टलवरच होतात.",
  },
};

export function getPortalCopy(lang: LanguageCode): PortalCopy {
  return COPY[lang] ?? COPY.en;
}
