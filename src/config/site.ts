// Réglages du site : changer ces valeurs les met à jour partout (titre, menus, pied de page).
export const SITE_NAME = "Frédéric Barbey";
export const SITE_IDENTITY = "Éveiller les consciences, partager le savoir et accompagner chacun vers sa propre lumière.";
export const SITE_TITLE = `${SITE_NAME} | ${SITE_IDENTITY}`;
export const SITE_FOOTER_INTRO = `${SITE_IDENTITY} Livres, stages et séances individuelles.`;
export const THURSDAY_LETTERS_URL = "https://espace.formation-elearning.com/lettre-du-jeudi/";
// Destination du lien « L'école », dans les menus et le pied de page.
export const SCHOOL_URL = "https://formations-fredericbarbey.com/";
// Destination du lien « La Roulotte », dans les menus. À changer ici uniquement :
// l'adresse déménagera bientôt sur ce site.
export const ROULOTTE_URL = "https://academieduspirituel.com/la-roulotte";

export const MOBILE_MENU = [
  { label: "Accueil", href: "/" },
  { label: "Résonance Coactive", href: "https://resonancecoactive.com/", newTab: true },
  { label: "L’école", href: SCHOOL_URL },
  { label: "Stages", href: "/stages/" },
  { label: "Actualités", href: "/actu/" },
  { label: "Livres", href: "/livres/" },
  { label: "Les lettres du jeudi", href: THURSDAY_LETTERS_URL },
  { label: "À propos", href: "/histoire/" },
  { label: "La Roulotte", href: ROULOTTE_URL, newTab: true },
  { label: "Réserver", href: "/coaching/#reserver" },
] as const;

// Menu de bureau des pages intérieures, tel qu'affiché sur le site d'origine.
export const INTERNAL_MENU = [
  { label: "L’école", href: SCHOOL_URL },
  { label: "Stages", href: "/stages/" },
  { label: "Actualités", href: "/actu/" },
  { label: "Livres", href: "/livres/" },
  { label: "À propos", href: "/histoire/" },
  { label: "La Roulotte", href: ROULOTTE_URL, newTab: true },
  { label: "Réserver", href: "/coaching/#reserver" },
] as const;

export const ITIAKI_URL = "https://rdv.itiaki.com/frederic-barbey";

export function pageHead(title: string, description: string, path: string, opts: { noindex?: boolean } = {}) {
  const meta: Array<Record<string, string>> = [{ title }];
  if (description) meta.push({ name: "description", content: description });
  meta.push({ property: "og:title", content: title });
  if (description) meta.push({ property: "og:description", content: description });
  meta.push(
    { property: "og:type", content: path === "/" ? "website" : "article" },
    { property: "og:url", content: path },
    { name: "twitter:card", content: "summary_large_image" },
  );
  if (opts.noindex) meta.push({ name: "robots", content: "noindex, follow" });
  return { meta, links: [{ rel: "canonical", href: path }] };
}
