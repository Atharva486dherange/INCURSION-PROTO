import type { LanguageCode, SchemeCategory } from "../lib/types";

// The same eight illustrations identify categories in browsing, results and checklists.
const art = {
  "Agriculture & Farmers": {
    mr: "शेती आणि शेतकरी", hi: "कृषि और किसान", ink: "#217657", fill: "#e2f4df",
    image: <><circle cx="47" cy="17" r="7" fill="#f9b332" stroke="none" /><path d="M31 48V26M31 36C18 36 12 29 12 19c10 0 19 4 19 17ZM31 30c0-12 6-18 13-20 1 9-2 17-13 20ZM32 42c2-10 9-14 21-14-3 10-11 14-21 14Z" fill="#78bd6b" /><path d="M10 52q20-14 44-1M17 56q8-6 14-7m1 8q6-5 12-8" /></>,
  },
  "Education & Scholarships": {
    mr: "शिक्षण आणि शिष्यवृत्ती", hi: "शिक्षा और छात्रवृत्ति", ink: "#325596", fill: "#e7efff",
    image: <><path d="M14 27v12q18 13 36 0V27" fill="#739bdc" /><path d="M5 23 32 11l27 12-27 12Z" fill="#4267ad" /><path d="m32 23 21 6v15" stroke="#ef9b26" strokeWidth="3.5" /><path d="M13 48q14 8 32 1v5q-17 5-32-1Z" fill="white" /></>,
  },
  "Women & Child Welfare": {
    mr: "महिला व बालकल्याण", hi: "महिला और बाल कल्याण", ink: "#a43b58", fill: "#ffe7eb",
    image: <><circle cx="25" cy="18" r="8" fill="#e48381" /><circle cx="43" cy="31" r="6" fill="#f7b865" /><path d="M13 53v-9c0-18 13-22 21-10l7 6 9-2c7 0 3 9-10 11l-15-8" fill="#ee8798"/><path d="m33 53 2-6m17-7v13M10 26q4-3 5-8" /></>,
  },
  "Skill & Livelihood": {
    mr: "कौशल्य आणि रोजगार", hi: "कौशल और रोजगार", ink: "#975116", fill: "#fff2d9",
    image: <><path d="M23 24v-9h18v9" strokeWidth="4"/><rect x="8" y="23" width="48" height="31" rx="5" fill="#f8bd62"/><path d="M8 29q24 17 48 0" /><rect x="28" y="35" width="8" height="8" rx="1" fill="white"/></>,
  },
  "Pensions & Social Security": {
    mr: "निवृत्तीवेतन आणि सुरक्षा", hi: "पेंशन और सामाजिक सुरक्षा", ink: "#684499", fill: "#f1e7fc",
    image: <><path d="M32 9q8 7 20 8v11q0 18-20 28Q12 46 12 28V17q12-1 20-8Z" fill="#b699db"/><path d="M24 21h16m-16 6h16m-16-6c14 0 14 12 0 12l12 11" stroke="white" strokeWidth="3.6"/></>,
  },
  "Health & Wellness": {
    mr: "आरोग्य आणि कल्याण", hi: "स्वास्थ्य और कल्याण", ink: "#b83c38", fill: "#ffe9e3",
    image: <><path d="M32 54 11 33C-1 16 20 3 32 18 44 3 65 16 53 33Z" fill="#ed7460"/><path d="M21 30h22M32 20v20" stroke="white" strokeWidth="6"/></>,
  },
  "Banking & Insurance": {
    mr: "बँकिंग आणि विमा", hi: "बैंकिंग और बीमा", ink: "#155a80", fill: "#def2fc",
    image: <><path d="M7 23 32 9l25 14Z" fill="#4c96be" /><path d="M15 28v18m11-18v18m12-18v18m11-18v18" strokeWidth="5"/><path d="M10 48h44M6 54h52" /><circle cx="32" cy="17" r="2" fill="#fff" stroke="none"/></>,
  },
  "Housing & Energy": {
    mr: "गृहनिर्माण आणि ऊर्जा", hi: "आवास और ऊर्जा", ink: "#26736c", fill: "#dbf3ef",
    image: <><circle cx="46" cy="16" r="9" fill="#ffb840" stroke="none"/><path d="M13 30v22h38V30L32 14Z" fill="#71c3b3"/><path d="M6 33 32 11l26 22" strokeWidth="4"/><path d="m34 25-10 13h7l-1 9 10-13h-7Z" fill="white" stroke="white" /></>,
  },
} satisfies Record<SchemeCategory, { mr: string; hi: string; ink: string; fill: string; image: React.ReactNode }>;

export function topicTitle(category: SchemeCategory, lang: LanguageCode) {
  return lang === "en" ? category : art[category][lang];
}

export function TopicArt({ category }: { category: SchemeCategory }) {
  const { ink, fill, image } = art[category];
  return (
    <svg className="category-illustration" viewBox="0 0 64 64" width="66" height="66" aria-hidden="true"
      fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="32" fill={fill} stroke="none" />
      <g transform="translate(7 6) scale(.79)">{image}</g>
    </svg>
  );
}
