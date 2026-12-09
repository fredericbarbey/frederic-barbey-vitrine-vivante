/**
 * La Roulotte de l'Académie (ex Cabinet céleste), côté serveur : commandes, paiement Stripe à l'unité,
 * calcul des cartes et rédaction du compte-rendu.
 * Règle : l'IA ne reçoit que des positions calculées ici, et un compte-rendu
 * qui cite une position absente du calcul est refusé puis réécrit.
 */
import { z } from "zod";
import {
  BODY_ORDER,
  POINT_LABELS,
  SIGNS,
  bodyLongitude,
  buildChart,
  findAspects,
  findSolarReturn,
  findTransits,
  formatPosition,
  type CalendarMonth,
  type Chart,
  type PointKey,
  type TransitEvent,
} from "./chart";
import { CENTERS, GATE_NAMES, HD_AUTHORITIES, HD_BODY_LABELS, HD_TYPES, computeHumanDesign } from "./humandesign";
import { birthToUtc, zoneOffsetMs } from "./time";
import {
  CABINET_NAME,
  CONSULTATIONS,
  parisMonth,
  consultationPrice,
  PACK_VOLETS,
  voletCharts,
  voletInput,
  type AstroBuyerKind,
  type AstroConsultationType,
  type AstroReport,
  type ConsultationInput,
  type GrandJeuPart,
  type PersonInput,
  type ReportSection,
} from "./consultations";
import { aiCostUsd } from "./ai-cost";
import { ARCANA_NAMES, drawOracle, numerologyFor } from "./oracle";
import { detectDomain, findArcana } from "../tarot-marseille";
import { computeProfile, detectNumeroDomain, findNumber } from "../numerologie";
import { ASPECT_MEANINGS, HOUSE_DOMAINS } from "./balance";

const houseLabel = (h: number) => `maison ${h} (${HOUSE_DOMAINS[h - 1]?.long ?? ""})`;
const aspectLabel = (t: keyof typeof ASPECT_MEANINGS) => `${t} (${ASPECT_MEANINGS[t]})`;

const STRIPE_BASE = "https://api.stripe.com/v1";
/** Modèle Claude utilisé pour la rédaction (réglable par la variable ROULOTTE_AI_MODEL). */
export const ASTRO_MODEL = process.env["ROULOTTE_AI_MODEL"] ?? "claude-sonnet-5-5";
export const MAX_ATTEMPTS = 5;

/** Adresse publique du site, pour les liens envoyés par e-mail. */
function siteUrl(): string {
  return (process.env["ROULOTTE_SITE_URL"] ?? "https://www.fredericbarbey.com").replace(/\/$/, "");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Admin = any;
async function admin(): Promise<Admin> {
  return (await import("./db.server")).roulotteDb();
}

export type { AstroCharts } from "./chart";
import type { AstroCharts } from "./chart";

export function newToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const TOKEN_RE = /^[a-f0-9]{48}$/;

/* ---------------------------------------------------------------- Cartes */

export function personChart(p: PersonInput): Chart {
  if (!p.place) throw new Error("Lieu de naissance manquant");
  const time = p.time ?? "12:00";
  const { utc, offsetMinutes } = birthToUtc(p.date, time, p.place.timezone, p.place.longitude);
  return buildChart({ firstName: p.firstName, date: p.date, time: p.time, place: p.place }, utc, offsetMinutes);
}

function localParts(instant: Date, timeZone: string) {
  const local = new Date(instant.getTime() + zoneOffsetMs(instant.getTime(), timeZone));
  const iso = local.toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

/** Révolution solaire retenue : la dernière passée, ou la prochaine si elle tombe dans les 90 jours. */
export function chooseSolarReturn(natal: Chart, now = new Date()): Date {
  const sun = natal.points.find((p) => p.key === "sun")!.longitude;
  const [, m, d] = natal.input.date.split("-").map(Number) as [number, number, number];
  const year = now.getUTCFullYear();
  const returns = [year - 1, year, year + 1].map((y) => findSolarReturn(sun, new Date(Date.UTC(y, m - 1, d, 12))));
  const next = returns.find((r) => r.getTime() > now.getTime())!;
  if (next.getTime() - now.getTime() <= 90 * 86400000) return next;
  return [...returns].reverse().find((r) => r.getTime() <= now.getTime())!;
}

export function computeCharts(input: ConsultationInput, now = new Date()): AstroCharts {
  const c = CONSULTATIONS[input.type];
  const tarot = c.oracle ? drawOracle(input.question ?? "") : null;
  const numerology = c.oracle ? numerologyFor(input.person.date, input.person.birthName ?? input.person.firstName, now) : null;
  if (!c.astro) {
    return { natal: null, partner: null, solarReturn: null, synastry: null, transits: null, period: null, tarot, numerology };
  }
  const natal = personChart(input.person);
  let partner: Chart | null = null;
  let solarReturn: Chart | null = null;
  let synastry: AstroCharts["synastry"] = null;
  let transits: TransitEvent[] | null = null;
  let period: AstroCharts["period"] = null;

  if (input.type === "couple" && input.partner) {
    partner = personChart(input.partner);
    synastry = findAspects(
      natal.points.filter((p) => p.key !== "node"),
      partner.points.filter((p) => p.key !== "node"),
    ).filter((a) => a.orb <= 6);
  }
  if (input.type === "annee" || input.type === "monciel") {
    const sr = chooseSolarReturn(natal, now);
    const place = input.residence ?? input.person.place!;
    const local = localParts(sr, place.timezone);
    const offset = Math.round(zoneOffsetMs(sr.getTime(), place.timezone) / 60000);
    solarReturn = buildChart(
      { firstName: input.person.firstName, date: local.date, time: natal.timeKnown ? local.time : null, place },
      sr,
      offset,
    );
    transits = findTransits(natal, sr, 365).slice(0, 14);
    period = { start: sr.toISOString().slice(0, 10), end: new Date(sr.getTime() + 365 * 86400000).toISOString().slice(0, 10) };
  }
  if (input.type === "question" || input.type === "grandjeu") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    transits = findTransits(natal, start, 365).slice(0, 16);
    period = { start: start.toISOString().slice(0, 10), end: new Date(start.getTime() + 365 * 86400000).toISOString().slice(0, 10) };
  }
  if (input.type === "grandjeu") {
    return {
      natal, partner, solarReturn, synastry, transits, period, tarot, numerology,
      humanDesign: computeHumanDesign(new Date(natal.utc), natal.timeKnown),
      calendar: buildCalendar(input, transits ?? [], now),
    };
  }
  return { natal, partner, solarReturn, synastry, transits, period, tarot, numerology };
}

/** Calendrier du grand jeu : douze mois à partir du mois en cours, nombre du mois et périodes actives. */
export function buildCalendar(input: ConsultationInput, transits: TransitEvent[], now = new Date()): CalendarMonth[] {
  const [y0, m0] = parisMonth(now).split("-").map(Number) as [number, number];
  const name = input.person.birthName ?? input.person.firstName;
  return Array.from({ length: 12 }, (_, i) => {
    const y = y0 + Math.floor((m0 - 1 + i) / 12);
    const m = ((m0 - 1 + i) % 12) + 1;
    const month = `${y}-${String(m).padStart(2, "0")}`;
    const first = `${month}-01`;
    const last = `${month}-31`;
    const profile = computeProfile(input.person.date, name, new Date(y, m - 1, 15));
    const periods = transits
      .filter((t) => t.start <= last && t.end >= first)
      .slice(0, 4)
      .map((t) => ({ transit: t.transit, natal: t.natal, type: t.type, peak: t.exact.find((d) => d.startsWith(month)) ?? null }));
    const label = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 15)));
    return { month, label, personalYear: profile.personalYear, personalMonth: profile.personalMonth, periods };
  });
}

/* --------------------------------------------------- Données pour l'IA */

const MODALITY = ["cardinal", "fixe", "mutable"] as const;

function frDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

function chartBlock(title: string, c: Chart): string {
  const lines = [`## ${title}`];
  lines.push(
    c.timeKnown
      ? `Heure de naissance connue. Maisons : ${c.houseSystem === "placidus" ? "Placidus" : "signes entiers"}.`
      : "Heure de naissance inconnue : pas d'Ascendant, pas de Milieu du Ciel, pas de maisons. La Lune peut avoir bougé de quelques degrés dans la journée.",
  );
  for (const p of c.points) {
    lines.push(
      `- ${p.label} : ${formatPosition(p)}${p.retrograde && p.key !== "node" ? ", rétrograde" : ""}${p.house ? `, ${houseLabel(p.house)}` : ""}`,
    );
  }
  if (c.houses) {
    lines.push("Signe au début de chaque domaine de vie (cuspides) :");
    c.houses.forEach((h, i) => {
      const sign = Math.floor(h / 30);
      lines.push(`- ${houseLabel(i + 1)} : ${SIGNS[sign]!.label}`);
    });
  }
  const planets = c.points.filter((p) => BODY_ORDER.slice(0, 10).includes(p.key as never));
  const elements: Record<string, number> = { feu: 0, terre: 0, air: 0, eau: 0 };
  const modes: Record<string, number> = { cardinal: 0, fixe: 0, mutable: 0 };
  for (const p of planets) {
    elements[SIGNS[p.sign]!.element]! += 1;
    modes[MODALITY[p.sign % 3]!]! += 1;
  }
  lines.push(
    `Répartition des dix planètes. Éléments : feu ${elements["feu"]}, terre ${elements["terre"]}, air ${elements["air"]}, eau ${elements["eau"]}. Modes : cardinal ${modes["cardinal"]}, fixe ${modes["fixe"]}, mutable ${modes["mutable"]}.`,
  );
  if (c.aspects.length) {
    lines.push("Liens entre planètes (aspects, du plus serré au plus large) :");
    for (const a of c.aspects.slice(0, 22)) lines.push(`- ${POINT_LABELS[a.a]} ${aspectLabel(a.type)} ${POINT_LABELS[a.b]}`);
  }
  return lines.join("\n");
}

