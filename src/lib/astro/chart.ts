/**
 * Calcul de la carte du ciel. Uniquement de l'astronomie : aucune IA ici.
 * Positions apparentes géocentriques sur l'écliptique vraie de la date
 * (astronomy-engine, licence MIT), angles et maisons à partir du temps
 * sidéral local. Module pur, utilisable côté serveur et dans les tests.
 */
import * as Astronomy from "astronomy-engine";

export const SIGNS = [
  { key: "belier", label: "Bélier", glyph: "♈", element: "feu" },
  { key: "taureau", label: "Taureau", glyph: "♉", element: "terre" },
  { key: "gemeaux", label: "Gémeaux", glyph: "♊", element: "air" },
  { key: "cancer", label: "Cancer", glyph: "♋", element: "eau" },
  { key: "lion", label: "Lion", glyph: "♌", element: "feu" },
  { key: "vierge", label: "Vierge", glyph: "♍", element: "terre" },
  { key: "balance", label: "Balance", glyph: "♎", element: "air" },
  { key: "scorpion", label: "Scorpion", glyph: "♏", element: "eau" },
  { key: "sagittaire", label: "Sagittaire", glyph: "♐", element: "feu" },
  { key: "capricorne", label: "Capricorne", glyph: "♑", element: "terre" },
  { key: "verseau", label: "Verseau", glyph: "♒", element: "air" },
  { key: "poissons", label: "Poissons", glyph: "♓", element: "eau" },
] as const;

export type BodyKey =
  | "sun"
  | "moon"
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune"
  | "pluto"
  | "node";
export type PointKey = BodyKey | "asc" | "mc";

export const POINT_LABELS: Record<PointKey, string> = {
  sun: "Soleil",
  moon: "Lune",
  mercury: "Mercure",
  venus: "Vénus",
  mars: "Mars",
  jupiter: "Jupiter",
  saturn: "Saturne",
  uranus: "Uranus",
  neptune: "Neptune",
  pluto: "Pluton",
  node: "Nœud nord",
  asc: "Ascendant",
  mc: "Milieu du Ciel",
};

export const POINT_GLYPHS: Record<PointKey, string> = {
  sun: "☉",
  moon: "☽",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
  uranus: "♅",
  neptune: "♆",
  pluto: "♇",
  node: "☊",
  asc: "AC",
  mc: "MC",
};

const ASTRO_BODIES: Record<Exclude<BodyKey, "node">, Astronomy.Body> = {
  sun: Astronomy.Body.Sun,
  moon: Astronomy.Body.Moon,
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
  pluto: Astronomy.Body.Pluto,
};

export const BODY_ORDER: BodyKey[] = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
  "node",
];

export type ChartPoint = {
  key: PointKey;
  label: string;
  longitude: number;
  sign: number;
  signLabel: string;
  degree: number;
  minute: number;
  retrograde: boolean;
  house: number | null;
};

export type AspectType = "conjonction" | "sextile" | "carré" | "trigone" | "opposition";
export type Aspect = { a: PointKey; b: PointKey; type: AspectType; orb: number };

export type Place = {
  name: string;
  region: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
};

export type NatalInput = {
  firstName: string;
  date: string; // AAAA-MM-JJ, heure locale du lieu
  time: string | null; // HH:MM, null si inconnue
  place: Place;
};

export type Chart = {
  input: NatalInput;
  utc: string;
  utcOffsetMinutes: number;
  timeKnown: boolean;
  points: ChartPoint[];
  houses: number[] | null;
  houseSystem: "placidus" | "signes-entiers" | null;
  aspects: Aspect[];
};

const RAD = Math.PI / 180;
export const norm = (deg: number) => ((deg % 360) + 360) % 360;
const sind = (d: number) => Math.sin(d * RAD);
const cosd = (d: number) => Math.cos(d * RAD);
const tand = (d: number) => Math.tan(d * RAD);

/** Écart signé le plus court entre deux longitudes, de -180 à 180. */
export function angularDiff(a: number, b: number): number {
  return ((a - b + 540) % 360) - 180;
}

/** Longitude écliptique apparente d'un corps, en degrés. */
export function bodyLongitude(key: BodyKey, date: Date): number {
  if (key === "node") return meanNode(date);
  if (key === "sun") return norm(Astronomy.SunPosition(date).elon);
  const vec = Astronomy.GeoVector(ASTRO_BODIES[key], date, true);
  return norm(Astronomy.Ecliptic(vec).elon);
}

