/**
 * Human Design du grand jeu. Uniquement du calcul : aucune IA ici.
 * Même moteur astronomique que la carte du ciel (chart.ts). Personnalité :
 * positions à la naissance. Design : positions quand le Soleil était 88 degrés
 * avant sa position de naissance. Les 64 portes suivent la roue du zodiaque,
 * la porte 41 commençant à 2° du Verseau.
 */
import * as Astronomy from "astronomy-engine";
import { angularDiff, bodyLongitude, norm, type BodyKey } from "./chart";

export type CenterKey = "tete" | "ajna" | "gorge" | "g" | "coeur" | "sacral" | "plexus" | "rate" | "racine";

export const CENTERS: Record<CenterKey, { label: string; theme: string; gates: number[] }> = {
  tete: { label: "Tête", theme: "l'inspiration et les grandes questions", gates: [64, 61, 63] },
  ajna: { label: "Ajna", theme: "la réflexion et la façon de se faire une idée", gates: [47, 24, 4, 17, 43, 11] },
  gorge: { label: "Gorge", theme: "l'expression et le passage à l'action", gates: [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16] },
  g: { label: "Centre G", theme: "l'identité, la direction et l'amour", gates: [1, 13, 25, 46, 2, 15, 10, 7] },
  coeur: { label: "Cœur", theme: "la volonté et la parole donnée", gates: [21, 40, 26, 51] },
  sacral: { label: "Sacral", theme: "l'énergie de vie et l'élan à faire", gates: [5, 14, 29, 59, 9, 3, 42, 27, 34] },
  plexus: { label: "Plexus solaire", theme: "les émotions et leurs vagues", gates: [6, 37, 22, 36, 30, 55, 49] },
  rate: { label: "Rate", theme: "l'instinct et l'intuition de l'instant", gates: [48, 57, 44, 50, 32, 28, 18] },
  racine: { label: "Racine", theme: "la pression qui pousse à avancer", gates: [58, 38, 54, 53, 60, 52, 19, 39, 41] },
};
export const CENTER_ORDER: CenterKey[] = ["tete", "ajna", "gorge", "g", "coeur", "sacral", "plexus", "rate", "racine"];

const GATE_CENTER = new Map<number, CenterKey>();
for (const k of CENTER_ORDER) for (const g of CENTERS[k].gates) GATE_CENTER.set(g, k);
export const centerOfGate = (gate: number): CenterKey => GATE_CENTER.get(gate)!;

/** Ordre des portes sur la roue, à partir de 2° du Verseau. */
export const GATE_WHEEL = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
];
const WHEEL_START = 302;
const GATE_SPAN = 360 / 64;

export const GATE_NAMES: Record<number, string> = {
  1: "l'expression de soi", 2: "la direction de soi", 3: "la mise en ordre", 4: "les réponses", 5: "les rythmes réguliers",
  6: "la friction qui rapproche", 7: "le rôle à tenir", 8: "la contribution", 9: "la concentration", 10: "l'amour de soi dans ses actes",
  11: "les idées", 12: "la prudence dans la parole", 13: "l'écoute", 14: "les talents qui donnent de la puissance", 15: "les extrêmes",
  16: "l'enthousiasme et les talents", 17: "les opinions", 18: "le goût de corriger", 19: "les besoins", 20: "l'instant présent",
  21: "la maîtrise", 22: "la grâce et l'ouverture", 23: "l'art de simplifier", 24: "le retour sur une pensée", 25: "l'innocence",
  26: "l'art de convaincre", 27: "l'attention portée aux autres", 28: "le sens de l'engagement", 29: "le oui qui engage", 30: "les désirs",
  31: "l'influence", 32: "la continuité", 33: "le recul", 34: "la puissance", 35: "le goût du changement",
  36: "la traversée des expériences", 37: "l'amitié et la famille", 38: "la combativité", 39: "la provocation", 40: "la solitude choisie",
  41: "l'imagination", 42: "la croissance", 43: "la vision intérieure", 44: "la vigilance", 45: "le rassemblement",
  46: "la détermination", 47: "la compréhension", 48: "la profondeur", 49: "les principes", 50: "les valeurs",
  51: "l'élan d'initiative", 52: "l'immobilité", 53: "les commencements", 54: "l'ambition", 55: "l'esprit et l'abondance",
  56: "la stimulation et le récit", 57: "la clarté intuitive", 58: "la vitalité et la joie", 59: "l'intimité", 60: "l'acceptation des limites",
  61: "le mystère", 62: "le sens du détail", 63: "le doute", 64: "les images du passé",
};