function transitBlock(transits: TransitEvent[]): string {
  const lines = ["## Périodes marquantes : planètes lentes du ciel actuel qui touchent le thème natal (transits)"];
  if (!transits.length) lines.push("Aucune période marquante des planètes lentes sur cette période.");
  for (const t of transits) {
    lines.push(
      `- ${POINT_LABELS[t.transit]} en transit ${aspectLabel(t.type)} ${POINT_LABELS[t.natal]} natal : du ${frDate(t.start)} au ${frDate(t.end)}, ${t.exact.length ? `au plus fort le ${t.exact.map(frDate).join(" puis le ")}` : "déjà au plus fort avant le début de la période, l'influence se dénoue"}`,
    );
  }
  return lines.join("\n");
}

function tarotBlock(t: NonNullable<AstroCharts["tarot"]>, question: string): string {
  const domain = detectDomain(question);
  const key = domain === "general" || domain === "sante" ? "spirituel" : domain;
  const lines = [`## Tirage du Tarot de Marseille : ${t.name}`, `Pourquoi ce tirage : ${t.reason}`];
  t.cards.forEach((c, i) => {
    const a = findArcana(c.slug);
    if (!a) return;
    lines.push(
      [
        `${i + 1}. Position « ${c.positionLabel} » (${c.positionRole}) : ${a.name} (arcane ${a.number}), ${c.reversed ? "inversée" : "à l'endroit"}`,
        `   Mots-clés : ${a.keywords}`,
        `   Symbolisme : ${a.symbolism}`,
        `   Sens : ${c.reversed ? a.reversed : a.upright}`,
        `   Lecture ${key} : ${a.domains[key]}`,
        `   Conseil : ${a.advice}`,
      ].join("\n"),
    );
  });
  lines.push("Cite uniquement ces arcanes. Écris leur nom exactement comme ici.");
  return lines.join("\n");
}

function numerologyBlock(n: NonNullable<AstroCharts["numerology"]>, question: string): string {
  const domain = detectNumeroDomain(question);
  const key = domain === "general" || domain === "sante" ? "spirituel" : domain;
  const lines = ["## Numérologie (calculée sur les prénoms et le nom de naissance)"];
  for (const x of n.numbers) {
    const s = findNumber(x.value);
    lines.push(`- ${x.label} : ${x.value}, ${s.title}. Mots-clés : ${s.keywords}. Essence : ${s.essence} Lecture ${key} : ${s.domains[key]}`);
  }
  lines.push("Cite uniquement ces nombres, avec ces valeurs exactes.");
  return lines.join("\n");
}

function humanDesignBlock(hd: NonNullable<AstroCharts["humanDesign"]>): string {
  const t = HD_TYPES[hd.type];
  const lines = ["## Human Design (calculé avec le même moteur astronomique que la carte du ciel)"];
  lines.push(`- Type : ${hd.typeLabel}. Quand tout va bien : ${t.signature}. Signal d'alerte : ${t.frein}.`);
  lines.push(`- Stratégie : ${hd.strategy}.`);
  lines.push(`- Autorité intérieure : ${hd.authorityLabel} (${HD_AUTHORITIES[hd.authority].sense}).`);
  lines.push(`- Profil : ${hd.profileLabel}.`);
  lines.push(`- Croix d'incarnation : ${hd.cross.label}.`);
  lines.push(`- ${hd.definition}.`);
  const defined = hd.centers.filter((c) => c.defined);
  const open = hd.centers.filter((c) => !c.defined);
  lines.push(`Centres définis (fonctionnement stable) : ${defined.length ? defined.map((c) => `${c.label} (${CENTERS[c.key].theme})`).join(" ; ") : "aucun"}.`);
  lines.push(`Centres ouverts (sensibles à l'entourage, lieux d'apprentissage) : ${open.length ? open.map((c) => `${c.label} (${CENTERS[c.key].theme})`).join(" ; ") : "aucun"}.`);
  lines.push(hd.channels.length ? "Canaux définis :" : "Aucun canal défini.");
  for (const c of hd.channels) lines.push(`- canal ${c.a}-${c.b}, ${c.name} : relie ${CENTERS[c.centers[0]].label} et ${CENTERS[c.centers[1]].label}`);
  lines.push("Portes actives :");
  for (const g of hd.gates) {
    const who = hd.activations.filter((a) => a.gate === g.gate).map((a) => `${HD_BODY_LABELS[a.body]} ${a.side === "personnalite" ? "conscient" : "inconscient"}`);
    lines.push(`- porte ${g.gate}, ${GATE_NAMES[g.gate]} (${CENTERS[g.center].label}) : ${who.join(", ")}`);
  }
  if (!hd.timeKnown) {
    lines.push(
      `Heure de naissance inconnue : calcul fait pour midi. Selon l'heure réelle, ces éléments peuvent changer : ${hd.uncertain.length ? hd.uncertain.join(", ") : "aucun élément principal"}. Reste prudent sur eux et dis-le simplement.`,
    );
  }
  lines.push("Cite uniquement ce type, ce profil, ces centres, ces canaux et ces portes.");
  return lines.join("\n");
}

function calendarBlock(calendar: CalendarMonth[]): string {
  const lines = ["## Calendrier des douze mois (calculé)"];
  for (const m of calendar) {
    const periods = m.periods.map((p) => `${POINT_LABELS[p.transit]} ${aspectLabel(p.type)} ${POINT_LABELS[p.natal]} natal${p.peak ? `, au plus fort le ${frDate(p.peak)}` : ""}`);
    lines.push(`- ${m.label} : mois personnel ${m.personalMonth} (${findNumber(m.personalMonth).title}), année personnelle ${m.personalYear}. ${periods.length ? `Périodes actives : ${periods.join(" ; ")}.` : "Aucune période marquante des planètes lentes."}`);
  }
  return lines.join("\n");
}

/** Données du grand jeu pour une partie : chaque partie ne reçoit que ce qu'elle lit. */
function grandJeuData(input: ConsultationInput, charts: AstroCharts, part: GrandJeuPart): string {
  const all = part === "ouverture" || part === "synthese" || part === "plan";
  const blocks: string[] = [];
  if (charts.natal && (all || part === "astrologie")) blocks.push(chartBlock(`Thème natal de ${input.person.firstName}`, charts.natal));
  if (charts.transits && (all || part === "astrologie")) blocks.push(transitBlock(charts.transits));
  if (charts.period) blocks.push(`Période couverte : du ${frDate(charts.period.start)} au ${frDate(charts.period.end)}.`);
  if (charts.humanDesign && (all || part === "humandesign")) blocks.push(humanDesignBlock(charts.humanDesign));
  if (charts.numerology && (all || part === "numerologie")) blocks.push(numerologyBlock(charts.numerology, input.question ?? ""));
  if (charts.calendar && (all || part === "numerologie")) blocks.push(calendarBlock(charts.calendar));
  if (charts.tarot && (all || part === "tarot")) blocks.push(tarotBlock(charts.tarot, input.question ?? ""));
  if (input.question) blocks.push(`## Question posée\n« ${input.question} »`);
  return blocks.join("\n\n");
}

export function dataForAi(input: ConsultationInput, charts: AstroCharts): string {
  const blocks: string[] = [];
  if (charts.natal) blocks.push(chartBlock(`Thème natal de ${input.person.firstName}`, charts.natal));
  if (charts.partner && input.partner) {
    blocks.push(chartBlock(`Thème natal de ${input.partner.firstName}`, charts.partner));
    blocks.push(
      [
        `## Liens entre vos deux ciels (aspects croisés, planètes de ${input.person.firstName} vers celles de ${input.partner.firstName})`,
        ...(charts.synastry ?? []).slice(0, 26).map((a) => `- ${POINT_LABELS[a.a]} de ${input.person.firstName} ${aspectLabel(a.type)} ${POINT_LABELS[a.b]} de ${input.partner!.firstName}`),
      ].join("\n"),
    );
  }
  if (charts.solarReturn) {
    blocks.push(
      chartBlock(
        `Révolution solaire du ${frDate(charts.solarReturn.utc.slice(0, 10))}, calculée pour ${charts.solarReturn.input.place.name}`,
        charts.solarReturn,
      ),
    );
  }
  if (charts.transits) blocks.push(transitBlock(charts.transits));
  if (charts.period) blocks.push(`Période couverte : du ${frDate(charts.period.start)} au ${frDate(charts.period.end)}.`);
  if (charts.tarot) blocks.push(tarotBlock(charts.tarot, input.question ?? ""));
  if (charts.numerology) blocks.push(numerologyBlock(charts.numerology, input.question ?? ""));
  if (input.question) blocks.push(`## Question posée\n« ${input.question} »`);
  return blocks.join("\n\n");
}

/* ------------------------------------------------- Plan de rédaction */

type SectionPlan = { titre: string; consigne: string; partie?: GrandJeuPart; longueur?: string };