function julianCenturies(date: Date): number {
  return (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
}

/** Nœud lunaire moyen (Meeus, chapitre 47). */
function meanNode(date: Date): number {
  const t = julianCenturies(date);
  return norm(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t + (t * t * t) / 467441);
}

/** Obliquité vraie de l'écliptique. */
function obliquity(date: Date): number {
  return Astronomy.e_tilt(Astronomy.MakeTime(date)).tobl;
}

function isRetrograde(key: BodyKey, date: Date): boolean {
  if (key === "sun" || key === "moon") return false;
  if (key === "node") return true;
  const before = bodyLongitude(key, new Date(date.getTime() - 43200000));
  const after = bodyLongitude(key, new Date(date.getTime() + 43200000));
  return angularDiff(after, before) < 0;
}

export function computeAngles(date: Date, latitude: number, longitude: number) {
  const eps = obliquity(date);
  const ramc = norm(Astronomy.SiderealTime(date) * 15 + longitude);
  const mc = norm(Math.atan2(sind(ramc), cosd(ramc) * cosd(eps)) / RAD);
  const asc = norm(
    Math.atan2(cosd(ramc), -(sind(ramc) * cosd(eps) + tand(latitude) * sind(eps))) / RAD,
  );
  return { asc, mc, ramc, eps };
}

function eclipticFromRa(ra: number, eps: number): number {
  return norm(Math.atan2(sind(ra), cosd(ra) * cosd(eps)) / RAD);
}

/** Cuspide Placidus. above = maisons 11 et 12, sinon maisons 2 et 3. */
function placidusCusp(ramc: number, eps: number, lat: number, f: number, above: boolean): number | null {
  let ra = above ? ramc + f * 90 : ramc + 180 - f * 90;
  let lon = eclipticFromRa(ra, eps);
  for (let i = 0; i < 50; i++) {
    const dec = Math.asin(sind(eps) * sind(lon)) / RAD;
    const x = -tand(lat) * tand(dec);
    if (Math.abs(x) > 1) return null;
    const dsa = Math.acos(x) / RAD;
    ra = above ? ramc + f * dsa : ramc + 180 - f * (180 - dsa);
    const next = eclipticFromRa(ra, eps);
    if (Math.abs(angularDiff(next, lon)) < 1e-7) return next;
    lon = next;
  }
  return lon;
}

export function placidusHouses(date: Date, latitude: number, longitude: number): number[] | null {
  const { asc, mc, ramc, eps } = computeAngles(date, latitude, longitude);
  const c11 = placidusCusp(ramc, eps, latitude, 1 / 3, true);
  const c12 = placidusCusp(ramc, eps, latitude, 2 / 3, true);
  const c2 = placidusCusp(ramc, eps, latitude, 2 / 3, false);
  const c3 = placidusCusp(ramc, eps, latitude, 1 / 3, false);
  if (c11 === null || c12 === null || c2 === null || c3 === null) return null;
  const cusps = [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
  // Contrôle d'ordre : chaque maison avance dans le zodiaque.
  for (let i = 0; i < 12; i++) {
    const span = norm(cusps[(i + 1) % 12]! - cusps[i]!);
    if (span <= 0 || span >= 180) return null;
  }
  return cusps;
}

export function wholeSignHouses(asc: number): number[] {
  const first = Math.floor(asc / 30) * 30;
  return Array.from({ length: 12 }, (_, i) => norm(first + i * 30));
}

export function houseOf(longitude: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i]!;
    const span = norm(cusps[(i + 1) % 12]! - start);
    if (norm(longitude - start) < span) return i + 1;
  }
  return 12;
}

function toPoint(key: PointKey, longitude: number, retrograde: boolean, house: number | null): ChartPoint {
  const sign = Math.floor(longitude / 30);
  const within = longitude - sign * 30;
  let degree = Math.floor(within);
  let minute = Math.round((within - degree) * 60);
  if (minute === 60) {
    degree += 1;
    minute = 0;
  }
  return {
    key,
    label: POINT_LABELS[key],
    longitude,
    sign,
    signLabel: SIGNS[sign]!.label,
    degree,
    minute,
    retrograde,
    house,
  };
}

