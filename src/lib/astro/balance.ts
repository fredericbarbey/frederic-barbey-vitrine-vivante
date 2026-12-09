/**
 * Lecture visuelle d'une carte du ciel, partagée par la page et le PDF :
 * répartition des dix planètes par élément et par mode, et trio Soleil, Lune, Ascendant.
 * Uniquement des comptages sur les positions calculées, aucune interprétation.
 */
import { POINT_GLYPHS, POINT_LABELS, SIGNS, type Chart, type PointKey } from "./chart";

export const PLANET_KEYS: PointKey[] = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];

export const ELEMENTS = [
  { key: "feu", label: "Feu" },
  { key: "terre", label: "Terre" },
  { key: "air", label: "Air" },
  { key: "eau", label: "Eau" },
] as const;

export const MODES = [
  { key: "cardinal", label: "Cardinal" },
  { key: "fixe", label: "Fixe" },
  { key: "mutable", label: "Mutable" },
] as const;

export type BalanceRow = { key: string; label: string; count: number };
export type ChartBalance = { total: number; elements: BalanceRow[]; modes: BalanceRow[] };

/** Bélier cardinal, Taureau fixe, Gémeaux mutable, puis le cycle reprend. */
export function signMode(sign: number): "cardinal" | "fixe" | "mutable" {
  return (["cardinal", "fixe", "mutable"] as const)[sign % 3]!;
}

export function chartBalance(chart: Chart): ChartBalance {
  const planets = chart.points.filter((p) => PLANET_KEYS.includes(p.key));
  const elements = ELEMENTS.map((e) => ({ key: e.key, label: e.label, count: planets.filter((p) => SIGNS[p.sign]?.element === e.key).length }));
  const modes = MODES.map((m) => ({ key: m.key, label: m.label, count: planets.filter((p) => signMode(p.sign) === m.key).length }));
  return { total: planets.length, elements, modes };
}

export type Highlight = { key: PointKey; label: string; glyph: string; signGlyph: string; signLabel: string };

/** Soleil, Lune et Ascendant (Mercure si l'heure de naissance est inconnue). */
export function chartHighlights(chart: Chart): Highlight[] {
  const keys: PointKey[] = ["sun", "moon", chart.points.some((p) => p.key === "asc") ? "asc" : "mercury"];
  return keys.flatMap((key) => {
    const p = chart.points.find((q) => q.key === key);
    if (!p) return [];
    return [{ key, label: POINT_LABELS[key], glyph: POINT_GLYPHS[key], signGlyph: SIGNS[p.sign]!.glyph, signLabel: p.signLabel }];
  });
}

/** Chapitres de synthèse ou de conseils, mis en valeur dans la mise en page. */
export function isKeyChapter(title: string): "synthese" | "pistes" | null {
  if (/pistes|conseils|à retenir|pour avancer/i.test(title)) return "pistes";
  if (/synth[eè]se|en résumé/i.test(title)) return "synthese";
  return null;
}

/** Domaines de vie des douze maisons, en mots simples (lecture néophyte, page et PDF). */
export const HOUSE_DOMAINS: { short: string; long: string }[] = [
  { short: "personnalité", long: "ta personnalité et ta façon d'aborder la vie" },
  { short: "argent", long: "l'argent, tes ressources et ce qui a de la valeur pour toi" },
  { short: "communication", long: "la communication, l'apprentissage, l'entourage proche et les petits déplacements" },
  { short: "famille", long: "la famille, le foyer et tes racines" },
  { short: "amour et créativité", long: "l'amour, le plaisir, la créativité et les enfants" },
  { short: "travail quotidien", long: "le travail au quotidien, les habitudes et le rythme de vie" },
  { short: "couple", long: "le couple et les associations" },
  { short: "intimité et transformations", long: "l'intimité, les passages qui transforment et l'argent partagé" },
  { short: "voyages et sens", long: "les voyages, les études et la quête de sens" },
  { short: "carrière", long: "la carrière, la vocation et ta place dans le monde" },
  { short: "amis et projets", long: "les amis, les projets collectifs et les espoirs" },
  { short: "vie intérieure", long: "la vie intérieure, la spiritualité et ce qui se vit en retrait" },
];

/** Légende courte des maisons : « 1 personnalité · 2 argent · … ». */
export function houseLegend(): string {
  return HOUSE_DOMAINS.map((d, i) => `${i + 1} ${d.short}`).join(" · ");
}

/** Sens des aspects en langage courant, pour la rédaction. */
export const ASPECT_MEANINGS: Record<"conjonction" | "sextile" | "carré" | "trigone" | "opposition", string> = {
  conjonction: "les deux énergies agissent ensemble, comme fondues",
  sextile: "une petite facilité, une occasion à saisir",
  carré: "une tension qui pousse à agir et à grandir",
  trigone: "une harmonie naturelle, un talent qui coule de source",
  opposition: "un tiraillement entre deux besoins à équilibrer",
};