/** Les 36 canaux : deux portes, un nom. */
export const CHANNELS: { a: number; b: number; name: string }[] = [
  { a: 1, b: 8, name: "l'inspiration" }, { a: 2, b: 14, name: "le battement" }, { a: 3, b: 60, name: "la mutation" },
  { a: 4, b: 63, name: "la logique" }, { a: 5, b: 15, name: "le rythme" }, { a: 6, b: 59, name: "l'intimité" },
  { a: 7, b: 31, name: "l'alpha" }, { a: 9, b: 52, name: "la concentration" }, { a: 10, b: 20, name: "l'éveil" },
  { a: 10, b: 34, name: "l'exploration" }, { a: 10, b: 57, name: "la forme parfaite" }, { a: 11, b: 56, name: "la curiosité" },
  { a: 12, b: 22, name: "l'ouverture" }, { a: 13, b: 33, name: "le témoin" }, { a: 16, b: 48, name: "le talent" },
  { a: 17, b: 62, name: "l'acceptation" }, { a: 18, b: 58, name: "le jugement" }, { a: 19, b: 49, name: "la synthèse" },
  { a: 20, b: 34, name: "le charisme" }, { a: 20, b: 57, name: "l'onde intuitive" }, { a: 21, b: 45, name: "la gestion des ressources" },
  { a: 23, b: 43, name: "la structuration" }, { a: 24, b: 61, name: "la conscience" }, { a: 25, b: 51, name: "l'initiation" },
  { a: 26, b: 44, name: "la transmission" }, { a: 27, b: 50, name: "la préservation" }, { a: 28, b: 38, name: "la lutte qui a du sens" },
  { a: 29, b: 46, name: "la découverte" }, { a: 30, b: 41, name: "la reconnaissance" }, { a: 32, b: 54, name: "la transformation" },
  { a: 34, b: 57, name: "la puissance" }, { a: 35, b: 36, name: "le passage" }, { a: 37, b: 40, name: "la communauté" },
  { a: 39, b: 55, name: "l'émotivité" }, { a: 42, b: 53, name: "la maturation" }, { a: 47, b: 64, name: "l'abstraction" },
];

