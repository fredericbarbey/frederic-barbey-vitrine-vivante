// Réglages du site : changer ces valeurs les met à jour partout (titre, menus, pied de page).
export const SITE_NAME = "Frédéric Barbey";
export const SITE_IDENTITY = "Mentor en spiritualité et thérapie transpersonnelle";
export const SITE_TITLE = `${SITE_NAME} | ${SITE_IDENTITY}`;
export const SITE_FOOTER_INTRO = `${SITE_IDENTITY}. Livres, stages et séances de Résonance Coactive.`;

export const MOBILE_MENU = [
  { label: "Accueil", href: "/" },
  { label: "Résonance Coactive", href: "https://resonancecoactive.com/", newTab: true },
  { label: "L’école", href: "https://resonantia-formations.com/" },
  { label: "Stages", href: "/stages/" },
  { label: "Actualités", href: "/actu/" },
  { label: "Livres", href: "/livres/" },
  { label: "Outils pratiques", href: "/outils-pratiques/" },
  { label: "Mails privés", href: "/mails-prives/" },
  { label: "À propos", href: "/histoire/" },
] as const;

// Menu de bureau des pages intérieures, tel qu'affiché sur le site d'origine.
export const INTERNAL_MENU = [
  { label: "L’école", href: "https://resonantia-formations.com/" },
  { label: "Stages", href: "/stages/" },
  { label: "Actualités", href: "/actu/" },
  { label: "Livres", href: "/livres/" },
  { label: "Outils pratiques", href: "/outils-pratiques/" },
  { label: "À propos", href: "/histoire/" },
] as const;

export const ITIAKI_URL = "https://rdv.itiaki.com/frederic-barbey";
export const BREVO_FORM_URL =
  "https://7ba3946d.sibforms.com/serve/MUIFAE0Ry5uh60YWXPnpivr7Ujaac_3edAWjs-rfFs9W_rfF7JcBz_PmNRQKEg58dGGeE50eW59tzckbBcdFZSMyVRwPd5hkSB-P3UwC4VgBhovfTBcA2M5ayq5y1vr46hNT2Z5_aqElQvCWlHzv-yNLLVtNN9YN_RNgelwUC3v_EKc3Lp_Ih0ljE9QW8qWkxPjvweteO-s9igiz";

export function pageHead(title: string, description: string, path: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: path === "/" ? "website" : "article" },
      { property: "og:url", content: path },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: path }],
  };
}
