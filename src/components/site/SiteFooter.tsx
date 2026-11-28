import { SITE_FOOTER_INTRO, SITE_NAME } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="fb-global-footer-2026" aria-label={`Pied de page ${SITE_NAME}`}>
      <div className="fb-global-footer-2026__inner fb-global-footer-2026__inner--clean">
        <div className="fb-global-footer-2026__intro">{SITE_FOOTER_INTRO}</div>
        <nav className="fb-global-footer-2026__links" aria-label="Navigation du pied de page">
          <a href="/histoire/">À propos</a>
          <a href="/stages/">Stages</a>
          <a href="/livres/">Livres &amp; oracles</a>
          <a href="/outils-pratiques/">Outils pratiques</a>
        </nav>
        <nav className="fb-global-footer-2026__links" aria-label="Écosystème du pied de page">
          <a href="/actu/">Actualités</a>
          <a href="https://resonantia-formations.com/">L’école Resonantia</a>
        </nav>
        <div className="fb-global-footer-2026__socials" aria-label="Réseaux sociaux">
          <a href="https://www.facebook.com/fredericbarbeyofficiel/" aria-label="Facebook"><span>f</span></a>
          <a href="https://www.instagram.com/fredericbarbey/" aria-label="Instagram"><span>ig</span></a>
          <a href="https://www.youtube.com/c/FredericBarbey/featured" aria-label="YouTube"><span>▶</span></a>
        </div>
      </div>
      <div className="fb-global-footer-2026__legal">
        <a href="/politique-de-confidentialite/">Politique de confidentialité</a>
        <a href="/conditions-generales-de-vente/">Conditions Générales de Vente</a>
        <a href="/mentions-legales/">Mentions Légales</a>
        <span>Conception : Damien Charles © 2027</span>
      </div>
    </footer>
  );
}
