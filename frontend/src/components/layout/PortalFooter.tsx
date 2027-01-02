import animatedLogo from "../../assets/nagriksetu-animated.gif";
import { Link } from "react-router-dom";
import { useCaseProfile } from "../../app/CaseContext";
import { getPortalCopy } from "../../lib/i18n";
import logo from "../../assets/nagriksetu-mark.png";

export function PortalFooter() {
  const { language } = useCaseProfile();
  const copy = getPortalCopy(language);
  return <footer className="portal-footer">
    <div className="portal-width footer-grid">
      <div className="footer-about"><div className="footer-brand"><img src={logo} alt="" width="44" height="44" className="official-mark"/> NagrikSetu</div>
        <p>{copy.footerAboutBody}</p><a className="animated-logo-link" href={animatedLogo} target="_blank" rel="noreferrer">{{ en: "View animated logo (GIF)", hi: "एनिमेटेड लोगो देखें (GIF)", mr: "अ‍ॅनिमेटेड लोगो पाहा (GIF)" }[language]}</a></div>
      <div><h2>{copy.footerLinksTitle}</h2><nav aria-label="Footer navigation">
        <Link to="/schemes">{copy.navExploreSchemes}</Link><Link to="/profile">{copy.navFindSchemes}</Link>
        <Link to="/documents">Document checklist</Link><Link to="/sources">Catalogue sources</Link>
        <Link to="/how-it-works">{copy.navHowItWorks}</Link><Link to="/help">{copy.navHelp}</Link>
      </nav></div>
      <div><h2>{copy.footerPrivacyTitle}</h2><p>{copy.footerPrivacyBody}</p></div>
      <div><h2>{copy.footerNoticeTitle}</h2><p>{copy.footerNoticeBody}</p></div>
    </div>
  </footer>;
}