export function reportPlan(input: ConsultationInput, charts: AstroCharts): SectionPlan[][] {
  const known = charts.natal?.timeKnown ?? false;
  const name = input.person.firstName;
  switch (input.type) {
    case "tirage":
      return [
        [
          { titre: "Ta question et le tirage choisi", consigne: "Accueille la question avec respect, puis explique pourquoi ce tirage a été choisi et ce que représente chaque position." },
          { titre: "Les cartes, une à une", consigne: "Chaque carte dans sa position, dans l'ordre du tirage, avec son sens (à l'endroit ou inversée) relié à la question. Un paragraphe par carte." },
        ],
        [
          { titre: "Ce que disent tes nombres", consigne: "Les nombres les plus parlants pour la question : chemin de vie, expression, âme, année et mois personnels." },
          { titre: "Quand les cartes et les nombres se rejoignent", consigne: "Les échos entre le tirage et les nombres : ce qui se confirme, ce qui se nuance." },
        ],
        [
          { titre: "Ma réponse", consigne: "Une réponse claire et honnête à la question, sans fatalisme : ce qui est favorisé, ce qui dépend des choix, le bon moment." },
          { titre: "Pistes pour avancer", consigne: "Quatre ou cinq pistes concrètes, chacune reliée à une carte ou à un nombre." },
        ],
      ];
    case "grandjeu":
      return [grandJeuPlan(input, charts)];
    case "monciel":
      // Le pack suit le plan de chaque lecture, écrite à part.
      return PACK_VOLETS.flatMap((t) => reportPlan(voletInput(input, t), voletCharts(charts, t)));
    case "natal":
      return [
        [
          { titre: "Ton portrait en quelques mots", consigne: "Un portrait vivant et reconnaissable de la personne, à partir des dominantes du thème (éléments, modes, planètes marquées). Elle doit se reconnaître dès les premières lignes. Donne envie de lire la suite." },
          { titre: "Ce qui t'anime au fond", consigne: "À partir du Soleil" + (known ? " et de son domaine de vie" : "") + " et de ses liens : ce qui la motive, ce qui la rend fière, là où elle rayonne." },
          { titre: "Ton monde intérieur", consigne: "À partir de la Lune" + (known ? " et de son domaine de vie" : "") + " : ses besoins affectifs, ce qui la rassure, ses réactions spontanées, ce qui l'apaise vraiment." },
          known
            ? { titre: "L'image que tu donnes", consigne: "À partir de l'Ascendant, de son maître et des planètes proches : la première impression qu'elle donne, sa façon d'aborder les gens et les situations nouvelles." }
            : { titre: "Ton style personnel", consigne: "Sans heure de naissance, décris son style à partir du Soleil, de Mercure, de Vénus et de Mars. Dis une seule fois, simplement, que l'heure exacte permettrait d'aller plus loin." },
        ],
        [
          { titre: "Ta façon de penser et de parler", consigne: "À partir de Mercure : comment elle réfléchit, apprend, décide et s'exprime, avec des exemples du quotidien." },
          { titre: "Ta façon d'aimer", consigne: "À partir de Vénus : comment elle aime, ce qui la séduit, ce dont elle a besoin dans une relation, ce qu'elle apprécie dans la vie." },
          { titre: "Ton énergie et ton courage", consigne: "À partir de Mars : comment elle agit, ce qui la met en colère, où trouver son énergie et comment la canaliser." },
          { titre: "Là où tu grandis, là où tu apprends", consigne: "À partir de Jupiter puis de Saturne : où la vie lui ouvre des portes, et où elle apprend la patience et gagne en solidité." },
        ],
        [
          known
            ? { titre: "Travail, argent, amour : tes domaines clés", consigne: "Les domaines de vie les plus habités du thème et le domaine de la vocation : concrètement, ce qui compte pour elle en travail, argent, couple, famille, amitiés." }
            : { titre: "Tes grands équilibres", consigne: "L'équilibre des éléments et des modes, traduit en exemples concrets du quotidien." },
          { titre: "Tes défis et comment les traverser", consigne: "Les deux ou trois tensions les plus fortes du thème (liens tendus, influence d'Uranus, Neptune ou Pluton sur ses planètes personnelles), décrites comme des situations qu'elle vit, avec une manière concrète de les traverser." },
          { titre: "Tes talents naturels", consigne: "Les deux ou trois harmonies les plus fortes du thème, décrites comme des talents qu'elle peut utiliser dès maintenant." },
          { titre: "Ta direction de vie", consigne: "À partir du nœud nord" + (known ? " et de son domaine de vie" : "") + " : vers quoi elle est appelée à grandir, et l'habitude confortable qu'elle est invitée à lâcher." },
        ],
        [
          { titre: `Synthèse pour ${name}`, consigne: "Une synthèse forte et chaleureuse : trois grandes forces, deux défis, une phrase qui résume." },
          { titre: "Pistes pour avancer", consigne: "Cinq gestes concrets et faciles à faire dans la vie de tous les jours, chacun dans un paragraphe court, chacun relié à un trait du portrait." },
        ],
      ];
    case "annee":
      return [
        [
          { titre: "Le climat de ton année", consigne: "Vue d'ensemble du ciel de l'anniversaire (révolution solaire) : l'ambiance et le grand thème des douze mois, en mots simples." },
          known
            ? { titre: "Ta façon d'aborder l'année", consigne: "À partir de l'Ascendant et du domaine de la vocation du ciel de l'anniversaire : l'attitude qui va te porter cette année, ce qui se joue côté travail et place dans le monde." }
            : { titre: "Le ton de l'année", consigne: "Sans heure de naissance, lis le ton de l'année avec les liens entre planètes du ciel de l'anniversaire." },
          { titre: "Ce qui sera mis en lumière", consigne: "À partir du Soleil du ciel de l'anniversaire" + (known ? " et de son domaine de vie" : " et de ses liens") + " : le domaine de vie où l'année se joue en priorité." },
        ],
        [
          { titre: "Ta vie intérieure cette année", consigne: "À partir de la Lune du ciel de l'anniversaire : tes besoins émotionnels de l'année, ce qui te ressourcera." },
          { titre: "Amour et relations", consigne: "À partir de Vénus du ciel de l'anniversaire, relue avec le thème natal : ce que l'année apporte en amour et en amitié." },
          { titre: "Projets et action", consigne: "À partir de Mars, Jupiter et Saturne du ciel de l'anniversaire : où agir, où grandir, où consolider." },
        ],
        [
          { titre: "Les moments clés de ton année", consigne: "Les périodes marquantes listées, dans l'ordre des dates. Pour chacune : les dates en clair, ce qu'elle va faire vivre et comment en profiter. Un paragraphe par période." },
          { titre: `Synthèse pour ${name}`, consigne: "La synthèse de l'année : trois priorités et un mot d'ordre." },
          { titre: "Pistes pour avancer", consigne: "Cinq gestes concrets et faciles, datés quand une période le permet." },
        ],
      ];
    case "couple": {
      const other = input.partner?.firstName ?? "ton ou ta partenaire";
      return [
        [
          { titre: "Vos deux portraits", consigne: `Portrait croisé de ${name} et de ${other} : ce qui anime chacun, ce dont chacun a besoin, ce qui se ressemble et ce qui se complète.` },
          { titre: "Ce qui vous attire", consigne: "À partir des liens entre Vénus, Mars, Soleil et Lune de l'un et de l'autre : attirance, désir, tendresse, en situations concrètes." },
        ],
        [
          { titre: "Votre façon de communiquer", consigne: "À partir de Mercure de chacun et de leurs liens : comment vous vous parlez, vous écoutez et vous comprenez, avec des exemples." },
          { titre: "Le lien émotionnel", consigne: "À partir de la Lune de chacun et de ses liens : ce dont chacun a besoin pour se sentir en sécurité, et comment se le donner." },
          { titre: "Les zones de frottement", consigne: "Les tensions les plus fortes entre vos deux ciels, décrites comme des situations que vous vivez, et comment en faire des occasions de vous ajuster." },
        ],
        [
          { titre: "Ce qui vous fait grandir ensemble", consigne: "À partir des liens de Jupiter et de Saturne : ce qui porte la relation et ce qui la rend solide dans la durée." },
          { titre: `Synthèse pour ${name} et ${other}`, consigne: "La synthèse du lien : trois forces du couple, deux points d'attention." },
          { titre: "Pistes pour votre relation", consigne: "Cinq gestes concrets et faciles à vivre à deux." },
        ],
      ];
    }
    case "question":
      return [
        [
          { titre: "Ta question à la lumière de ton ciel", consigne: "Reformule la question avec respect, puis montre ce que le thème natal révèle de la personne face à ce sujet, en mots simples." },
          { titre: "Tes forces et tes freins sur ce sujet", consigne: "Les ressources et les fragilités du thème natal sur ce sujet précis, en situations concrètes." },
        ],
        [
          { titre: "Les moments clés des mois à venir", consigne: "Les périodes marquantes listées qui concernent la question, dans l'ordre des dates, avec les dates en clair et ce qu'elles vont faire vivre." },
          { titre: "Périodes porteuses et périodes de vigilance", consigne: "Classe les périodes : celles qui soutiennent la question, celles qui demandent patience ou prudence, toujours avec les dates." },
        ],
        [
          { titre: "Ma réponse", consigne: "Une réponse claire et honnête à la question, sans fatalisme : ce qui est favorisé, ce qui dépend de ses choix, le moment le plus propice." },
          { titre: "Pistes pour avancer", consigne: "Quatre ou cinq gestes concrets et faciles, datés quand une période le permet." },
        ],
      ];
  }
}