const ASPECTS: { type: AspectType; angle: number; orb: number }[] = [
  { type: "conjonction", angle: 0, orb: 8 },
  { type: "sextile", angle: 60, orb: 4 },
  { type: "carré", angle: 90, orb: 7 },
  { type: "trigone", angle: 120, orb: 7 },
  { type: "opposition", angle: 180, orb: 8 },
];

function orbFor(type: AspectType, a: PointKey, b: PointKey, base: number): number {
  const luminary = (k: PointKey) => k === "sun" || k === "moon";
  const minor = (k: PointKey) => k === "node" || k === "asc" || k === "mc";
  if (minor(a) || minor(b)) return type === "sextile" ? 2 : 4;
  return base + (luminary(a) || luminary(b) ? 2 : 0) - (type === "sextile" ? 0 : 0);
}

/** Aspects majeurs entre deux listes de points (ou à l'intérieur d'une liste). */
export function findAspects(listA: ChartPoint[], listB?: ChartPoint[]): Aspect[] {
  const result: Aspect[] = [];
  const same = !listB;
  const b = listB ?? listA;
  for (let i = 0; i < listA.length; i++) {
    for (let j = same ? i + 1 : 0; j < b.length; j++) {
      const p = listA[i]!;
      const q = b[j]!;
      if (same && ((p.key === "asc" && q.key === "mc") || (p.key === "mc" && q.key === "asc"))) continue;
      if ((p.key === "node" || q.key === "node") && (p.key === "asc" || p.key === "mc" || q.key === "asc" || q.key === "mc")) continue;
      const sep = Math.abs(angularDiff(p.longitude, q.longitude));
      for (const asp of ASPECTS) {
        const orb = Math.abs(sep - asp.angle);
        if ((p.key === "node" || q.key === "node") && asp.type !== "conjonction") continue;
        if (orb <= orbFor(asp.type, p.key, q.key, asp.orb)) {
          result.push({ a: p.key, b: q.key, type: asp.type, orb: Math.round(orb * 100) / 100 });
        }
      }
    }
  }
  return result.sort((x, y) => x.orb - y.orb);
}

/** Positions des corps à une date, avec maisons si fournies. */
export function bodyPoints(date: Date, cusps: number[] | null): ChartPoint[] {
  return BODY_ORDER.map((key) => {
    const lon = bodyLongitude(key, date);
    return toPoint(key, lon, isRetrograde(key, date), cusps ? houseOf(lon, cusps) : null);
  });
}

/** Carte complète pour un instant UTC et un lieu. */
export function buildChart(input: NatalInput, utc: Date, utcOffsetMinutes: number): Chart {
  const timeKnown = input.time !== null;
  let houses: number[] | null = null;
  let houseSystem: Chart["houseSystem"] = null;
  const angles = timeKnown ? computeAngles(utc, input.place.latitude, input.place.longitude) : null;
  if (angles) {
    houses = placidusHouses(utc, input.place.latitude, input.place.longitude);
    houseSystem = "placidus";
    if (!houses) {
      houses = wholeSignHouses(angles.asc);
      houseSystem = "signes-entiers";
    }
  }
  const points = bodyPoints(utc, houses);
  if (angles && houses) {
    points.push(toPoint("asc", angles.asc, false, 1));
    points.push(toPoint("mc", angles.mc, false, houseOf(angles.mc, houses)));
  }
  return {
    input,
    utc: utc.toISOString(),
    utcOffsetMinutes,
    timeKnown,
    points,
    houses,
    houseSystem,
    aspects: findAspects(points),
  };
}

