import { Link } from "react-router-dom";

import { useCaseProfile } from "../../app/CaseContext";
import { getPortalCopy } from "../../lib/i18n";

export function PortalFooter() {
  const { language } = useCaseProfile();
  const copy = getPortalCopy(language);

  return (
    <footer className="bg-[#18344F] text-slate-200 border-t border-[#10253A]">
      <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-xs">
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-white m-0">{copy.footerAboutTitle}</h2>
          <p className="m-0 text-slate-300 leading-relaxed">{copy.footerAboutBody}</p>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold text-white m-0">{copy.footerLinksTitle}</h2>
          <ul className="list-none m-0 p-0 space-y-1.5">
            <li>
              <Link to="/" className="text-slate-100 underline hover:text-white">
                {copy.navHome}
              </Link>
            </li>
            <li>
              <Link to="/profile" className="text-slate-100 underline hover:text-white">
                {copy.navFindSchemes}
              </Link>
            </li>
            <li>
              <Link to="/schemes" className="text-slate-100 underline hover:text-white">
                {copy.navExploreSchemes}
              </Link>
            </li>
            <li>
              <Link to="/documents" className="text-slate-100 underline hover:text-white">
                Document Checklist
              </Link>
            </li>
            <li>
              <Link to="/readiness" className="text-slate-100 underline hover:text-white">
                Application Readiness
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="text-slate-100 underline hover:text-white">
                Citizen Dashboard
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="text-slate-100 underline hover:text-white">
                {copy.navHowItWorks}
              </Link>
            </li>
            <li>
              <Link to="/help" className="text-slate-100 underline hover:text-white">
                {copy.navHelp}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold text-white m-0">{copy.footerPrivacyTitle}</h2>
          <p className="m-0 text-slate-300 leading-relaxed">{copy.footerPrivacyBody}</p>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold text-white m-0">{copy.footerNoticeTitle}</h2>
          <p className="m-0 text-slate-300 leading-relaxed">{copy.footerNoticeBody}</p>
        </div>
      </div>
    </footer>
  );
}