/** Le grand jeu : une trentaine de sections, rangées en sept parties, plan d'action compris. */
export function grandJeuPlan(input: ConsultationInput, charts: AstroCharts): SectionPlan[] {
  const known = charts.natal?.timeKnown ?? false;
  const L3 = "3 paragraphes de 4 à 6 phrases";
  const L2 = "2 paragraphes de 4 à 6 phrases";
  const sec = (partie: GrandJeuPart, titre: string, consigne: string, longueur = L3): SectionPlan => ({ partie, titre, consigne, longueur });
  const cards = charts.tarot?.cards ?? [];
  const months = charts.calendar ?? [];
  const half = (list: typeof months) => (list.length ? `de ${list[0]!.label} à ${list[list.length - 1]!.label}` : "");
  return [
    sec("ouverture", "Ta question au cœur du grand jeu", "Reformule la question ou le thème avec respect et précision. Dis ce qu'elle engage dans la vie de la personne. Annonce simplement comment le ciel, le Human Design, les nombres et les cartes vont l'éclairer, chacun avec son regard."),

    sec("astrologie", "Ton portrait céleste", "Un portrait vivant et reconnaissable à partir des dominantes du thème (éléments, modes, planètes marquées). Elle doit se reconnaître dès les premières lignes."),
    sec("astrologie", "Ce qui t'anime, ce qui te rassure" + (known ? ", l'image que tu donnes" : ""), "À partir du Soleil et de la Lune, avec leur signe" + (known ? ", leur domaine de vie, puis l'Ascendant" : "") + " : ce qui la motive, ses besoins affectifs" + (known ? ", la première impression qu'elle donne" : ". L'heure de naissance est inconnue : dis une seule fois que l'heure exacte permettrait d'aller plus loin") + "."),
    sec("astrologie", "Ta façon de penser, d'aimer et d'agir", "À partir de Mercure, de Vénus et de Mars, avec leur signe" + (known ? " et leur domaine de vie" : "") + " : comment elle réfléchit et parle, comment elle aime, comment elle agit et se met en colère. Exemples du quotidien."),
    sec("astrologie", "Là où tu grandis, là où tu te construis", "À partir de Jupiter puis de Saturne" + (known ? ", avec leur domaine de vie" : "") + " : où la vie lui ouvre des portes, où elle apprend la patience et gagne en solidité. Un mot sur l'empreinte d'Uranus, de Neptune ou de Pluton quand elle touche une planète personnelle."),
    known
      ? sec("astrologie", "Tes domaines de vie les plus habités", "Les domaines de vie où se trouvent le plus de planètes, et le domaine de la vocation : ce qui compte concrètement pour elle en travail, argent, couple, famille, amitiés.")
      : sec("astrologie", "Tes grands équilibres", "L'équilibre des éléments et des modes, traduit en exemples concrets du quotidien."),
    sec("astrologie", "Tes talents naturels et tes défis", "Les deux ou trois harmonies les plus fortes du thème, décrites comme des talents, puis les deux ou trois tensions les plus fortes, décrites comme des situations qu'elle vit, avec une manière concrète de les traverser."),
    sec("astrologie", "Les six premiers mois, date par date", "Les périodes marquantes listées qui sont actives dans les six premiers mois de la période couverte, dans l'ordre des dates. Pour chacune : les dates en clair, le climat qu'elle installe, et comment s'en servir. Ce sont des repères, jamais des annonces.", "4 paragraphes de 4 à 5 phrases"),
    sec("astrologie", "Les six mois suivants, date par date", "Les périodes marquantes listées qui sont actives dans les six derniers mois de la période couverte, dans l'ordre des dates, sans reprendre celles déjà terminées. Pour chacune : les dates en clair, le climat, et comment s'en servir.", "4 paragraphes de 4 à 5 phrases"),
    sec("astrologie", "Ce que ton ciel dit de ta question", "Relie le thème natal et les périodes à venir à la question posée : les forces sur lesquelles s'appuyer, les réflexes à surveiller, la période la plus porteuse, avec ses dates."),

    sec("humandesign", "Ton type et ta stratégie", "Explique simplement ce qu'est le Human Design en deux phrases, puis le type de la personne : comment son énergie fonctionne, ce qu'elle ressent quand elle suit sa nature et le signal d'alerte quand elle s'en éloigne. Puis la stratégie, avec des exemples de la vie courante."),
    sec("humandesign", "Ton autorité intérieure : comment décider", "L'autorité intérieure expliquée simplement : où se trouve sa boussole, à quoi elle ressemble dans le corps et dans le quotidien, les pièges habituels, et une façon concrète de l'utiliser pour une petite puis une grande décision."),
    sec("humandesign", "Ton profil et ta croix d'incarnation", "Le profil : les deux rôles qu'il réunit et comment ils se complètent dans ses relations et son travail. Puis la croix d'incarnation, présentée comme un fil rouge de vie possible, à partir de ses quatre portes."),
    sec("humandesign", "Tes centres définis et tes centres ouverts", "Les centres définis : ce qui est stable et fiable chez elle. Les centres ouverts : là où elle capte l'ambiance et les autres, ce qu'elle risque de prendre pour elle, et la sagesse qu'elle peut en tirer. Situations concrètes.", "4 paragraphes de 4 à 5 phrases"),
    sec("humandesign", "Tes canaux et tes portes", "Les canaux définis, un par un, comme des talents constants. Puis trois ou quatre portes actives parlantes pour la question. S'il n'y a aucun canal, parle des portes et de l'ouverture que cela donne."),
    sec("humandesign", "Ce que ton Human Design dit de ta question", "Applique le type, la stratégie et l'autorité à la question posée : comment aborder ce sujet en respectant sa nature, ce qu'il vaut mieux éviter, le premier pas juste.", L2),

    sec("numerologie", "Ton chemin de vie et ton jour de naissance", "Le chemin de vie : la grande direction, les apprentissages, les talents. Puis le nombre du jour de naissance, comme une couleur personnelle. Situations concrètes."),
    sec("numerologie", "Ce que ton nom raconte", "Le nombre d'expression, le nombre de l'âme et le nombre de personnalité : ce qu'elle montre, ce qu'elle désire au fond, l'image qu'elle renvoie, et comment ces trois nombres s'accordent ou se bousculent."),
    sec("numerologie", "Ton année et ton rythme, mois après mois", "L'année personnelle en cours et ce qu'elle invite à vivre. Puis le rythme des mois personnels du calendrier, en nommant les mois les plus parlants pour la question. Des repères, jamais des annonces."),

    sec("tarot", "Le tirage choisi pour toi", "Pourquoi ce tirage a été choisi, ce que représente chaque position, et l'impression d'ensemble que donnent les cartes posées côte à côte.", L2),
    ...cards.map((c, i) =>
      sec("tarot", `Carte ${i + 1} : ${findArcana(c.slug)?.name ?? c.name}`, `La carte ${i + 1} seulement, dans la position « ${c.positionLabel} » (${c.positionRole}), ${c.reversed ? "inversée" : "à l'endroit"} : ce que montre son image, son sens dans cette position, et ce qu'elle dit de la question. Ne décris aucune autre carte.`, L2),
    ),
    sec("tarot", "Ce que le tirage répond", "Le fil qui relie les cartes entre elles, de la première à la dernière : l'histoire qu'elles racontent ensemble et ce qu'elles répondent à la question.", L2),

    sec("synthese", "Les quatre lectures en dialogue", "Ce que le ciel, le Human Design, les nombres et les cartes disent ensemble : ce qui se confirme d'une approche à l'autre, ce qui se nuance, et ce que cela veut dire pour elle. Chaque paragraphe croise au moins deux approches.", "4 paragraphes de 4 à 5 phrases"),
    sec("synthese", "La grande synthèse", "Une synthèse ample et chaleureuse : trois forces, deux points d'attention, et une phrase qui résume, chacune appuyée sur au moins deux approches."),
    sec("synthese", "La réponse à ta question", "Une réponse claire et honnête à la question, sans fatalisme : ce qui est favorisé, ce qui dépend de ses choix, la façon de décider selon son autorité intérieure, et la période la plus propice avec ses dates."),
    sec("synthese", "Tes pistes datées", "Six pistes concrètes et faciles à faire, une par paragraphe. Chacune commence par une période ou un mois précis de la période couverte, s'appuie sur une approche nommée, et dit quoi faire.", "6 paragraphes de 2 à 4 phrases"),
    sec("synthese", `Ton calendrier, ${half(months.slice(0, 6))}`, `Un paragraphe par mois, dans l'ordre, pour les six premiers mois du calendrier. Chaque paragraphe commence par le nom du mois et l'année, donne le climat du mois à partir de son mois personnel et de ses périodes actives, puis un geste simple.`, "6 paragraphes de 3 à 4 phrases, un par mois"),
    sec("synthese", `Ton calendrier, ${half(months.slice(6))}`, `Un paragraphe par mois, dans l'ordre, pour les six derniers mois du calendrier. Chaque paragraphe commence par le nom du mois et l'année, donne le climat du mois à partir de son mois personnel et de ses périodes actives, puis un geste simple.`, "6 paragraphes de 3 à 4 phrases, un par mois"),

    sec("plan", "Tes axes de travail", "De 3 à 5 axes de travail tirés de la question ou du thème choisi, un par paragraphe. Chaque paragraphe commence par le nom de l'axe, donne l'objectif en une phrase, puis trois gestes concrets et simples à faire, chacun appuyé sur une approche nommée (ciel, Human Design, nombres ou cartes).", "4 paragraphes de 5 à 6 phrases"),
    sec("plan", "Le bon moment pour agir", "Pour chaque axe, dans le même ordre, le meilleur moment pour passer à l'action, avec les dates tirées des transits et du calendrier, et ce qu'il vaut mieux attendre. Des repères, jamais des annonces.", "4 paragraphes de 3 à 4 phrases"),
    sec("plan", "Comment savoir que tu avances", "Pour chaque axe, deux ou trois signes concrets, visibles dans la vie de tous les jours, qui montrent que la personne avance, et quoi ajuster si rien ne bouge.", "4 paragraphes de 3 à 4 phrases"),
    sec("plan", "Ce mois-ci, puis les trois prochains mois", "Le premier geste à faire ce mois-ci, très précis et facile. Puis ce qu'elle met en place mois par mois sur les trois mois suivants, en nommant chaque mois et en s'appuyant sur son mois personnel et ses périodes actives.", "4 paragraphes de 3 à 5 phrases"),
    sec("plan", "Ton année d'action, saison par saison", "Le plan sur douze mois, saison par saison (quatre paragraphes de trois mois chacun) : l'intention de la saison, l'axe à privilégier et un rendez-vous avec elle-même pour faire le point. Chaque paragraphe nomme ses trois mois.", "4 paragraphes de 4 à 5 phrases"),
  ];
}

