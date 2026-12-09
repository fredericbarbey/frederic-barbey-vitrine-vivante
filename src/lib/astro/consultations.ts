/**
 * La Roulotte de l'Académie : description des consultations et validation des
 * données saisies. Module partagé (navigateur et serveur).
 */
import { z } from "zod";
import { astroPrice, type AstroBuyerKind, type AstroConsultationType } from "../pricing";

export type { AstroBuyerKind, AstroConsultationType };

/** Nom affiché partout (pages, PDF, e-mails, Stripe). Choisi le 21/10/2026. */
export const CABINET_NAME = "La Roulotte";
/** Forme courte, pour les phrases (« dans la Roulotte »). */
export const CABINET_SHORT = "la Roulotte";

export const CONSULTATIONS: Record<
  AstroConsultationType,
  {
    title: string;
    short: string;
    contents: string[];
    needsPartner: boolean;
    needsQuestion: boolean;
    residence: boolean;
    /** Carte du ciel calculée : lieu de naissance demandé. */
    astro: boolean;
    /** Tirage et numérologie : nom de naissance complet demandé. */
    oracle: boolean;
  }
> = {
  natal: {
    title: "Astrologie : thème natal complet",
    short: "La lecture détaillée de ta carte du ciel de naissance.",
    contents: [
      "Ta carte du ciel calculée à la minute près",
      "Tes planètes en signes et en maisons",
      "Les aspects majeurs de ton thème",
      "Une synthèse et des pistes concrètes",
    ],
    needsPartner: false,
    needsQuestion: false,
    residence: false,
    astro: true,
    oracle: false,
  },
  annee: {
    title: "Astrologie : l'année à venir",
    short: "Ta révolution solaire : les grands thèmes de tes douze prochains mois.",
    contents: [
      "Le ciel de ton anniversaire, au lieu où tu vis",
      "Les domaines de vie mis en avant",
      "Les temps forts datés de l'année",
      "Une synthèse et des pistes concrètes",
    ],
    needsPartner: false,
    needsQuestion: false,
    residence: true,
    astro: true,
    oracle: false,
  },
  monciel: {
    title: "Mon ciel",
    short: "Ton thème natal complet et ton année à venir réunis : qui tu es et ce que les douze prochains mois t'apportent.",
    contents: [
      "Ton thème natal complet, calculé à la minute près",
      "Ton année à venir, au lieu où tu vis",
      "Les temps forts datés des douze prochains mois",
      "Deux comptes-rendus livrés ensemble, chacun avec son PDF",
    ],
    needsPartner: false,
    needsQuestion: false,
    residence: true,
    astro: true,
    oracle: false,
  },
  couple: {
    title: "Astrologie : thème de couple",
    short: "Vos deux cartes du ciel comparées : ce qui vous relie et vous fait grandir.",
    contents: [
      "Les deux cartes du ciel calculées",
      "Les aspects croisés entre vous",
      "Attirance, communication, lien émotionnel",
      "Une synthèse et des pistes pour votre relation",
    ],
    needsPartner: true,
    needsQuestion: false,
    residence: false,
    astro: true,
    oracle: false,
  },
  question: {
    title: "Astrologie : question du moment",
    short: "Ce qui te préoccupe, éclairé par les transits des douze prochains mois.",
    contents: [
      "Ta question lue à la lumière de ton thème",
      "Les transits marquants, avec leurs dates",
      "Les périodes porteuses et celles de vigilance",
      "Une réponse claire et des pistes concrètes",
    ],
    needsPartner: false,
    needsQuestion: true,
    residence: false,
    astro: true,
    oracle: false,
  },
  tirage: {
    title: "Tirage et numérologie",
    short: "Ta question éclairée par le Tarot de Marseille et par tes nombres.",
    contents: [
      "Un tirage choisi selon ta question : 3, 5 ou 7 cartes",
      "Les nombres de ton thème liés à ta question",
      "Une réponse qui croise les cartes et les nombres",
      "Des pistes concrètes pour avancer",
    ],
    needsPartner: false,
    needsQuestion: true,
    residence: false,
    astro: false,
    oracle: true,
  },
  grandjeu: {
    title: "Le grand jeu",
    short: "Astrologie, Human Design, tarot et numérologie réunis autour d'une question, d'un sujet ou d'un thème de vie.",
    contents: [
      "Ta carte du ciel et les transits des douze prochains mois",
      "Ton Human Design : ton type, ta stratégie, ton autorité",
      "Un tirage du Tarot de Marseille choisi selon ta question",
      "Les nombres de ton thème de numérologie",
      "Une grande synthèse et des pistes datées",
      "Un plan d'action sur douze mois, avec les meilleurs moments pour agir",
      "Un compte-rendu d'environ 50 pages à garder",
    ],
    needsPartner: false,
    needsQuestion: true,
    residence: false,
    astro: true,
    oracle: true,
  },
};

/** Inclus dans l'abonnement : jamais vendu à un membre. */
export function includedForMembers(type: AstroConsultationType): boolean {
  return type === "tirage";
}

export const CONSULTATION_ORDER: AstroConsultationType[] = ["grandjeu", "natal", "tirage", "annee", "monciel", "couple", "question"];

export function consultationPrice(type: AstroConsultationType, buyer: AstroBuyerKind): number {
  return astroPrice(type, buyer);
}

