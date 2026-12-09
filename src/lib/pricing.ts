/**
 * La Roulotte (fredericbarbey.com) : consultations à l'unité, en euros TTC.
 * Grille validée par Frédéric le 09/12/2026. Hors Académie, tout le monde paie le prix visiteur :
 * le champ « membre » reste pour la compatibilité du code et vaut le prix visiteur.
 */
const GRILLE = {
  natal: 69,
  annee: 59,
  monciel: 109,
  couple: 89,
  question: 39,
  tirage: 29,
  grandjeu: 180,
} as const;

export const ASTRO_PRICES = Object.fromEntries(
  Object.entries(GRILLE).map(([k, v]) => [k, { membre: v, visiteur: v }]),
) as { [K in keyof typeof GRILLE]: { membre: number; visiteur: number } };

/** Plus aucune consultation incluse : l'Académie ferme le 31/12/2026. */
export const ASTRO_INCLUDED_FOR_MEMBERS = [] as const;

export type AstroConsultationType = keyof typeof GRILLE;
export type AstroBuyerKind = "membre" | "visiteur";

export function astroPrice(type: AstroConsultationType, _buyer: AstroBuyerKind = "visiteur"): number {
  return GRILLE[type];
}

/** « 69 € TTC » */
export function eurTtc(amount: number): string {
  return `${amount} € TTC`;
}