/* ---------------------------------------------- Contrôles du texte */

const SIGN_LABELS = SIGNS.map((s) => s.label);
const SIGN_RE = SIGN_LABELS.join("|");
const POINT_ENTRIES = Object.entries(POINT_LABELS) as [PointKey, string][];
const FORBIDDEN = /\b(soins?|soigner|soignant|gu[ée]ri[rst]?|gu[ée]rison|gu[ée]risseu[rs]e?|th[ée]rap\w*|sant[ée]|maladies?|malades?|m[ée]dic\w*|m[ée]decins?|diagnostics?|traitements?|sympt[ôo]mes?|patients?|d[ée]c[èe]s|mourir|mort[se]?|accidents?)\b/i;

/** Signes autorisés pour chaque point, selon toutes les cartes de la commande. */
function allowedSigns(charts: AstroCharts): Map<PointKey, Set<string>> {
  const map = new Map<PointKey, Set<string>>();
  const add = (k: PointKey, s: string) => {
    if (!map.has(k)) map.set(k, new Set());
    map.get(k)!.add(s);
  };
  for (const c of [charts.natal, charts.partner, charts.solarReturn]) {
    if (!c) continue;
    for (const p of c.points) add(p.key, p.signLabel);
  }
  if (charts.period) {
    const start = Date.parse(charts.period.start);
    for (let d = 0; d <= 365; d += 5) {
      const date = new Date(start + d * 86400000);
      for (const k of BODY_ORDER) add(k, SIGNS[Math.floor(bodyLongitude(k, date) / 30)]!.label);
    }
  }
  return map;
}

function allowedHouses(charts: AstroCharts): Map<PointKey, Set<number>> {
  const map = new Map<PointKey, Set<number>>();
  for (const c of [charts.natal, charts.partner, charts.solarReturn]) {
    if (!c) continue;
    for (const p of c.points) {
      if (p.house === null) continue;
      if (!map.has(p.key)) map.set(p.key, new Set());
      map.get(p.key)!.add(p.house);
    }
  }
  return map;
}

/** Liste des incohérences : un point placé dans un signe ou une maison absents du calcul. */
export function checkPositions(text: string, charts: AstroCharts): string[] {
  const signs = allowedSigns(charts);
  const houses = allowedHouses(charts);
  const anyHouses = [charts.natal, charts.partner, charts.solarReturn].some((c) => c?.houses);
  const problems: string[] = [];
  for (const [key, label] of POINT_ENTRIES) {
    const re = new RegExp(`\\b${label}\\b(?:\\s+(?:natale?|natal|de l'année|en transit|progressée?))?\\s+(?:est\\s+|se trouve\\s+|placée?\\s+|situ[ée]e?\\s+)?en\\s+(${SIGN_RE})\\b`, "g");
    for (const m of text.matchAll(re)) {
      if (!signs.get(key)?.has(m[1]!)) problems.push(`${label} en ${m[1]}`);
    }
    const reHouse = new RegExp(`\\b${label}\\b(?:\\s+(?:natale?|natal|de l'année|en transit))?(?:\\s+en\\s+(?:${SIGN_RE}))?,?\\s+(?:est\\s+|se trouve\\s+|placée?\\s+|situ[ée]e?\\s+)?en maison\\s+(\\d{1,2})\\b`, "g");
    for (const m of text.matchAll(reHouse)) {
      const h = Number(m[1]);
      if (!anyHouses || !houses.get(key)?.has(h)) problems.push(`${label} en maison ${h}`);
    }
  }
  return problems;
}