export type HdBody = BodyKey | "earth" | "southNode";
export const HD_BODIES: HdBody[] = ["sun", "earth", "moon", "node", "southNode", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
export const HD_BODY_LABELS: Record<HdBody, string> = {
  sun: "Soleil", earth: "Terre", moon: "Lune", node: "Nœud nord", southNode: "Nœud sud", mercury: "Mercure", venus: "Vénus",
  mars: "Mars", jupiter: "Jupiter", saturn: "Saturne", uranus: "Uranus", neptune: "Neptune", pluto: "Pluton",
};

export type HdSide = "personnalite" | "design";
export type HdActivation = { body: HdBody; side: HdSide; longitude: number; gate: number; line: number };
export type HdTypeKey = "generateur" | "generateur-manifesteur" | "manifesteur" | "projecteur" | "reflecteur";
export type HdAuthorityKey = "emotionnelle" | "sacrale" | "splenique" | "ego" | "auto-projetee" | "mentale" | "lunaire";

export const HD_TYPES: Record<HdTypeKey, { label: string; strategy: string; signature: string; frein: string }> = {
  generateur: { label: "Générateur", strategy: "Attendre de répondre à ce que la vie présente", signature: "la satisfaction", frein: "la frustration" },
  "generateur-manifesteur": { label: "Générateur Manifesteur", strategy: "Attendre de répondre, puis informer avant d'agir", signature: "la satisfaction", frein: "la frustration et l'impatience" },
  manifesteur: { label: "Manifesteur", strategy: "Informer avant d'agir", signature: "la paix", frein: "la colère" },
  projecteur: { label: "Projecteur", strategy: "Attendre d'être reconnu et invité", signature: "la réussite", frein: "l'amertume" },
  reflecteur: { label: "Réflecteur", strategy: "Laisser passer un cycle de la Lune, environ vingt-huit jours, avant une grande décision", signature: "la surprise", frein: "la déception" },
};

export const HD_AUTHORITIES: Record<HdAuthorityKey, { label: string; sense: string }> = {
  emotionnelle: { label: "Autorité émotionnelle", sense: "la clarté vient avec le temps, quand la vague des émotions est retombée" },
  sacrale: { label: "Autorité sacrale", sense: "la réponse vient du ventre, dans l'instant, comme un oui ou un non spontané" },
  splenique: { label: "Autorité splénique", sense: "la réponse est un instinct discret, dit une seule fois, dans l'instant" },
  ego: { label: "Autorité du cœur", sense: "la réponse tient dans ce que la personne veut vraiment et dans ce qu'elle est prête à engager" },
  "auto-projetee": { label: "Autorité auto-projetée", sense: "la réponse s'entend dans sa propre voix, en parlant à voix haute à quelqu'un de confiance" },
  mentale: { label: "Autorité mentale, dite de l'environnement", sense: "la clarté vient en en parlant avec plusieurs personnes de confiance et en sentant si le lieu convient" },
  lunaire: { label: "Autorité lunaire", sense: "la clarté vient après un cycle complet de la Lune" },
};

export const PROFILE_LINES = ["l'Investigateur", "l'Ermite", "l'Expérimentateur", "l'Opportuniste", "l'Hérétique", "le Modèle"];

/** Croix d'angle droit : nom traditionnel selon les quatre portes. */
const RIGHT_ANGLE_CROSSES: { name: string; gates: number[] }[] = [
  { name: "du Sphinx", gates: [1, 2, 7, 13] }, { name: "de Maya", gates: [32, 42, 62, 61] }, { name: "du Vaisseau de l'amour", gates: [25, 46, 10, 15] },
  { name: "des Quatre voies", gates: [24, 44, 19, 33] }, { name: "d'Éden", gates: [36, 6, 12, 11] }, { name: "des Lois", gates: [3, 50, 60, 56] },
  { name: "du Phénix endormi", gates: [55, 59, 34, 20] }, { name: "de l'Inattendu", gates: [27, 28, 41, 31] }, { name: "du Service", gates: [17, 18, 58, 52] },
  { name: "de la Contagion", gates: [30, 29, 14, 8] }, { name: "de la Tension", gates: [21, 48, 38, 39] }, { name: "de la Gouvernance", gates: [22, 47, 26, 45] },
  { name: "de la Planification", gates: [37, 40, 9, 16] }, { name: "de la Conscience", gates: [63, 64, 35, 5] }, { name: "de la Pénétration", gates: [51, 57, 54, 53] },
  { name: "de l'Explication", gates: [4, 49, 23, 43] },
];

export type HumanDesign = {
  timeKnown: boolean;
  designUtc: string;
  activations: HdActivation[];
  gates: { gate: number; center: CenterKey; sides: HdSide[] }[];
  channels: { a: number; b: number; name: string; centers: [CenterKey, CenterKey] }[];
  centers: { key: CenterKey; label: string; defined: boolean }[];
  type: HdTypeKey;
  typeLabel: string;
  strategy: string;
  authority: HdAuthorityKey;
  authorityLabel: string;
  profile: string;
  profileLabel: string;
  definition: string;
  cross: { angle: "droit" | "juxtaposition" | "gauche"; gates: [number, number, number, number]; label: string };
  /** Éléments qui peuvent changer selon l'heure, quand elle est inconnue. */
  uncertain: string[];
};

/** Nœud lunaire vrai : nœud ascendant de l'orbite instantanée de la Lune, sur l'écliptique de la date. */
export function trueNode(date: Date): number {
  const s = Astronomy.GeoMoonState(date);
  const rot = Astronomy.Rotation_EQJ_ECT(date);
  const r = Astronomy.RotateVector(rot, new Astronomy.Vector(s.x, s.y, s.z, s.t));
  const v = Astronomy.RotateVector(rot, new Astronomy.Vector(s.vx, s.vy, s.vz, s.t));
  const hx = r.y * v.z - r.z * v.y;
  const hy = r.z * v.x - r.x * v.z;
  return norm((Math.atan2(hx, -hy) * 180) / Math.PI);
}

export function hdLongitude(body: HdBody, date: Date): number {
  if (body === "earth") return norm(bodyLongitude("sun", date) + 180);
  if (body === "node") return trueNode(date);
  if (body === "southNode") return norm(trueNode(date) + 180);
  return bodyLongitude(body, date);
}

export function gateAt(longitude: number): { gate: number; line: number } {
  const pos = norm(longitude - WHEEL_START);
  const index = Math.min(63, Math.floor(pos / GATE_SPAN));
  const line = Math.min(6, Math.floor((pos - index * GATE_SPAN) / (GATE_SPAN / 6)) + 1);
  return { gate: GATE_WHEEL[index]!, line };
}

/** Instant du design : le Soleil 88 degrés avant sa position de naissance. */
export function designInstant(birth: Date): Date {
  const target = norm(bodyLongitude("sun", birth) - 88);
  const f = (ms: number) => angularDiff(bodyLongitude("sun", new Date(ms)), target);
  let lo = birth.getTime() - 96 * 86400000;
  let hi = birth.getTime() - 82 * 86400000;
  if (f(lo) > 0 || f(hi) < 0) throw new Error("Instant du design introuvable");
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

const MOTORS: CenterKey[] = ["sacral", "coeur", "plexus", "racine"];

function build(birth: Date, timeKnown: boolean): Omit<HumanDesign, "uncertain"> {
  const design = designInstant(birth);
  const activations: HdActivation[] = [];
  for (const [side, date] of [["personnalite", birth], ["design", design]] as const) {
    for (const body of HD_BODIES) {
      const longitude = hdLongitude(body, date);
      activations.push({ body, side, longitude, ...gateAt(longitude) });
    }
  }
  const byGate = new Map<number, Set<HdSide>>();
  for (const a of activations) {
    if (!byGate.has(a.gate)) byGate.set(a.gate, new Set());
    byGate.get(a.gate)!.add(a.side);
  }
  const gates = [...byGate.entries()]
    .sort((x, y) => x[0] - y[0])
    .map(([gate, sides]) => ({ gate, center: centerOfGate(gate), sides: (["personnalite", "design"] as HdSide[]).filter((s) => sides.has(s)) }));
  const channels = CHANNELS.filter((c) => byGate.has(c.a) && byGate.has(c.b)).map((c) => ({ ...c, centers: [centerOfGate(c.a), centerOfGate(c.b)] as [CenterKey, CenterKey] }));
  const defined = new Set<CenterKey>(channels.flatMap((c) => c.centers));
  const centers = CENTER_ORDER.map((key) => ({ key, label: CENTERS[key].label, defined: defined.has(key) }));

  // Groupes de centres reliés par des canaux.
  const group = new Map<CenterKey, CenterKey>();
  const find = (k: CenterKey): CenterKey => (group.get(k) === k ? k : find(group.get(k)!));
  for (const k of defined) group.set(k, k);
  for (const c of channels) group.set(find(c.centers[0]), find(c.centers[1]));
  const linked = (a: CenterKey, b: CenterKey) => defined.has(a) && defined.has(b) && find(a) === find(b);
  const groups = new Set([...defined].map(find)).size;
  const motorToThroat = MOTORS.some((m) => linked(m, "gorge"));

  let type: HdTypeKey;
  if (defined.size === 0) type = "reflecteur";
  else if (defined.has("sacral")) type = motorToThroat ? "generateur-manifesteur" : "generateur";
  else type = motorToThroat ? "manifesteur" : "projecteur";

  let authority: HdAuthorityKey;
  if (defined.size === 0) authority = "lunaire";
  else if (defined.has("plexus")) authority = "emotionnelle";
  else if (defined.has("sacral")) authority = "sacrale";
  else if (defined.has("rate")) authority = "splenique";
  else if (defined.has("coeur")) authority = "ego";
  else if (defined.has("g")) authority = "auto-projetee";
  else authority = "mentale";

  const act = (side: HdSide, body: HdBody) => activations.find((a) => a.side === side && a.body === body)!;
  const pSun = act("personnalite", "sun");
  const dSun = act("design", "sun");
  const profile = `${pSun.line}/${dSun.line}`;
  const angle = pSun.line === 4 && dSun.line === 1 ? "juxtaposition" : pSun.line >= 5 ? "gauche" : "droit";
  const crossGates: [number, number, number, number] = [pSun.gate, act("personnalite", "earth").gate, dSun.gate, act("design", "earth").gate];
  const named = angle === "droit" ? RIGHT_ANGLE_CROSSES.find((c) => crossGates.every((g) => c.gates.includes(g))) : undefined;
  const angleLabel = angle === "droit" ? "Croix d'angle droit" : angle === "gauche" ? "Croix d'angle gauche" : "Croix de juxtaposition";
  const crossLabel = `${angleLabel}${named ? ` ${named.name}` : ""}, portes ${crossGates[0]} et ${crossGates[1]}, ${crossGates[2]} et ${crossGates[3]}`;

  return {
    timeKnown,
    designUtc: design.toISOString(),
    activations,
    gates,
    channels,
    centers,
    type,
    typeLabel: HD_TYPES[type].label,
    strategy: HD_TYPES[type].strategy,
    authority,
    authorityLabel: HD_AUTHORITIES[authority].label,
    profile,
    profileLabel: `${profile}, ${PROFILE_LINES[pSun.line - 1]} et ${PROFILE_LINES[dSun.line - 1]}`,
    definition: ["Aucune définition", "Définition simple", "Définition divisée en deux", "Définition divisée en trois", "Définition divisée en quatre"][Math.min(groups, 4)]!,
    cross: { angle, gates: crossGates, label: crossLabel },
  };
}

/**
 * Human Design complet. Sans heure de naissance, le calcul est fait pour midi
 * et comparé au début et à la fin de la journée : ce qui change est signalé.
 */
export function computeHumanDesign(birthUtc: Date, timeKnown: boolean): HumanDesign {
  const main = build(birthUtc, timeKnown);
  if (timeKnown) return { ...main, uncertain: [] };
  const uncertain = new Set<string>();
  for (const shift of [-12, 12]) {
    const other = build(new Date(birthUtc.getTime() + shift * 3600000 - Math.sign(shift) * 60000), false);
    if (other.type !== main.type) uncertain.add("le type et la stratégie");
    if (other.authority !== main.authority) uncertain.add("l'autorité intérieure");
    if (other.profile !== main.profile) uncertain.add("le profil");
    if (other.cross.label !== main.cross.label) uncertain.add("la croix d'incarnation");
    const centers = (h: typeof main) => h.centers.filter((c) => c.defined).map((c) => c.key).join();
    if (centers(other) !== centers(main)) uncertain.add("les centres définis");
    const channels = (h: typeof main) => h.channels.map((c) => `${c.a}-${c.b}`).join();
    if (channels(other) !== channels(main)) uncertain.add("les canaux");
    const moon = (h: typeof main) => h.activations.filter((a) => a.body === "moon").map((a) => `${a.gate}.${a.line}`).join();
    if (moon(other) !== moon(main)) uncertain.add("la porte de la Lune");
  }
  return { ...main, uncertain: [...uncertain] };
}