/** Instant où le Soleil revient à sa longitude natale, autour d'une date. */
export function findSolarReturn(natalSun: number, around: Date): Date {
  let lo = around.getTime() - 4 * 86400000;
  let hi = around.getTime() + 4 * 86400000;
  // Le Soleil avance d'environ un degré par jour : on cherche le changement de signe.
  const f = (ms: number) => angularDiff(bodyLongitude("sun", new Date(ms)), natalSun);
  if (f(lo) > 0 || f(hi) < 0) throw new Error("Retour solaire introuvable");
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

export type TransitEvent = {
  transit: BodyKey;
  natal: PointKey;
  type: AspectType;
  start: string;
  exact: string[];
  end: string;
};

const TRANSIT_BODIES: BodyKey[] = ["jupiter", "saturn", "uranus", "neptune", "pluto"];
const TRANSIT_TARGETS: PointKey[] = ["sun", "moon", "mercury", "venus", "mars", "asc", "mc"];

/** Transits lents sur les points natals, du jour de départ sur `days` jours. */
export function findTransits(natal: Chart, start: Date, days = 365, orb = 1): TransitEvent[] {
  const targets = natal.points.filter((p) => TRANSIT_TARGETS.includes(p.key));
  const events: TransitEvent[] = [];
  const step = 86400000;
  for (const body of TRANSIT_BODIES) {
    const series = Array.from({ length: days + 1 }, (_, i) => bodyLongitude(body, new Date(start.getTime() + i * step)));
    for (const target of targets) {
      for (const asp of ASPECTS) {
        let current: { start: number; exact: number[]; end: number; lastOrb: number; falling: boolean } | null = null;
        const flush = () => {
          if (!current) return;
          events.push({
            transit: body,
            natal: target.key,
            type: asp.type,
            start: new Date(start.getTime() + current.start * step).toISOString().slice(0, 10),
            exact: current.exact.map((d) => new Date(start.getTime() + d * step).toISOString().slice(0, 10)),
            end: new Date(start.getTime() + current.end * step).toISOString().slice(0, 10),
          });
          current = null;
        };
        for (let d = 0; d <= days; d++) {
          const sep = Math.abs(angularDiff(series[d]!, target.longitude));
          const o = Math.abs(sep - asp.angle);
          if (o <= orb) {
            if (!current) {
              // Fenêtre déjà ouverte au premier jour : l'aspect est-il encore en approche ?
              const nextSep = d < days ? Math.abs(angularDiff(series[d + 1]!, target.longitude)) : sep;
              const approaching = d > 0 || Math.abs(nextSep - asp.angle) < o;
              current = { start: d, exact: [], end: d, lastOrb: o, falling: approaching };
            }
            if (current.falling && o > current.lastOrb && d > current.start) {
              current.exact.push(d - 1);
              current.falling = false;
            } else if (!current.falling && o < current.lastOrb) {
              current.falling = true;
            }
            current.end = d;
            current.lastOrb = o;
          } else if (current && d - current.end > 30) {
            if (current.falling && current.lastOrb < orb) current.exact.push(current.end);
            flush();
          }
        }
        if (current) {
          const c = current as { exact: number[]; falling: boolean; end: number };
          if (c.exact.length === 0 && c.falling) c.exact.push(c.end);
          flush();
        }
      }
    }
  }
  const weight = (e: TransitEvent) =>
    TRANSIT_BODIES.indexOf(e.transit) * 10 + (["sun", "moon", "asc", "mc"].includes(e.natal) ? 5 : 0) + (e.type === "conjonction" || e.type === "opposition" || e.type === "carré" ? 3 : 0);
  return events.sort((a, b) => weight(b) - weight(a));
}

/** Format « 23°30' Poissons ». */
export function formatPosition(p: Pick<ChartPoint, "degree" | "minute" | "signLabel">): string {
  return `${p.degree}°${String(p.minute).padStart(2, "0")}' ${p.signLabel}`;
}

/** Toutes les données calculées d'une consultation. */
export type AstroCharts = {
  natal: Chart | null;
  tarot?: import("./oracle").OracleSpread | null;
  numerology?: import("./oracle").NumerologyBlock | null;
  /** Le grand jeu : Human Design, calendrier des douze mois, sections déjà écrites en cas de reprise. */
  humanDesign?: import("./humandesign").HumanDesign | null;
  calendar?: CalendarMonth[] | null;
  drafts?: Record<string, { titre: string; paragraphes: string[] }[]>;
  partner: Chart | null;
  solarReturn: Chart | null;
  synastry: Aspect[] | null;
  transits: TransitEvent[] | null;
  period: { start: string; end: string } | null;
};

/** Un mois du calendrier du grand jeu : nombre du mois et périodes actives, tous calculés. */
export type CalendarMonth = {
  month: string; // AAAA-MM
  label: string;
  personalYear: number;
  personalMonth: number;
  periods: { transit: BodyKey; natal: PointKey; type: AspectType; peak: string | null }[];
};