const NUMBER_PATTERNS: { re: RegExp; key: string }[] = [
  { re: /chemin de vie/i, key: "lifePath" },
  { re: /nombre d'expression/i, key: "expression" },
  { re: /nombre de l'âme/i, key: "soul" },
  { re: /nombre de personnalité/i, key: "personality" },
  { re: /année personnelle/i, key: "personalYear" },
  { re: /mois personnel/i, key: "personalMonth" },
];

/** Cartes non tirées ou nombres faux cités dans le texte. */
export function checkOracle(text: string, charts: AstroCharts): string[] {
  const problems: string[] = [];
  if (charts.tarot) {
    const drawn = new Set(charts.tarot.cards.map((c) => findArcana(c.slug)?.name ?? c.name));
    const ambiguous = charts.natal ? new Set(["Le Soleil", "La Lune"]) : new Set<string>();
    for (const name of ARCANA_NAMES) {
      if (drawn.has(name) || ambiguous.has(name)) continue;
      if (new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u").test(text)) problems.push(`carte non tirée : ${name}`);
    }
  }
  if (charts.numerology) {
    const values = charts.numerology.profile as unknown as Record<string, number>;
    for (const { re, key } of NUMBER_PATTERNS) {
      const full = new RegExp(`${re.source}\\s*(?:est\\s+(?:un\\s+|le\\s+)?|de\\s+|en\\s+|:\\s*|,\\s*)?(\\d{1,2})\\b`, "gi");
      for (const m of text.matchAll(full)) {
        if (key === "personalMonth" && charts.calendar?.some((c) => c.personalMonth === Number(m[1]))) continue;
        if (key === "personalYear" && charts.calendar?.some((c) => c.personalYear === Number(m[1]))) continue;
        if (Number(m[1]) !== values[key]) problems.push(`${m[0].trim()} (valeur calculée : ${values[key]})`);
      }
    }
  }
  return problems;
}

/** Human Design : type, profil, canaux ou portes cités mais absents du calcul. Mentions interdites du grand jeu. */
export function checkHumanDesign(text: string, charts: AstroCharts): string[] {
  const hd = charts.humanDesign;
  if (!hd) return [];
  const problems: string[] = [];
  const allowed = hd.type === "generateur-manifesteur" ? ["Générateur", "Manifesteur"] : [hd.typeLabel];
  for (const word of ["Générateur", "Manifesteur", "Projecteur", "Réflecteur"]) {
    if (!allowed.includes(word) && new RegExp(`(^|[^\\p{L}])${word}s?(?![\\p{L}])`, "u").test(text)) problems.push(`type absent du calcul : ${word}`);
  }
  for (const m of text.matchAll(/profil\s+(\d)\s*\/\s*(\d)/gi)) {
    if (`${m[1]}/${m[2]}` !== hd.profile) problems.push(`profil ${m[1]}/${m[2]} (profil calculé : ${hd.profile})`);
  }
  const channels = new Set(hd.channels.flatMap((c) => [`${c.a}-${c.b}`, `${c.b}-${c.a}`]));
  for (const m of text.matchAll(/canal\s+(\d{1,2})\s*[-\/]\s*(\d{1,2})/gi)) {
    if (!channels.has(`${m[1]}-${m[2]}`)) problems.push(`canal ${m[1]}-${m[2]} absent du calcul`);
  }
  const gates = new Set(hd.gates.map((g) => g.gate));
  for (const m of text.matchAll(/portes?\s+((?:\d{1,2}(?:\s*,\s*|\s+et\s+)?)+)/gi)) {
    for (const n of m[1]!.match(/\d{1,2}/g) ?? []) if (!gates.has(Number(n))) problems.push(`porte ${n} absente du calcul`);
  }
  const banned = text.match(/intelligence artificielle|\bIA\b|S[ée]verine|Fr[ée]d[ée]ric|algorithme|logiciel/);
  if (banned) problems.push(`mention interdite : ${banned[0]}`);
  return problems;
}

/** Retire les noms des cartes tirées avant le contrôle de vocabulaire (« La Mort » est un arcane). */
export function withoutDrawnNames(text: string, charts: AstroCharts): string {
  let t = text;
  for (const c of charts.tarot?.cards ?? []) {
    const name = findArcana(c.slug)?.name ?? c.name;
    t = t.split(name).join(" ");
  }
  return t;
}

export function cleanText(text: string): string {
  return text
    .replace(/\*\*?|__|#{1,6}\s?/g, "")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/,\s*,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function forbiddenWords(text: string): string[] {
  const found = new Set<string>();
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const m = sentence.match(FORBIDDEN);
    if (m) found.add(m[0]);
  }
  return [...found];
}

/** Jargon astrologique incompréhensible pour un néophyte : jamais dans la lecture. */
const JARGON = /(\b(?:conjonctions?|sextiles?|carrés?|trigones?|quinconces?|orbes?|cuspides?|r[ée]trogrades?|r[ée]volutions? solaires?|transits?|n[œo]e?uds? (?:nord|sud|lunaires?)|placidus|milieu du ciel|ma[îi]tres? (?:de (?:ton |l')?ascendant|de maison)|planètes? lentes|générationnel(?:le)?s?|degrés?|en maison|maisons? \d{1,2})\b|\d+\s?°)/gi;

export function jargonWords(text: string): string[] {
  return [...new Set([...text.matchAll(JARGON)].map((m) => m[0].toLowerCase()))];
}

/* ------------------------------------------------------- Rédaction */

const sectionsSchema = z.object({
  sections: z.array(z.object({ titre: z.string(), paragraphes: z.array(z.string()) }).strict()),
}).strict();

function systemPrompt(input: ConsultationInput): string {
  const couple = input.type === "couple";
  return `Tu es une astrologue, tarologue et numérologue de grande expérience, autrice des consultations de La Roulotte de Frédéric Barbey. Tu écris un compte-rendu personnel, profond et surtout utile.
Ton lecteur ne connaît rien à l'astrologie. Il veut se reconnaître, mieux comprendre sa vie et repartir avec des clés concrètes, sans effort pour comprendre. Les données techniques te servent à interpréter, elles ne s'écrivent pas.
Règles absolues :
- Tu t'appuies uniquement sur les données calculées fournies. Tu n'inventes aucun signe, aucune planète, aucune date. Tu ne calcules rien toi-même.
- Aucun vocabulaire technique : jamais conjonction, sextile, carré, trigone, opposition au sens astrologique, orbe, degré, cuspide, rétrograde, transit, révolution solaire, nœud nord ou sud, Milieu du Ciel, maître, numéro de maison, « en maison ». Tu traduis toujours en mots de la vie : un domaine de vie (le couple, le travail, l'argent, la famille), une harmonie, une tension, une période.
- Tu peux nommer une planète ou un signe (par exemple « ta Vénus en Bélier »), au plus une ou deux fois par section, et tu dis aussitôt, dans la même phrase, ce que cela veut dire pour la personne. Repères : Soleil, ce qui t'anime ; Lune, tes émotions et tes besoins ; Ascendant, l'image que tu donnes ; Mercure, ta façon de penser et de parler ; Vénus, ta façon d'aimer ; Mars, ton énergie ; Jupiter, là où tu grandis ; Saturne, là où tu apprends la patience.
- Pour une période à venir, tu donnes les dates en clair (« de mars à juin 2027 ») et tu dis ce qu'elle va faire vivre, sans nommer le mécanisme.
- Chaque paragraphe parle de la vie réelle : des situations où la personne se reconnaît, des exemples du quotidien, et quand c'est utile un conseil concret qu'elle peut appliquer.
- Tu tutoies ${input.person.firstName}${couple ? `, et tu parles de ${input.partner?.firstName ?? "son ou sa partenaire"} à la troisième personne` : ""}.
- Français simple, phrases courtes et claires, ton chaleureux, jamais mièvre.
- Aucun tiret long ni demi-cadratin. Aucun astérisque, aucun Markdown, aucune liste à puces. Pas de tournure « X, pas Y ».
- Aucun vocabulaire de santé ou de médecine (pas de soin, guérison, thérapie, santé, maladie, symptôme, traitement). Aucune annonce de maladie, d'accident, de décès ou de malheur. Aucun conseil médical, juridique ou financier.
- Pas de fatalisme : tu décris des tendances, des climats et des possibilités. La personne garde toujours son libre arbitre.
- Quand tu nommes une planète dans un signe, écris-la exactement comme dans les données (par exemple « Vénus en Bélier »).
${
    input.type === "grandjeu"
      ? `- La longueur de chaque section est indiquée dans la demande : respecte-la exactement.
- Tu n'écris jamais « je ». Tu ne te présentes pas et tu ne dis jamais qui écrit ni comment le texte est produit. Aucune mention d'une personne qui rédige ou relit, ni d'un outil.
- Aucune prédiction certaine : tu parles de repères, de pistes, de climats possibles. Jamais « il va se passer » ni « tu vas rencontrer ».
- Human Design : tu utilises uniquement le type, la stratégie, l'autorité, le profil, la croix, les centres, les canaux et les portes fournis. Tu peux employer ces mots, en expliquant chacun simplement la première fois. Tu ne cites aucun autre type, profil, canal ou porte, même pour comparer.
- Le compte-rendu est long : chaque section apporte du neuf. Tu n'écris que ce qui relève de ta section et tu laisses aux autres sections du plan ce qui leur revient. Pas de phrase d'annonce, pas de résumé en fin de section.`
      : "- Chaque section compte 2 à 4 paragraphes de 4 à 7 phrases."
  }`;
}

type CallResult = { sections: ReportSection[]; inputTokens: number; outputTokens: number };

async function writeSections(
  apiKey: string,
  input: ConsultationInput,
  data: string,
  plan: SectionPlan[],
  feedback: string | null,
  outline?: string,
): Promise<CallResult> {
  const consignes = plan.map((s, i) => `${i + 1}. « ${s.titre} » : ${s.consigne}${s.longueur ? ` Longueur : ${s.longueur}.` : ""}`).join("\n");
  const prompt = `Données calculées de la consultation « ${CONSULTATIONS[input.type].title} » :

${data}

${outline ? `Plan complet du compte-rendu, pour situer tes sections (les autres sont écrites à part, ne les traite pas) :\n${outline}\n` : ""}
Rédige exactement ${plan.length} sections, dans cet ordre, avec ces titres exacts :
${consignes}
${feedback ? `\nAttention, la version précédente a été refusée : ${feedback}. Corrige ces points.` : ""}`;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: ASTRO_MODEL,
      max_tokens: 16000,
      system: systemPrompt(input),
      messages: [{ role: "user", content: prompt }],
      tools: [
        {
          name: "rediger_sections",
          description: "Remet les sections rédigées du compte-rendu, dans l'ordre demandé.",
          input_schema: {
            type: "object",
            properties: {
              sections: {
                type: "array",
                items: {
                  type: "object",
                  properties: { titre: { type: "string" }, paragraphes: { type: "array", items: { type: "string" } } },
                  required: ["titre", "paragraphes"],
                  additionalProperties: false,
                },
              },
            },
            required: ["sections"],
            additionalProperties: false,
          },
        },
      ],
      tool_choice: { type: "tool", name: "rediger_sections" },
    }),
  });
  const json = (await res.json()) as {
    content?: { type: string; input?: unknown }[];
    usage?: { input_tokens?: number; output_tokens?: number };
    error?: { message?: string };
  };
  if (!res.ok) throw new Error(`Rédaction impossible [${res.status}] : ${json.error?.message ?? ""}`);
  const bloc = json.content?.find((c) => c.type === "tool_use");
  const output = sectionsSchema.parse(bloc?.input);
  const usage = { inputTokens: json.usage?.input_tokens ?? 0, outputTokens: json.usage?.output_tokens ?? 0 };
  const sections = output.sections.slice(0, plan.length).map((s, i) => ({
    titre: plan[i]!.titre,
    paragraphes: s.paragraphes.map(cleanText).filter((p) => p.length > 0),
    ...(plan[i]!.partie ? { partie: plan[i]!.partie } : {}),
  }));
  return { sections, inputTokens: usage.inputTokens ?? 0, outputTokens: usage.outputTokens ?? 0 };
}

async function writeChecked(
  apiKey: string,
  input: ConsultationInput,
  charts: AstroCharts,
  data: string,
  plan: SectionPlan[],
  outline?: string,
): Promise<CallResult> {
  let feedback: string | null = null;
  let inputTokens = 0;
  let outputTokens = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await writeSections(apiKey, input, data, plan, feedback, outline);
    inputTokens += r.inputTokens;
    outputTokens += r.outputTokens;
    const text = r.sections.flatMap((s) => s.paragraphes).join(" ");
    const issues: string[] = [];
    if (r.sections.length !== plan.length || r.sections.some((s) => s.paragraphes.length < 1)) issues.push("une section manque ou est vide");
    const wrong = checkPositions(text, charts);
    if (wrong.length) issues.push(`positions absentes du calcul : ${wrong.join(", ")}`);
    const oracle = checkOracle(text, charts);
    if (oracle.length) issues.push(`éléments absents du tirage ou des nombres : ${oracle.join(", ")}`);
    const hd = checkHumanDesign(text, charts);
    if (hd.length) issues.push(`Human Design : ${hd.join(", ")}`);
    const words = forbiddenWords(withoutDrawnNames(text, charts));
    if (words.length) issues.push(`mots interdits : ${words.join(", ")}`);
    const jargon = jargonWords(withoutDrawnNames(text, charts));
    // Le jargon déclenche une réécriture, mais ne bloque jamais la livraison au dernier essai.
    if (!issues.length && (!jargon.length || attempt === 1)) {
      if (jargon.length) console.warn("[roulotte] jargon restant", jargon.join(", "));
      return { sections: r.sections, inputTokens, outputTokens };
    }
    if (jargon.length) issues.push(`vocabulaire technique à traduire en mots de la vie : ${jargon.join(", ")}`);
    feedback = issues.join(" ; ");
    console.warn("[roulotte] section refusée", feedback);
  }
  throw new Error(`Rédaction refusée après contrôle : ${feedback}`);
}

function reportTitle(input: ConsultationInput): { titre: string; sousTitre: string } {
  const c = CONSULTATIONS[input.type];
  const who = input.type === "couple" && input.partner ? `${input.person.firstName} et ${input.partner.firstName}` : input.person.firstName;
  return { titre: `${c.title}`, sousTitre: `${who}` };
}

/**
 * Le grand jeu : texte écrit section par section, par lots de deux sections d'une même partie.
 * Chaque lot reçoit le plan complet pour ne pas empiéter sur les autres, et un lot réussi est
 * gardé (drafts) : une reprise ne réécrit que ce qui manque.
 */
async function generateGrandJeu(
  apiKey: string,
  input: ConsultationInput,
  charts: AstroCharts,
  userId: string | null,
  saveDraft?: (key: string, sections: ReportSection[]) => Promise<void>,
): Promise<{ report: AstroReport; costUsd: number }> {
  const plan = grandJeuPlan(input, charts);
  const outline = plan.map((s, i) => `${i + 1}. ${s.titre}`).join("\n");
  const batches: SectionPlan[][] = [];
  for (const s of plan) {
    const last = batches[batches.length - 1];
    if (last && last.length < 2 && last[0]!.partie === s.partie) last.push(s);
    else batches.push([s]);
  }
  let inputTokens = 0;
  let outputTokens = 0;
  const results = await Promise.allSettled(
    batches.map(async (batch) => {
      const key = batch.map((s) => s.titre).join(" | ");
      const kept = charts.drafts?.[key];
      if (kept && kept.length === batch.length) return kept.map((s, i) => ({ ...s, partie: batch[i]!.partie! }));
      const r = await writeChecked(apiKey, input, charts, grandJeuData(input, charts, batch[0]!.partie!), batch, outline);
      inputTokens += r.inputTokens;
      outputTokens += r.outputTokens;
      await saveDraft?.(key, r.sections);
      return r.sections;
    }),
  );
  const failed = results.find((r) => r.status === "rejected");
  if (failed) throw failed.reason instanceof Error ? failed.reason : new Error("Rédaction interrompue");
  return {
    report: { ...reportTitle(input), sections: results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])) },
    costUsd: aiCostUsd(ASTRO_MODEL, inputTokens, outputTokens),
  };
}

