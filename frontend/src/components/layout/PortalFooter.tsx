import { Link } from "react-router-dom";
import { useCaseProfile } from "../../app/CaseContext";
import { getPortalCopy } from "../../lib/i18n";
import logo from "../../assets/nagriksetu-mark.png";

const labels = {
  en: { documents: "Document checklist", sources: "Catalogue sources", demo: "GW-2 demo" },
  hi: { documents: "दस्तावेज़ सूची", sources: "योजना के स्रोत", demo: "GW-2 डेमो" },
  mr: { documents: "कागदपत्रांची यादी", sources: "योजनांचे स्रोत", demo: "GW-2 डेमो" },
};

export function PortalFooter() {
  const { language } = useCaseProfile();
  const copy = getPortalCopy(language);
  const text = labels[language];
  return <footer className="portal-footer">
    <div className="portal-width">
      <div className="footer-main">
        <Link to="/" className="footer-brand">
          <img src={logo} alt="" width="30" height="30" className="official-mark"/>
          NagrikSetu
        </Link>
        <nav aria-label={copy.footerLinksTitle}>
          <Link to="/documents">{text.documents}</Link>
          <Link to="/sources">{text.sources}</Link>
          <Link to="/help">{copy.navHelp}</Link>
          <Link to="/demo">{text.demo}</Link>
        </nav>
      </div>
      <div className="footer-notices">
        <p>{copy.footerNoticeBody}</p>
        <p>{copy.footerPrivacyBody}</p>
      </div>
    </div>
  </footer>;
}