const placeSchema = z.object({
  name: z.string().trim().min(1).max(120),
  region: z.string().trim().max(120).nullable(),
  country: z.string().trim().max(120).nullable(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().trim().min(1).max(64),
});

const firstName = z
  .string()
  .trim()
  .min(1, "Indique un prénom.")
  .max(30, "Le prénom fait 30 caractères au plus.")
  .regex(/^[\p{L}][\p{L}' -]*$/u, "Le prénom ne contient que des lettres, des espaces, des traits d'union ou des apostrophes.");

export const personSchema = z.object({
  firstName,
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date de naissance invalide.")
    .refine((d) => {
      const t = Date.parse(`${d}T00:00:00Z`);
      return Number.isFinite(t) && d >= "1900-01-01" && t <= Date.now();
    }, "Date de naissance invalide."),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Heure de naissance invalide.")
    .nullable(),
  /** Prénoms et nom de naissance, pour la numérologie. */
  birthName: z
    .string()
    .trim()
    .max(80, "Le nom de naissance fait 80 caractères au plus.")
    .regex(/^[\p{L}][\p{L}' -]*$/u, "Le nom de naissance ne contient que des lettres, des espaces, des traits d'union ou des apostrophes.")
    .nullable()
    .optional(),
  place: placeSchema.nullable(),
});

export const consultationInputSchema = z
  .object({
    type: z.enum(["natal", "annee", "couple", "question", "tirage", "grandjeu", "monciel"]),
    person: personSchema,
    partner: personSchema.nullable(),
    residence: placeSchema.nullable(),
    question: z.string().trim().max(600).nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.type === "couple" && !v.partner) ctx.addIssue({ code: "custom", message: "Indique les données de naissance de ton ou ta partenaire." });
    const c = CONSULTATIONS[v.type];
    for (const p of [v.person, v.partner]) {
      if (p && c.astro && !p.place) ctx.addIssue({ code: "custom", message: "Choisis le lieu de naissance dans la liste proposée." });
    }
    if (c.oracle && (!v.person.birthName || v.person.birthName.split(/\s+/).length < 2))
      ctx.addIssue({ code: "custom", message: "Écris tes prénoms et ton nom de naissance complets." });
    if (c.needsQuestion && (!v.question || v.question.length < 10))
      ctx.addIssue({ code: "custom", message: "Écris ta question en une ou deux phrases (10 caractères au moins)." });
  });

export type PersonInput = z.infer<typeof personSchema>;
export type ConsultationInput = z.infer<typeof consultationInputSchema>;

/** Parties du grand jeu, dans l'ordre du compte-rendu. */
export const GRAND_JEU_PARTS = [
  { key: "ouverture", title: "Ta question", intro: "Le point de départ du grand jeu : ce que tu demandes, et comment les quatre approches vont l'éclairer." },
  { key: "astrologie", title: "L'astrologie", intro: "Ta carte du ciel de naissance, puis les douze mois à venir, avec leurs dates." },
  { key: "humandesign", title: "Le Human Design", intro: "Ta façon naturelle de décider et d'utiliser ton énergie, lue dans le schéma de ton corps." },
  { key: "numerologie", title: "La numérologie", intro: "Les nombres de ta date et de ton nom de naissance, et le rythme de ton année." },
  { key: "tarot", title: "Le tarot", intro: "Le tirage choisi pour ta question, et la lecture de chaque carte." },
  { key: "synthese", title: "La grande synthèse", intro: "Les quatre approches réunies, des pistes datées et ton calendrier des douze mois." },
  { key: "plan", title: "Ton plan d'action", intro: "Tes axes de travail, des gestes concrets, les meilleurs moments pour agir et tes repères pour avancer." },
] as const;
export type GrandJeuPart = (typeof GRAND_JEU_PARTS)[number]["key"];

export type ReportSection = { titre: string; paragraphes: string[]; partie?: GrandJeuPart };
export type AstroReport = {
  titre: string;
  sousTitre: string;
  sections: ReportSection[];
  /** Pack « Mon ciel » : un compte-rendu complet par lecture, livrés ensemble. */
  volets?: { type: PackVoletType; report: AstroReport }[];
};

/** Lectures réunies dans le pack « Mon ciel », dans l'ordre de livraison. */
export const PACK_VOLETS = ["natal", "annee"] as const;
export type PackVoletType = (typeof PACK_VOLETS)[number];

/** Commande d'une lecture du pack : mêmes données, traitée comme la consultation seule. */
export function voletInput(input: ConsultationInput, type: PackVoletType): ConsultationInput {
  return { ...input, type, residence: type === "annee" ? input.residence : null };
}

/** Calculs d'une lecture du pack : le thème natal seul ne reçoit ni révolution solaire ni périodes. */
export function voletCharts<T extends { solarReturn: unknown; transits: unknown; period: unknown }>(charts: T, type: PackVoletType): T {
  return type === "annee" ? charts : { ...charts, solarReturn: null, transits: null, period: null };
}

export function formatBirthLine(p: PersonInput): string {
  const [y, m, d] = p.date.split("-");
  if (!p.place) return `${d}/${m}/${y}`;
  const place = [p.place.name, p.place.region, p.place.country].filter(Boolean).join(", ");
  return `${d}/${m}/${y}${p.time ? ` à ${p.time.replace(":", " h ")}` : ", heure inconnue"}, ${place}`;
}

/** Mois civil à Paris, « AAAA-MM », pour la consultation offerte de l'abonnement L'Initiation. */
export function parisMonth(date = new Date()): string {
  return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit" }).format(date).slice(0, 7);
}