export async function generateReport(
  input: ConsultationInput,
  charts: AstroCharts,
  userId: string | null,
  saveDraft?: (key: string, sections: ReportSection[]) => Promise<void>,
): Promise<{ report: AstroReport; costUsd: number }> {
  const apiKey = process.env["ANTHROPIC_API_KEY"];
  if (!apiKey) throw new Error("Clé de rédaction (ANTHROPIC_API_KEY) manquante");
  if (input.type === "grandjeu") return generateGrandJeu(apiKey, input, charts, userId, saveDraft);
  if (input.type === "monciel") {
    // Pack « Mon ciel » : chaque lecture est rédigée et contrôlée comme la consultation seule.
    const volets = await Promise.all(
      PACK_VOLETS.map(async (type) => ({ type, ...(await generateReport(voletInput(input, type), voletCharts(charts, type), userId)) })),
    );
    return {
      report: { ...reportTitle(input), sections: [], volets: volets.map((v) => ({ type: v.type, report: v.report })) },
      costUsd: volets.reduce((s, v) => s + v.costUsd, 0),
    };
  }
  const data = dataForAi(input, charts);
  // Petits lots parallèles de deux sections : chaque appel reste court, une réécriture aussi.
  const flat = reportPlan(input, charts).flat();
  const plans: SectionPlan[][] = [];
  for (let i = 0; i < flat.length; i += 2) plans.push(flat.slice(i, i + 2));
  const parts = await Promise.all(plans.map((plan) => writeChecked(apiKey, input, charts, data, plan)));
  const inputTokens = parts.reduce((s, p) => s + p.inputTokens, 0);
  const outputTokens = parts.reduce((s, p) => s + p.outputTokens, 0);
  return {
    report: { ...reportTitle(input), sections: parts.flatMap((p) => p.sections) },
    costUsd: aiCostUsd(ASTRO_MODEL, inputTokens, outputTokens),
  };
}

/* ---------------------------------------------------------- Stripe */

async function stripe<T>(path: string, body?: URLSearchParams): Promise<T> {
  const key = process.env["STRIPE_LIVE_API_KEY"];
  if (!key) throw new Error("Stripe n'est pas configuré.");
  const res = await fetch(`${STRIPE_BASE}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    ...(body ? { body } : {}),
  });
  const json = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(json.error?.message ?? `Stripe error ${res.status}`);
  return json;
}

export async function createConsultationCheckout(args: {
  origin: string;
  input: ConsultationInput;
  buyer: AstroBuyerKind;
  email: string;
  userId: string | null;
  source?: "live" | "test";
}): Promise<{ url: string; token: string }> {
  const db = await admin();
  const token = newToken();
  const listPrice = consultationPrice(args.input.type, args.buyer);
  const c = CONSULTATIONS[args.input.type];
  if (listPrice <= 0) throw new Error("Prix introuvable pour cette consultation.");
  const amount = listPrice;

  const { data: row, error } = await db
    .from("astro_consultations")
    .insert({
      token,
      user_id: args.userId,
      email: args.email.toLowerCase(),
      buyer_kind: args.buyer,
      consultation_type: args.input.type,
      amount_cents: amount * 100,
      input: { ...args.input, renonciationRetractation: new Date().toISOString() },
      source: args.source ?? "live",
    })
    .select("id")
    .single();
  if (error || !row) throw new Error("La commande n'a pas pu être enregistrée.");

  const body = new URLSearchParams({
    mode: "payment",
    locale: "fr",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(listPrice * 100),
    "line_items[0][price_data][tax_behavior]": "inclusive",
    "automatic_tax[enabled]": "true",
    billing_address_collection: "required",
    customer_email: args.email,
    "invoice_creation[enabled]": "true",
    "invoice_creation[invoice_data][description]": `Consultation à l'unité, ${CABINET_NAME} : ${c.title}`,
    "metadata[kind]": "astro_consultation",
    "metadata[consultation_id]": row.id,
    // Nom lisible dans la liste des transactions Stripe (sinon Stripe affiche l'identifiant pi_...).
    "payment_intent_data[description]": `${CABINET_NAME}, ${c.title}`,
    "payment_intent_data[metadata][kind]": "astro_consultation",
    "payment_intent_data[metadata][consultation_id]": row.id,
    success_url: `${args.origin}/la-roulotte/consultation/${token}?paiement=ok`,
    cancel_url: `${args.origin}/la-roulotte/?paiement=annule`,
    "line_items[0][price_data][product_data][name]": `${CABINET_NAME} : ${c.title}`,
    "line_items[0][price_data][product_data][description]": c.short,
    "line_items[0][price_data][product_data][tax_code]": "txcd_10000000",
  });
  const session = await stripe<{ id: string; url: string }>("/checkout/sessions", body);
  await db.from("astro_consultations").update({ stripe_session_id: session.id }).eq("id", row.id);
  return { url: session.url, token };
}

type StripeSessionLite = {
  id: string;
  payment_status?: string;
  amount_total?: number | null;
  metadata?: Record<string, string> | null;
};

/** Marque la commande payée si la session Stripe le confirme. */
export async function markPaidFromSession(session: StripeSessionLite): Promise<boolean> {
  const id = session.metadata?.["consultation_id"];
  if (!id || session.metadata?.["kind"] !== "astro_consultation" || session.payment_status !== "paid") return false;
  const db = await admin();
  const { data: row } = await db.from("astro_consultations").select("id, amount_cents, status").eq("id", id).maybeSingle();
  if (!row) return false;
  if ((session.amount_total ?? 0) < row.amount_cents) {
    console.error("[roulotte] montant payé inférieur au prix", id);
    return false;
  }
  if (row.status !== "pending_payment") return true;
  const { data: moved } = await db
    .from("astro_consultations")
    .update({ status: "paid", paid_at: new Date().toISOString(), stripe_session_id: session.id })
    .eq("id", id)
    .eq("status", "pending_payment")
    .select("email, consultation_type, amount_cents, buyer_kind, source, input");
  // Une seule alerte par vente : seul l'appel qui fait passer la commande à « payée » l'envoie.
  const sold = moved?.[0];
  if (sold) {
    if (sold.source !== "test") {
      try {
        const { envoyerMailRoulotte, adresseProprietaire } = await import("./mail.server");
        const prenom = (sold.input as { person?: { firstName?: string } } | null)?.person?.firstName ?? "";
        const titre = CONSULTATIONS[sold.consultation_type as AstroConsultationType]?.title ?? sold.consultation_type;
        await envoyerMailRoulotte({
          to: adresseProprietaire(),
          subject: `Vente La Roulotte : ${titre}, ${(sold.amount_cents / 100).toFixed(0)} €`,
          html: `<p>Nouvelle consultation payée sur La Roulotte.</p><p>${titre}<br>${prenom} (${sold.email})<br>${(sold.amount_cents / 100).toFixed(2)} € TTC</p>`,
        });
      } catch (e) {
        console.error("[roulotte] alerte de vente non envoyée", id, e);
      }
    }
  }
  return true;
}

export async function verifyPendingPayment(sessionId: string): Promise<boolean> {
  const session = await stripe<StripeSessionLite>(`/checkout/sessions/${encodeURIComponent(sessionId)}`);
  return markPaidFromSession(session);
}

/* ------------------------------------------------------ Traitement */

