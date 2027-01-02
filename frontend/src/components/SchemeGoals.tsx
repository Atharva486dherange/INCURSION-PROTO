import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import type { LanguageCode } from "../lib/types";
import { catalogueService } from "../services/catalogueService";

const goals = [
  {
    slugs: ["mh-post-matric-freeship-sc", "mh-post-matric-scholarship-sc", "mh-post-matric-st", "mh-construction-school"],
    copy: {
      en: ["Help pay school or college fees", "Fee waivers, scholarships and school assistance"],
      hi: ["स्कूल या कॉलेज की फीस में मदद", "शुल्क छूट, छात्रवृत्ति और स्कूली सहायता"],
      mr: ["शाळा किंवा महाविद्यालयाच्या शुल्कासाठी मदत", "शुल्क सवलत, शिष्यवृत्ती आणि शालेय सहाय्य"],
    },
  },
  {
    slugs: ["in-e-shram", "mh-construction-worker", "in-vishwakarma"],
    copy: {
      en: ["Find support for my work or trade", "Worker registration and support for artisans"],
      hi: ["अपने काम या हुनर के लिए मदद खोजें", "कामगार पंजीकरण और कारीगरों के लिए सहायता"],
      mr: ["काम किंवा व्यवसायासाठी मदत शोधा", "कामगार नोंदणी आणि कारागिरांसाठी सहाय्य"],
    },
  },
  {
    slugs: ["mh-shravan-bal", "in-ayushman-70"],
    copy: {
      en: ["Support an older family member", "Pension assistance and hospital cover for seniors"],
      hi: ["परिवार के बुज़ुर्ग सदस्य की मदद", "वरिष्ठ नागरिकों के लिए पेंशन और अस्पताल का कवर"],
      mr: ["कुटुंबातील ज्येष्ठ व्यक्तीला मदत", "ज्येष्ठांसाठी निवृत्तीवेतन सहाय्य आणि रुग्णालयीन संरक्षण"],
    },
  },
  {
    slugs: ["in-pm-sym", "in-atal-pension"],
    copy: {
      en: ["Plan for retirement", "Explore schemes you can contribute to while working"],
      hi: ["सेवानिवृत्ति की तैयारी करें", "काम करते समय अंशदान वाली योजनाएँ देखें"],
      mr: ["निवृत्तीची तयारी करा", "काम करताना हप्ता भरता येतील अशा योजना पहा"],
    },
  },
  {
    slugs: ["in-pm-ujjwala", "in-pm-surya-ghar"],
    copy: {
      en: ["Find help with home energy", "Cooking gas connections and rooftop solar"],
      hi: ["घर की ऊर्जा ज़रूरतों के लिए मदद", "रसोई गैस कनेक्शन और छत पर सौर ऊर्जा"],
      mr: ["घरगुती ऊर्जेसाठी मदत शोधा", "स्वयंपाकाचा गॅस आणि छतावरील सौर ऊर्जा"],
    },
  },
] satisfies { slugs: string[]; copy: Record<LanguageCode, [string, string]> }[];

export function SchemeGoals({ language, count }: { language: LanguageCode; count: (total: number) => string }) {
  return <div className="scheme-goals">
    {goals.map(({ slugs, copy }) => {
      const [title, description] = copy[language];
      const schemes = slugs.map(slug => catalogueService.getSchemeBySlug(slug)).filter(scheme => scheme !== null);
      if (!schemes.length) return null;
      return <details key={slugs[0]} name="home-scheme-goals">
        <summary>
          <span className="goal-copy"><strong>{title}</strong><small>{description}</small></span>
          <span className="goal-count">{count(schemes.length)}</span>
          <ChevronDown size={19} aria-hidden="true"/>
        </summary>
        <ul>
          {schemes.map(scheme => <li key={scheme.slug}>
            <Link to={"/schemes/" + scheme.slug}>{scheme.name}<ArrowRight size={16} aria-hidden="true"/></Link>
          </li>)}
        </ul>
      </details>;
    })}
  </div>;
}
