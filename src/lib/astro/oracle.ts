/**
 * Tirage et numérologie de la Roulotte. Le tirage est fait côté serveur après
 * paiement, une seule fois, puis conservé avec la commande.
 */
import { MAJOR_ARCANA, detectSpread, drawCards, getSpread, type DrawnCard, type SpreadId } from "../tarot-marseille";
import { computeProfile, findNumber, type NumeroProfile } from "../numerologie";

export type OracleSpread = {
  spreadId: SpreadId;
  name: string;
  reason: string;
  cards: DrawnCard[];
};

export type NumerologyBlock = {
  profile: NumeroProfile;
  numbers: { key: keyof NumeroProfile; label: string; value: number; title: string }[];
};

/** Trois tirages possibles, selon la portée de la question. */
export function chooseSpread(question: string): { spreadId: SpreadId; reason: string } {
  const detected = detectSpread(question);
  if (detected === "chemin")
    return { spreadId: "chemin", reason: "Ta question touche un thème de vie : le Chemin d'âme, en sept cartes, en explore toutes les étapes." };
  if (detected === "croix" || detected === "choix")
    return { spreadId: "croix", reason: "Ta question décrit une situation à éclairer : la Croix marseillaise, en cinq cartes, en montre le cadre, l'obstacle, la ressource et l'issue." };
  return { spreadId: "evolution", reason: "Ta question est simple et directe : un tirage en trois cartes en suit le fil, de la racine au devenir." };
}

export function drawOracle(question: string): OracleSpread {
  const { spreadId, reason } = chooseSpread(question);
  const spread = getSpread(spreadId);
  return { spreadId, name: spread.name, reason, cards: drawCards(spread) };
}

export const NUMBER_LABELS: { key: keyof NumeroProfile; label: string }[] = [
  { key: "lifePath", label: "Chemin de vie" },
  { key: "expression", label: "Nombre d'expression" },
  { key: "soul", label: "Nombre de l'âme" },
  { key: "personality", label: "Nombre de personnalité" },
  { key: "birthDay", label: "Nombre du jour de naissance" },
  { key: "personalYear", label: "Année personnelle" },
  { key: "personalMonth", label: "Mois personnel" },
];

export function numerologyFor(birthDate: string, birthName: string, today = new Date()): NumerologyBlock {
  const profile = computeProfile(birthDate, birthName, today);
  return {
    profile,
    numbers: NUMBER_LABELS.map(({ key, label }) => {
      const value = profile[key] as number;
      return { key, label, value, title: findNumber(value).title };
    }),
  };
}

/** Noms d'arcanes que le texte ne doit citer que s'ils ont été tirés. */
export const ARCANA_NAMES = MAJOR_ARCANA.map((a) => a.name);