/** Réserve puis rédige une consultation payée. Renvoie le statut final. */
export async function processConsultation(id: string): Promise<string> {
  const db = await admin();
  const now = new Date().toISOString();
  const lease = new Date(Date.now() + 5 * 60000).toISOString();
  const { data: claimed } = await db
    .from("astro_consultations")
    .update({ status: "generating", locked_until: lease })
    .eq("id", id)
    .lt("attempts", MAX_ATTEMPTS)
    .or(`status.eq.paid,and(status.eq.generating,locked_until.lt.${now})`)
    .select("id, input, user_id, attempts, chart, email, token, paid_at, source, consultation_type, ai_cost_usd")
    .maybeSingle();
  if (!claimed) {
    const { data: row } = await db.from("astro_consultations").select("status").eq("id", id).maybeSingle();
    return row?.status ?? "missing";
  }
  const attempts = claimed.attempts + 1;
  await db.from("astro_consultations").update({ attempts }).eq("id", id);
  try {
    const input = claimed.input as unknown as ConsultationInput;
    // Le tirage est fait une seule fois : une reprise réutilise les cartes déjà tirées.
    const charts = (claimed.chart as unknown as AstroCharts | null) ?? computeCharts(input);
    await db.from("astro_consultations").update({ chart: charts as never }).eq("id", id);
    const big = input.type === "grandjeu";
    // Commande du grand jeu commencée avant le Human Design : on complète le calcul sans retirer les cartes.
    if (big && charts.natal && !charts.humanDesign) {
      charts.humanDesign = computeHumanDesign(new Date(charts.natal.utc), charts.natal.timeKnown);
      charts.calendar = buildCalendar(input, charts.transits ?? []);
    }
    // Le grand jeu est long : réservation plus longue, et chaque lot écrit est gardé pour une reprise.
    if (big) await db.from("astro_consultations").update({ locked_until: new Date(Date.now() + 12 * 60000).toISOString() }).eq("id", id);
    const saveDraft = async (key: string, sections: ReportSection[]) => {
      charts.drafts = { ...(charts.drafts ?? {}), [key]: sections.map((s) => ({ titre: s.titre, paragraphes: s.paragraphes })) };
      await db.from("astro_consultations").update({ chart: charts as never }).eq("id", id);
    };
    const previousCost = big ? Number(claimed.ai_cost_usd ?? 0) : 0;
    const { report, costUsd } = await generateReport(input, charts, claimed.user_id, big ? saveDraft : undefined);
    const { drafts: _drafts, ...finalCharts } = charts;
    await db
      .from("astro_consultations")
      .update({ status: "ready", report: report as never, ...(big ? { chart: finalCharts as never } : {}), ready_at: new Date().toISOString(), ai_cost_usd: previousCost + costUsd, locked_until: null, last_error: null })
      .eq("id", id);
    await emailDelivery(claimed);
    return "ready";
  } catch (e) {
    const message = e instanceof Error ? e.message.slice(0, 500) : "Erreur inconnue";
    console.error("[roulotte] rédaction échouée", id, message);
    await db
      .from("astro_consultations")
      .update({ status: attempts >= MAX_ATTEMPTS ? "failed" : "paid", locked_until: null, last_error: message })
      .eq("id", id);
    return attempts >= MAX_ATTEMPTS ? "failed" : "paid";
  }
}

/** Au-delà de ce délai après le paiement, l'e-mail précise que l'analyse a demandé plus de précision. */
export const LATE_DELIVERY_MS = 150_000;

/** Règle : un e-mail à chaque consultation livrée, une seule fois par commande, jamais pour un essai. */
export function shouldEmailDelivery(row: { source: string; input: unknown }): boolean {
  if (row.source !== "live") return false;
  return !(row.input as { emailLivraison?: string } | null)?.emailLivraison;
}

export function isLateDelivery(paidAt: string | null, now = Date.now()): boolean {
  return !!paidAt && now - Date.parse(paidAt) >= LATE_DELIVERY_MS;
}

/** Envoie les liens de la page et du PDF, sans pièce jointe. Un seul envoi par commande, jamais aux essais. */
async function emailDelivery(row: {
  id: string;
  email: string;
  token: string;
  paid_at: string | null;
  source: string;
  consultation_type: string;
  input: unknown;
}): Promise<void> {
  const input = row.input as ConsultationInput & { emailLivraison?: string };
  if (!shouldEmailDelivery(row)) return;
  try {
    const { envoyerMailRoulotte, mailLivraisonHtml } = await import("./mail.server");
    const title = CONSULTATIONS[row.consultation_type as AstroConsultationType]?.title ?? "Ta consultation";
    const url = `${siteUrl()}/la-roulotte/consultation/${row.token}`;
    const pdfUrl = `${siteUrl()}/api/public/astro-pdf/${row.token}`;
    const pack = row.consultation_type === "monciel";
    const name = input.person?.firstName?.replace(/</g, "&lt;") ?? "";
    const p = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">${t}</p>`;
    const res = await envoyerMailRoulotte({
      to: row.email,
      subject: `${title} : ton compte-rendu est prêt`,
      html: mailLivraisonHtml({
        eyebrow: CABINET_NAME,
        title: `${title} : ton compte-rendu est prêt`,
        preheader: "Ta carte du ciel et ta lecture complète t'attendent.",
        bodyHtml:
          p(`Bonjour${name ? ` ${name}` : ""},`) +
          (isLateDelivery(row.paid_at) ? p("Ton analyse a demandé un peu plus de précision. Elle est maintenant terminée.") : "") +
          (pack
            ? p("Tes deux comptes-rendus sont prêts : ton thème natal complet et ton année à venir. Le bouton ci-dessous ouvre le PDF de ton thème natal.") +
              p(`<a href="${pdfUrl}?volet=annee" style="color:#8A6A1F;font-weight:600;">Télécharger le PDF de mon année à venir</a>`)
            : p("Ta carte du ciel et ton compte-rendu complet sont prêts. Tu peux télécharger ton PDF imprimable avec le bouton ci-dessous.")) +
          p(`Tu peux aussi relire ${pack ? "tes deux lectures" : "ta consultation"} en ligne sur <a href="${url}" style="color:#8A6A1F;">ta page personnelle</a>. Garde cet e-mail : ces liens restent valables douze mois.`),
        ctaLabel: pack ? "Télécharger le PDF de mon thème natal" : "Télécharger mon PDF",
        ctaUrl: pdfUrl,
        footerHtml: "La Roulotte, Frédéric Barbey",
      }),
    });
    if (!res.ok) {
      console.error("[roulotte] e-mail de livraison non envoyé", row.id, res);
      return;
    }
    const db = await admin();
    await db
      .from("astro_consultations")
      .update({ input: { ...input, emailLivraison: new Date().toISOString() } as never })
      .eq("id", row.id);
  } catch (e) {
    console.error("[roulotte] e-mail de livraison en échec", row.id, e);
  }
}

/** File de reprise : consultations payées en attente, sessions non confirmées, alerte après une heure. */
export async function processPendingConsultations(limit = 3): Promise<{ processed: number; alerted: number }> {
  const db = await admin();
  const now = new Date().toISOString();
  const { data: unpaid } = await db
    .from("astro_consultations")
    .select("stripe_session_id")
    .eq("status", "pending_payment")
    .not("stripe_session_id", "is", null)
    .gt("created_at", new Date(Date.now() - 2 * 86400000).toISOString())
    .lt("created_at", new Date(Date.now() - 5 * 60000).toISOString())
    .limit(10);
  for (const u of unpaid ?? []) {
    try {
      await verifyPendingPayment(u.stripe_session_id!);
    } catch {
      /* session expirée ou abandonnée */
    }
  }
  const { data: pending } = await db
    .from("astro_consultations")
    .select("id")
    .lt("attempts", MAX_ATTEMPTS)
    .or(`status.eq.paid,and(status.eq.generating,locked_until.lt.${now})`)
    .order("paid_at", { ascending: true })
    .limit(limit);
  let processed = 0;
  for (const p of pending ?? []) {
    await processConsultation(p.id);
    processed += 1;
  }
  const alerted = await alertStuckConsultations();
  return { processed, alerted };
}

/** Une alerte e-mail au propriétaire pour chaque commande payée non livrée après une heure. */
async function alertStuckConsultations(): Promise<number> {
  const db = await admin();
  const { data: rows } = await db
    .from("astro_consultations")
    .select("id, consultation_type, status, last_error, paid_at, source, input")
    .in("status", ["paid", "generating", "failed"])
    .lt("paid_at", new Date(Date.now() - 3600000).toISOString())
    .eq("source", "live")
    .limit(20);
  type Bloquee = { id: string; consultation_type: string; status: string; last_error: string | null; paid_at: string | null; input: unknown };
  const fresh = ((rows ?? []) as Bloquee[]).filter((r) => !((r.input as Record<string, unknown>)?.["alerteEnvoyee"]));
  if (!fresh.length) return 0;
  try {
    const { envoyerMailRoulotte, adresseProprietaire } = await import("./mail.server");
    const lines = fresh
      .map((r) => `<li>${CONSULTATIONS[r.consultation_type as AstroConsultationType]?.title ?? r.consultation_type}, payée le ${new Date(r.paid_at!).toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}, statut ${r.status}${r.last_error ? `, dernière erreur : ${r.last_error.replace(/</g, "&lt;")}` : ""}</li>`)
      .join("");
    await envoyerMailRoulotte({
      to: adresseProprietaire(),
      subject: `La Roulotte : ${fresh.length} consultation(s) payée(s) non livrée(s)`,
      html: `<p>Ces consultations sont payées depuis plus d'une heure sans compte-rendu prêt :</p><ul>${lines}</ul><p>Elles restent dans la file et seront reprises automatiquement. </p>`,
    });
  } catch (e) {
    console.error("[roulotte] alerte non envoyée", e);
    return 0;
  }
  for (const r of fresh) {
    await db
      .from("astro_consultations")
      .update({ input: { ...(r.input as Record<string, unknown>), alerteEnvoyee: new Date().toISOString() } as never })
      .eq("id", r.id);
  }
  return fresh.length;
}
