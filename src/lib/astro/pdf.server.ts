/**
 * PDF de la Roulotte de l'Académie : couverture photo, sommaire, roue du ciel
 * avec ses symboles, équilibre des éléments, aspects, transits, tirage, nombres,
 * puis la lecture en chapitres. Polices de l'Académie (Syne, Plus Jakarta Sans).
 */
import type { PDFDocument, PDFFont, PDFImage, PDFPage, RGB } from "pdf-lib";
import { POINT_GLYPHS, POINT_LABELS, SIGNS, formatPosition, type AspectType, type AstroCharts, type Chart, type PointKey } from "./chart";
import { CABINET_NAME, CONSULTATIONS, formatBirthLine, type AstroReport, type ConsultationInput } from "./consultations";
import { spreadPoints, wheelAngle, wheelOrigin } from "./wheel";
import { chartBalance, chartHighlights, houseLegend, isKeyChapter } from "./balance";
import { roulotteCoverFades, roulotteFontFiles } from "./pdf-fonts.server";

const couleur = (red: number, green: number, blue: number): RGB => ({ type: "RGB", red, green, blue }) as RGB;
export const INK = couleur(0.13, 0.07, 0.03);
export const SOFT = couleur(0.4, 0.35, 0.29);
export const GOLD = couleur(0.78, 0.62, 0.255);
export const STONE = couleur(0.937, 0.925, 0.902);
export const PAPER = couleur(0.996, 0.992, 0.98);
export const WHITE = couleur(1, 1, 1);
export const LINE = couleur(0.86, 0.83, 0.77);
export const VELVET = couleur(0.52, 0.18, 0.16);

export const PW = 595.28;
export const PH = 841.89;
export const MX = 66;
export const CW = PW - MX * 2;
export const TOP = PH - 84;
export const BOTTOM = 76;
const RAD = Math.PI / 180;

/* ---------- Texte ---------- */

const TEXT_CODES = new Set<number>([
  ...Array.from({ length: 0x7f - 0x20 }, (_, i) => 0x20 + i),
  ...Array.from({ length: 0x180 - 0xa0 }, (_, i) => 0xa0 + i),
  0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2022, 0x20ac, 0x2032, 0x2033, 0x2122, 0x2212,
]);

/** Retire ce que les polices allégées ne savent pas dessiner. */
export function safe(text: string): string {
  return Array.from(text.replace(/[\u202f\u00a0\u2009]/g, " ").replace(/\s*[\u2013\u2014]\s*/g, ", "))
    .filter((ch) => TEXT_CODES.has(ch.codePointAt(0)!))
    .join("");
}

export type Fonts = { title: PDFFont; body: PDFFont; semi: PDFFont; italic: PDFFont; sym: PDFFont };
export type Cursor = { page: PDFPage; y: number };
export type TocEntry = { label: string; page: PDFPage; num?: string; group: "data" | "lecture" | "annexe" | "fin"; part?: boolean };
export type Ctx = { doc: PDFDocument; f: Fonts; running: string; toc: TocEntry[]; body?: { size: number; lead: number } };

export function w(font: PDFFont, text: string, size: number) {
  return font.widthOfTextAtSize(text, size);
}

export function txt(page: PDFPage, text: string, x: number, y: number, font: PDFFont, size: number, color: RGB = INK, opacity = 1) {
  const t = safe(text);
  if (t) page.drawText(t, { x, y, size, font, color, opacity });
}

export function center(page: PDFPage, text: string, cx: number, y: number, font: PDFFont, size: number, color: RGB = INK) {
  const t = safe(text);
  page.drawText(t, { x: cx - w(font, t, size) / 2, y, size, font, color });
}

export function right(page: PDFPage, text: string, rx: number, y: number, font: PDFFont, size: number, color: RGB = INK) {
  const t = safe(text);
  page.drawText(t, { x: rx - w(font, t, size), y, size, font, color });
}

/** Symbole astrologique (police de symboles). */
export function glyph(page: PDFPage, f: Fonts, g: string, cx: number, y: number, size: number, color: RGB = GOLD) {
  if (g === "AC" || g === "MC") {
    page.drawText(g, { x: cx - w(f.semi, g, size * 0.62) / 2, y: y + size * 0.08, size: size * 0.62, font: f.semi, color });
    return;
  }
  page.drawText(g, { x: cx - w(f.sym, g, size) / 2, y, size, font: f.sym, color });
}

/** Petites capitales espacées. */
export function tracked(page: PDFPage, text: string, x: number, y: number, font: PDFFont, size: number, color: RGB, tracking = 1.6, align: "left" | "center" | "right" = "left") {
  const chars = Array.from(safe(text));
  const total = chars.reduce((s, ch) => s + w(font, ch, size), 0) + tracking * (chars.length - 1);
  let cx = align === "left" ? x : align === "center" ? x - total / 2 : x - total;
  for (const ch of chars) {
    page.drawText(ch, { x: cx, y, size, font, color });
    cx += w(font, ch, size) + tracking;
  }
}

function wrapLines(text: string, font: PDFFont, size: number, widthFor: (i: number) => number): string[][] {
  const lines: string[][] = [];
  let cur: string[] = [];
  for (const word of safe(text).split(/\s+/).filter(Boolean)) {
    const next = [...cur, word].join(" ");
    if (cur.length && w(font, next, size) > widthFor(lines.length)) {
      lines.push(cur);
      cur = [word];
    } else cur.push(word);
  }
  if (cur.length) lines.push(cur);
  return lines;
}

export function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  return wrapLines(text, font, size, () => width).map((l) => l.join(" "));
}

/** Ligne justifiée, sauf la dernière du paragraphe ou une ligne trop aérée. */
function drawLine(page: PDFPage, words: string[], x: number, y: number, width: number, font: PDFFont, size: number, color: RGB, justify: boolean) {
  const widths = words.map((wd) => w(font, wd, size));
  const sum = widths.reduce((a, b) => a + b, 0);
  const gap = words.length > 1 ? (width - sum) / (words.length - 1) : 0;
  const space = w(font, " ", size);
  if (!justify || words.length < 2 || gap > space * 6) {
    page.drawText(words.join(" "), { x, y, size, font, color });
    return;
  }
  let cx = x;
  words.forEach((wd, i) => {
    page.drawText(wd, { x: cx, y, size, font, color });
    cx += widths[i]! + gap;
  });
}

/* ---------- Pages ---------- */

export function newPage(ctx: Ctx): Cursor {
  const page = ctx.doc.addPage([PW, PH]);
  page.drawRectangle({ x: 0, y: 0, width: PW, height: PH, color: PAPER });
  page.drawRectangle({ x: 22, y: 22, width: PW - 44, height: PH - 44, borderColor: GOLD, borderWidth: 0.6, borderOpacity: 0.45 });
  page.drawRectangle({ x: 26, y: 26, width: PW - 52, height: PH - 52, borderColor: GOLD, borderWidth: 0.3, borderOpacity: 0.3 });
  tracked(page, CABINET_NAME.toUpperCase(), MX, PH - 56, ctx.f.semi, 6.5, GOLD, 1.5);
  right(page, ctx.running, PW - MX, PH - 56, ctx.f.italic, 7.5, SOFT);
  page.drawLine({ start: { x: MX, y: PH - 64 }, end: { x: PW - MX, y: PH - 64 }, thickness: 0.4, color: LINE });
  return { page, y: TOP };
}

export function ensure(ctx: Ctx, c: Cursor, needed: number): Cursor {
  return c.y - needed < BOTTOM ? newPage(ctx) : c;
}

export function ornament(page: PDFPage, f: Fonts, cx: number, y: number, half = 46) {
  page.drawLine({ start: { x: cx - half, y: y + 3 }, end: { x: cx - 9, y: y + 3 }, thickness: 0.5, color: GOLD, opacity: 0.8 });
  page.drawLine({ start: { x: cx + 9, y: y + 3 }, end: { x: cx + half, y: y + 3 }, thickness: 0.5, color: GOLD, opacity: 0.8 });
  glyph(page, f, "✦", cx, y, 8);
}

/** En-tête d'une page de données : petite ligne dorée, grand titre, sous-titre. */
export function pageTitle(ctx: Ctx, c: Cursor, eyebrow: string, title: string, sub?: string): Cursor {
  const { f } = ctx;
  tracked(c.page, eyebrow.toUpperCase(), MX, c.y - 8, f.semi, 7, GOLD, 1.8);
  let y = c.y - 38;
  for (const l of wrap(title, f.title, 22, CW)) {
    txt(c.page, l, MX, y, f.title, 22);
    y -= 26;
  }
  if (sub) {
    txt(c.page, sub, MX, y + 6, f.italic, 9.5, SOFT);
    y -= 14;
  }
  c.page.drawLine({ start: { x: MX, y: y + 4 }, end: { x: MX + 38, y: y + 4 }, thickness: 1, color: GOLD });
  glyph(c.page, f, "✦", MX + 46, y + 1, 6.5);
  return { page: c.page, y: y - 18 };
}

/* ---------- Roue du ciel ---------- */

function sectorPath(a1: number, a2: number, r1: number, r2: number): string {
  const pts: string[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const a = (a1 + ((a2 - a1) * i) / steps) * RAD;
    pts.push(`${(r2 * Math.cos(a)).toFixed(2)} ${(-r2 * Math.sin(a)).toFixed(2)}`);
  }
  for (let i = steps; i >= 0; i--) {
    const a = (a1 + ((a2 - a1) * i) / steps) * RAD;
    pts.push(`${(r1 * Math.cos(a)).toFixed(2)} ${(-r1 * Math.sin(a)).toFixed(2)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

function drawWheel(page: PDFPage, f: Fonts, chart: Chart, cx: number, cy: number, R: number) {
  const origin = wheelOrigin(chart);
  const pt = (angle: number, r: number) => ({ x: cx + r * Math.cos(angle * RAD), y: cy + r * Math.sin(angle * RAD) });
  const rSign = R * 0.84;
  const rPlanet = R * 0.68;
  const rInner = R * 0.5;

  page.drawCircle({ x: cx, y: cy, size: R + 9, borderColor: GOLD, borderWidth: 0.5, borderOpacity: 0.5 });
  page.drawCircle({ x: cx, y: cy, size: R, color: WHITE });
  for (let s = 0; s < 12; s++) {
    const a = wheelAngle(s * 30, origin);
    page.drawSvgPath(sectorPath(a, a + 30, rSign, R), { x: cx, y: cy, color: s % 2 ? STONE : PAPER });
  }
  page.drawCircle({ x: cx, y: cy, size: R, borderColor: INK, borderWidth: 1.1 });
  page.drawCircle({ x: cx, y: cy, size: rSign, color: WHITE, borderColor: INK, borderWidth: 0.7 });
  page.drawCircle({ x: cx, y: cy, size: rInner, color: PAPER, borderColor: LINE, borderWidth: 0.6 });

  for (let d = 0; d < 360; d += 5) {
    const a = wheelAngle(d, origin);
    const len = d % 30 === 0 ? 0 : d % 10 === 0 ? 4.5 : 2.5;
    if (len) page.drawLine({ start: pt(a, rSign), end: pt(a, rSign + len), thickness: 0.3, color: SOFT });
  }
  for (let s = 0; s < 12; s++) {
    const a = wheelAngle(s * 30, origin);
    page.drawLine({ start: pt(a, rSign), end: pt(a, R), thickness: 0.6, color: INK });
    const mid = pt(a + 15, (R + rSign) / 2);
    glyph(page, f, SIGNS[s]!.glyph, mid.x, mid.y - 4.5, 13, s % 2 ? INK : GOLD);
  }

  if (chart.houses) {
    chart.houses.forEach((h, i) => {
      const a = wheelAngle(h, origin);
      const angular = i % 3 === 0;
      page.drawLine({ start: pt(a, angular ? 0 : rInner), end: pt(a, rSign), thickness: angular ? 1 : 0.4, color: angular ? INK : LINE });
      const next = chart.houses![(i + 1) % 12]!;
      const span = ((next - h + 360) % 360) / 2;
      const m = pt(wheelAngle(h + span, origin), rInner - 9);
      const label = String(i + 1);
      page.drawText(label, { x: m.x - w(f.body, label, 6.5) / 2, y: m.y - 2.3, size: 6.5, font: f.body, color: SOFT });
    });
    for (const key of ["asc", "mc"] as const) {
      const p = chart.points.find((q) => q.key === key);
      if (!p) continue;
      const e = pt(wheelAngle(p.longitude, origin), R + 18);
      const label = key === "asc" ? "AC" : "MC";
      page.drawText(label, { x: e.x - w(f.semi, label, 8) / 2, y: e.y - 3, size: 8, font: f.semi, color: VELVET });
    }
  }

  for (const a of chart.aspects) {
    if (a.type === "conjonction") continue;
    const pa = chart.points.find((p) => p.key === a.a)!;
    const pb = chart.points.find((p) => p.key === a.b)!;
    const harmonic = a.type === "trigone" || a.type === "sextile";
    page.drawLine({
      start: pt(wheelAngle(pa.longitude, origin), rInner),
      end: pt(wheelAngle(pb.longitude, origin), rInner),
      thickness: 0.6,
      color: harmonic ? GOLD : VELVET,
      opacity: 0.7,
    });
  }
  glyph(page, f, "✦", cx, cy - 3.5, 9);

  for (const { point, angle } of spreadPoints(chart.points, origin)) {
    if (point.key === "asc" || point.key === "mc") continue;
    const tick = wheelAngle(point.longitude, origin);
    page.drawLine({ start: pt(tick, rSign), end: pt(tick, rSign - 5), thickness: 0.8, color: INK });
    const p = pt(angle, rPlanet);
    glyph(page, f, POINT_GLYPHS[point.key], p.x, p.y - 2, 12.5, point.key === "sun" || point.key === "moon" ? GOLD : INK);
    const deg = `${point.degree}°${point.retrograde && point.key !== "node" ? " R" : ""}`;
    page.drawText(deg, { x: p.x - w(f.body, deg, 6) / 2, y: p.y - 11, size: 6, font: f.body, color: SOFT });
  }
}

export function chartPage(ctx: Ctx, title: string, sub: string, chart: Chart, tocLabel: string, eyebrow = "Pour les curieux · La carte du ciel"): Cursor {
  const { f } = ctx;
  let c = newPage(ctx);
  ctx.toc.push({ label: tocLabel, page: c.page, group: "annexe" });
  c = pageTitle(ctx, c, eyebrow, title, sub);
  const R = 168;
  const cy = c.y - R - 24;
  drawWheel(c.page, f, chart, PW / 2, cy, R);
  c.y = cy - R - 40;

  const colW = (CW - 18) / 2;
  const rows = Math.ceil(chart.points.length / 2);
  chart.points.forEach((p, i) => {
    const col = i < rows ? 0 : 1;
    const row = i < rows ? i : i - rows;
    const x = MX + col * (colW + 18);
    const y = c.y - row * 18;
    if (row % 2 === 0) c.page.drawRectangle({ x: x - 4, y: y - 5.5, width: colW + 8, height: 17, color: STONE, opacity: 0.7 });
    glyph(c.page, f, POINT_GLYPHS[p.key], x + 6, y - 0.5, p.key === "asc" || p.key === "mc" ? 11 : 9.5, GOLD);
    txt(c.page, POINT_LABELS[p.key], x + 18, y, f.semi, 8.5);
    txt(c.page, `${formatPosition(p)}${p.retrograde && p.key !== "node" ? " R" : ""}`, x + 84, y, f.body, 8.5);
    if (p.house) right(c.page, `maison ${p.house}`, x + colW, y, f.body, 8, SOFT);
  });
  c.y -= rows * 18 + 10;
  if (!chart.timeKnown) {
    c = note(ctx, c, "Heure de naissance inconnue : la carte est calculée pour midi, sans Ascendant, sans Milieu du Ciel et sans maisons.");
  } else {
    c = note(ctx, c, `Les maisons en clair : ${houseLegend()}.`);
    if (chart.houseSystem === "signes-entiers") c = note(ctx, c, "Latitude élevée : maisons en signes entiers.");
  }
  return c;
}

export function note(ctx: Ctx, c: Cursor, text: string, size = 8.5): Cursor {
  let cur = c;
  for (const l of wrap(text, ctx.f.italic, size, CW)) {
    cur = ensure(ctx, cur, size + 6);
    txt(cur.page, l, MX, cur.y - size, ctx.f.italic, size, SOFT);
    cur.y -= size * 1.55;
  }
  cur.y -= 6;
  return cur;
}

/* ---------- Équilibre, aspects, transits ---------- */

export function balanceBlock(ctx: Ctx, c: Cursor, chart: Chart): Cursor {
  const { f } = ctx;
  const b = chartBalance(chart);
  const colW = (CW - 30) / 2;
  const draw = (x: number, heading: string, rows: { label: string; count: number }[]) => {
    tracked(c.page, heading.toUpperCase(), x, c.y - 8, f.semi, 6.5, SOFT, 1.4);
    rows.forEach((r, i) => {
      const y = c.y - 28 - i * 20;
      txt(c.page, r.label, x, y, f.semi, 9);
      const barX = x + 62;
      const barW = colW - 62 - 18;
      c.page.drawRectangle({ x: barX, y: y + 1, width: barW, height: 5, color: STONE });
      if (r.count) c.page.drawRectangle({ x: barX, y: y + 1, width: (barW * r.count) / b.total, height: 5, color: GOLD });
      right(c.page, String(r.count), x + colW, y, f.semi, 9, INK);
    });
  };
  draw(MX, "Les éléments", b.elements);
  draw(MX + colW + 30, "Les modes", b.modes);
  c.y -= 28 + 4 * 20 + 2;
  const top = (rows: { label: string; count: number }[]) => {
    const max = Math.max(...rows.map((r) => r.count));
    const lead = rows.filter((r) => r.count === max);
    return lead.length === 1 ? lead[0]!.label : null;
  };
  const el = top(b.elements);
  const mo = top(b.modes);
  const parts = [el ? `Élément dominant : ${el.toLowerCase()}.` : "", mo ? `Mode dominant : ${mo.toLowerCase()}.` : ""].filter(Boolean);
  if (parts.length) c = note(ctx, c, `${parts.join(" ")} Répartition des dix planètes, de la Lune à Pluton.`);
  c.y -= 14;
  return c;
}

const ASPECT_GLYPH: Record<AspectType, string> = { conjonction: "☌", sextile: "✶", carré: "□", trigone: "△", opposition: "☍" };
const harmonic = (t: AspectType) => t === "trigone" || t === "sextile";

export function aspectsTable(ctx: Ctx, c: Cursor, title: string, rows: { a: PointKey; b: PointKey; type: AspectType; orb: number; aName?: string; bName?: string }[]): Cursor {
  const { f } = ctx;
  let cur = ensure(ctx, c, 90);
  tracked(cur.page, title.toUpperCase(), MX, cur.y - 8, f.semi, 6.5, SOFT, 1.4);
  cur.y -= 24;
  rows.forEach((r, i) => {
    cur = ensure(ctx, cur, 18);
    const y = cur.y;
    if (i % 2 === 0) cur.page.drawRectangle({ x: MX - 4, y: y - 5.5, width: CW + 8, height: 16, color: STONE, opacity: 0.7 });
    glyph(cur.page, f, POINT_GLYPHS[r.a], MX + 6, y - 0.5, 9.5, GOLD);
    const aName = `${POINT_LABELS[r.a]}${r.aName ? ` de ${r.aName}` : ""}`;
    txt(cur.page, aName, MX + 18, y, f.semi, 8.5);
    const x2 = MX + (r.aName ? 168 : 112);
    glyph(cur.page, f, ASPECT_GLYPH[r.type], x2 + 5, y - 0.5, 9.5, harmonic(r.type) ? GOLD : VELVET);
    txt(cur.page, r.type, x2 + 16, y, f.italic, 8.5, SOFT);
    const x3 = x2 + 80;
    glyph(cur.page, f, POINT_GLYPHS[r.b], x3 + 6, y - 0.5, 9.5, GOLD);
    txt(cur.page, `${POINT_LABELS[r.b]}${r.bName ? ` de ${r.bName}` : ""}`, x3 + 18, y, f.semi, 8.5);
    right(cur.page, `orbe ${r.orb.toFixed(1).replace(".", ",")}°`, MX + CW, y, f.body, 8, SOFT);
    cur.y -= 16;
  });
  cur.y -= 18;
  return cur;
}

function frDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

export function transitsTimeline(ctx: Ctx, c: Cursor, transits: NonNullable<AstroCharts["transits"]>): Cursor {
  const { f } = ctx;
  let cur = ensure(ctx, c, 90);
  ctx.toc.push({ label: "Les grandes périodes", page: cur.page, group: "annexe" });
  tracked(cur.page, "LES GRANDES PÉRIODES DES DOUZE PROCHAINS MOIS", MX, cur.y - 8, f.semi, 6.5, SOFT, 1.4);
  cur.y -= 26;
  let lineTop: number | null = null;
  let lastPage = cur.page;
  const closeLine = (page: PDFPage, bottom: number) => {
    if (lineTop !== null && lineTop - bottom > 4) page.drawLine({ start: { x: MX + 4, y: lineTop }, end: { x: MX + 4, y: bottom }, thickness: 0.5, color: GOLD, opacity: 0.6 });
  };
  for (const t of transits) {
    const before = cur.page;
    cur = ensure(ctx, cur, 34);
    if (cur.page !== before) {
      closeLine(before, BOTTOM + 10);
      lineTop = null;
    }
    lastPage = cur.page;
    const y = cur.y;
    if (lineTop === null) lineTop = y + 2;
    cur.page.drawCircle({ x: MX + 4, y: y + 3, size: 3, color: harmonic(t.type) ? GOLD : VELVET });
    glyph(cur.page, f, POINT_GLYPHS[t.transit], MX + 22, y - 0.5, 10, GOLD);
    txt(cur.page, POINT_LABELS[t.transit], MX + 33, y, f.semi, 9);
    const x2 = MX + 33 + w(f.semi, POINT_LABELS[t.transit], 9) + 8;
    glyph(cur.page, f, ASPECT_GLYPH[t.type], x2 + 5, y - 0.5, 10, harmonic(t.type) ? GOLD : VELVET);
    txt(cur.page, t.type, x2 + 15, y, f.italic, 9, SOFT);
    const x3 = x2 + 15 + w(f.italic, t.type, 9) + 8;
    glyph(cur.page, f, POINT_GLYPHS[t.natal], x3 + 6, y - 0.5, 10, GOLD);
    txt(cur.page, `${POINT_LABELS[t.natal]} natal`, x3 + 17, y, f.semi, 9);
    const when = t.exact.length ? `Exact le ${t.exact.map(frDate).join(", ")}` : `En cours, jusqu'au ${frDate(t.end)}`;
    txt(cur.page, when, MX + 22, y - 13, f.body, 8, SOFT);
    cur.y -= 32;
  }
  closeLine(lastPage, cur.y + 34);
  cur.y -= 8;
  return cur;
}

/* ---------- Tirage et nombres ---------- */

export async function tarotPage(ctx: Ctx, t: NonNullable<AstroCharts["tarot"]>, cardImage?: (slug: string) => Promise<Uint8Array | null>): Promise<Cursor> {
  const { f, doc } = ctx;
  let c = newPage(ctx);
  ctx.toc.push({ label: `Le tirage : ${t.name}`, page: c.page, group: "data" });
  c = pageTitle(ctx, c, "Le tirage", t.name);
  const reason = wrap(t.reason, f.italic, 10, CW - 16);
  c.page.drawLine({ start: { x: MX, y: c.y + 2 }, end: { x: MX, y: c.y - reason.length * 15 + 6 }, thickness: 1.5, color: GOLD });
  reason.forEach((l, i) => txt(c.page, l, MX + 14, c.y - 8 - i * 15, f.italic, 10, SOFT));
  c.y -= reason.length * 15 + 30;

  const perRow = t.cards.length <= 3 ? 3 : 4;
  const cw = t.cards.length <= 3 ? 112 : 94;
  const ch = Math.round(cw * 1.72);
  const gap = (CW - perRow * cw) / (perRow - 1 || 1);
  let top = c.y - 12;
  for (let i = 0; i < t.cards.length; i++) {
    const card = t.cards[i]!;
    const col = i % perRow;
    if (col === 0 && i > 0) top -= ch + 78;
    const rowCount = Math.min(perRow, t.cards.length - (i - col));
    const offset = ((perRow - rowCount) * (cw + gap)) / 2;
    const x = MX + offset + col * (cw + gap);
    const y0 = top - ch;
    c.page.drawRectangle({ x: x + 3, y: y0 - 4, width: cw, height: ch, color: INK, opacity: 0.1 });
    c.page.drawRectangle({ x: x + 1.5, y: y0 - 2, width: cw, height: ch, color: INK, opacity: 0.06 });
    const bytes = cardImage ? await cardImage(card.slug).catch(() => null) : null;
    let drawn = false;
    if (bytes) {
      try {
        const img = await doc.embedJpg(bytes);
        if (card.reversed) c.page.drawImage(img, { x: x + cw, y: top, width: cw, height: ch, rotate: { type: "degrees", angle: 180 } as never });
        else c.page.drawImage(img, { x, y: y0, width: cw, height: ch });
        drawn = true;
      } catch {
        drawn = false;
      }
    }
    if (!drawn) {
      c.page.drawRectangle({ x, y: y0, width: cw, height: ch, color: STONE });
      center(c.page, String(card.number), x + cw / 2, y0 + ch / 2 - 8, f.title, 26, GOLD);
    }
    c.page.drawRectangle({ x, y: y0, width: cw, height: ch, borderColor: GOLD, borderWidth: 0.8 });
    c.page.drawCircle({ x: x + cw / 2, y: top, size: 9, color: GOLD, borderColor: WHITE, borderWidth: 1.2 });
    center(c.page, String(i + 1), x + cw / 2, top - 3, f.semi, 8, WHITE);
    let ly = y0 - 16;
    for (const l of wrap(card.positionLabel, f.italic, 8, cw + gap - 8).slice(0, 2)) {
      center(c.page, l, x + cw / 2, ly, f.italic, 8, SOFT);
      ly -= 10.5;
    }
    for (const l of wrap(`${card.name}${card.reversed ? " (inversée)" : ""}`, f.semi, 9, cw + gap - 8).slice(0, 2)) {
      center(c.page, l, x + cw / 2, ly - 1, f.semi, 9, INK);
      ly -= 11.5;
    }
  }
  c.y = top - ch - 70;
  return c;
}

export function numerologyBlock(ctx: Ctx, n: NonNullable<AstroCharts["numerology"]>, after?: Cursor): Cursor {
  const { f } = ctx;
  const rows = Math.ceil(n.numbers.length / 4);
  const needed = 120 + rows * 132;
  let c = after && after.y - needed > BOTTOM ? { page: after.page, y: after.y } : newPage(ctx);
  ctx.toc.push({ label: "Tes nombres", page: c.page, group: "data" });
  c = pageTitle(ctx, c, "La numérologie", "Tes nombres");
  const tileW = (CW - 3 * 12) / 4;
  const tileH = 118;
  n.numbers.forEach((x, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const inRow = Math.min(4, n.numbers.length - row * 4);
    const offset = ((4 - inRow) * (tileW + 12)) / 2;
    const tx = MX + offset + col * (tileW + 12);
    const ty = c.y - row * (tileH + 14);
    c.page.drawRectangle({ x: tx, y: ty - tileH, width: tileW, height: tileH, color: WHITE, borderColor: LINE, borderWidth: 0.6 });
    const cx = tx + tileW / 2;
    const cy = ty - 34;
    c.page.drawCircle({ x: cx, y: cy, size: 22, borderColor: GOLD, borderWidth: 0.9 });
    c.page.drawCircle({ x: cx, y: cy, size: 18, borderColor: GOLD, borderWidth: 0.3, borderOpacity: 0.7 });
    center(c.page, String(x.value), cx, cy - 7, f.title, 19, INK);
    let ly = ty - 72;
    for (const l of wrap(x.label, f.semi, 8, tileW - 12).slice(0, 2)) {
      center(c.page, l, cx, ly, f.semi, 8, INK);
      ly -= 10;
    }
    for (const l of wrap(x.title, f.italic, 7.5, tileW - 12).slice(0, 2)) {
      center(c.page, l, cx, ly - 1, f.italic, 7.5, SOFT);
      ly -= 9.5;
    }
  });
  c.y -= rows * (tileH + 14) + 6;
  return note(ctx, c, `Calcul pythagoricien sur tes prénoms et ton nom de naissance. Année et mois personnels au ${n.profile.todayLabel}.`);
}

/* ---------- Lecture ---------- */

const BODY_DEFAULT = 10.5;
const LEAD_DEFAULT = 16.8;
const LEAD = LEAD_DEFAULT;

export function chapterHeading(ctx: Ctx, c: Cursor, n: number, title: string, kind: ReturnType<typeof isKeyChapter>): Cursor {
  const { f } = ctx;
  const lines = wrap(title, f.title, 19, CW);
  let cur = ensure(ctx, c, 70 + lines.length * 23 + (ctx.body?.lead ?? LEAD) * 4);
  const num = String(n).padStart(2, "0");
  ctx.toc.push({ label: title, page: cur.page, num, group: "lecture" });
  const eyebrow = kind === "synthese" ? `Chapitre ${num} · L'essentiel` : kind === "pistes" ? `Chapitre ${num} · Pour avancer` : `Chapitre ${num}`;
  tracked(cur.page, eyebrow.toUpperCase(), MX, cur.y - 8, f.semi, 7, GOLD, 1.8);
  let y = cur.y - 34;
  for (const l of lines) {
    txt(cur.page, l, MX, y, f.title, 19);
    y -= 23;
  }
  cur.page.drawLine({ start: { x: MX, y: y + 7 }, end: { x: MX + 38, y: y + 7 }, thickness: 1, color: GOLD });
  glyph(cur.page, f, "✦", MX + 46, y + 4, 6.5);
  cur = { page: cur.page, y: y - 12 };
  return cur;
}

export function bodyParagraph(ctx: Ctx, c: Cursor, text: string, opts: { dropCap?: boolean; bar?: boolean; bullet?: boolean } = {}): Cursor {
  const { f } = ctx;
  const BODY = ctx.body?.size ?? BODY_DEFAULT;
  const LEAD = ctx.body?.lead ?? LEAD_DEFAULT;
  const indent = opts.bullet ? 20 : opts.bar ? 16 : 0;
  const x0 = MX + indent;
  const width = CW - indent;
  const clean = safe(text).trim();
  let letter = "";
  let rest = clean;
  const DC = Math.round((62 * LEAD) / LEAD_DEFAULT);
  let dcW = 0;
  if (opts.dropCap && /^[A-Za-zÀ-ÖØ-öø-ÿ]/.test(clean)) {
    letter = clean[0]!;
    rest = clean.slice(1);
    dcW = w(f.title, letter, DC) + 7;
  }
  const lines = wrapLines(rest, f.body, BODY, (i) => (letter && i < 3 ? width - dcW : width));
  let cur = ensure(ctx, c, LEAD * Math.min(letter ? 3 : 2, lines.length) + 4);
  if (letter) {
    const base = cur.y - BODY - 2 * LEAD;
    cur.page.drawText(letter, { x: x0 - 1, y: base, size: DC, font: f.title, color: GOLD });
  }
  if (opts.bullet) glyph(cur.page, f, "✦", MX + 6, cur.y - BODY + 0.5, 8);
  lines.forEach((words, i) => {
    cur = ensure(ctx, cur, LEAD);
    const y = cur.y - BODY;
    if (opts.bar) cur.page.drawLine({ start: { x: MX + 2, y: y + BODY + 3 }, end: { x: MX + 2, y: y - 6 }, thickness: 1.6, color: GOLD, opacity: 0.85 });
    const lx = letter && i < 3 ? x0 + dcW : x0;
    const lw = letter && i < 3 ? width - dcW : width;
    drawLine(cur.page, words, lx, y, lw, f.body, BODY, INK, i < lines.length - 1);
    cur.y -= LEAD;
  });
  cur.y -= 8;
  return cur;
}

/* ---------- Couverture et sommaire ---------- */

type Highlight = { glyph: string; isNumber?: boolean; label: string; value: string };

function coverHighlights(charts: AstroCharts): Highlight[] {
  if (charts.natal) return chartHighlights(charts.natal).map((h) => ({ glyph: h.signGlyph, label: h.label, value: h.signLabel }));
  const out: Highlight[] = [];
  const life = charts.numerology?.numbers.find((x) => x.key === "lifePath");
  const year = charts.numerology?.numbers.find((x) => x.key === "personalYear");
  if (life) out.push({ glyph: String(life.value), isNumber: true, label: "Chemin de vie", value: life.title });
  if (charts.tarot) out.push({ glyph: String(charts.tarot.cards.length), isNumber: true, label: "Cartes tirées", value: charts.tarot.name });
  if (year) out.push({ glyph: String(year.value), isNumber: true, label: "Année personnelle", value: year.title });
  return out;
}

function drawCover(ctx: Ctx, input: ConsultationInput, charts: AstroCharts, report: AstroReport, readyAt: string | null, photo: PDFImage | null, ops: PdfOps, fades: { stone: PDFImage; veil: PDFImage } | null) {
  const { f, doc } = ctx;
  const page = doc.insertPage(0, [PW, PH]);
  page.drawRectangle({ x: 0, y: 0, width: PW, height: PH, color: STONE });
  const photoH = 470;
  const photoY = PH - photoH;
  if (photo) {
    const scale = Math.max(PW / photo.width, photoH / photo.height);
    const iw = photo.width * scale;
    const ih = photo.height * scale;
    page.pushOperators(ops.pushGraphicsState(), ops.rectangle(0, photoY, PW, photoH), ops.clip(), ops.endPath());
    page.drawImage(photo, { x: (PW - iw) / 2, y: photoY + (photoH - ih) / 2, width: iw, height: ih });
    page.pushOperators(ops.popGraphicsState());
    // Voile sombre en haut pour la lisibilité, puis fondu lisse vers la pierre.
    if (fades) {
      page.drawImage(fades.veil, { x: -2, y: PH - 150, width: PW + 4, height: 150 });
      page.drawImage(fades.stone, { x: -2, y: photoY + 6, width: PW + 4, height: 200 });
    }
    page.drawRectangle({ x: -2, y: photoY - 3, width: PW + 4, height: 12, color: STONE });
  }
  page.drawRectangle({ x: 0, y: PH - 7, width: PW, height: 7, color: VELVET });
  tracked(page, CABINET_NAME.toUpperCase(), PW / 2, PH - 46, f.semi, 8, photo ? WHITE : GOLD, 2.4, "center");

  const titleLines = wrap(report.titre, f.title, 26, CW - 70);
  const births = [formatBirthLine(input.person), ...(input.partner ? [formatBirthLine(input.partner)] : [])];
  const highlights = coverHighlights(charts);
  const cardH = 118 + titleLines.length * 31 + births.length * 13 + (highlights.length ? 92 : 0);
  const cardTop = Math.max(photoY + 50, 100 + cardH);
  const cardX = MX - 10;
  const cardW = CW + 20;
  page.drawRectangle({ x: cardX + 3, y: cardTop - cardH - 5, width: cardW, height: cardH, color: INK, opacity: 0.05 });
  page.drawRectangle({ x: cardX, y: cardTop - cardH, width: cardW, height: cardH, color: WHITE, borderColor: LINE, borderWidth: 0.6 });
  page.drawRectangle({ x: PW / 2 - 28, y: cardTop - 2, width: 56, height: 2, color: GOLD });

  const cx = PW / 2;
  let y = cardTop - 30;
  glyph(page, f, "✦", cx, y, 11);
  y -= 22;
  tracked(page, "COMPTE-RENDU PERSONNEL", cx, y, f.semi, 7, GOLD, 2, "center");
  y -= 38;
  for (const l of titleLines) {
    center(page, l, cx, y, f.title, 26);
    y -= 31;
  }
  center(page, report.sousTitre, cx, y + 6, f.italic, 14, GOLD);
  y -= 18;
  ornament(page, f, cx, y, 40);
  y -= 22;
  for (const b of births) {
    center(page, b, cx, y, f.body, 8.5, SOFT);
    y -= 13;
  }
  if (highlights.length) {
    y -= 20;
    const colW = (cardW - 40) / highlights.length;
    highlights.forEach((h, i) => {
      const hx = cardX + 20 + colW * i + colW / 2;
      page.drawCircle({ x: hx, y: y - 4, size: 17, color: PAPER, borderColor: GOLD, borderWidth: 0.8 });
      if (h.isNumber) center(page, h.glyph, hx, y - 10, f.title, 15, INK);
      else glyph(page, f, h.glyph, hx, y - 9.5, 15, GOLD);
      tracked(page, h.label.toUpperCase(), hx, y - 36, f.semi, 6, SOFT, 1.2, "center");
      const v = wrap(h.value, f.semi, 9.5, colW - 10)[0] ?? "";
      center(page, v, hx, y - 50, f.semi, 9.5, INK);
    });
  }

  const date = readyAt ? new Date(readyAt) : new Date();
  center(page, `Établi le ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}`, cx, 70, f.body, 8.5, SOFT);
  tracked(page, "ACADEMIEDUSPIRITUEL.COM", cx, 54, f.semi, 7, GOLD, 1.6, "center");
}

function drawToc(ctx: Ctx, firstName: string) {
  const { f, doc } = ctx;
  const page = doc.insertPage(1, [PW, PH]);
  page.drawRectangle({ x: 0, y: 0, width: PW, height: PH, color: PAPER });
  page.drawRectangle({ x: 22, y: 22, width: PW - 44, height: PH - 44, borderColor: GOLD, borderWidth: 0.6, borderOpacity: 0.45 });
  page.drawRectangle({ x: 26, y: 26, width: PW - 52, height: PH - 52, borderColor: GOLD, borderWidth: 0.3, borderOpacity: 0.3 });
  tracked(page, CABINET_NAME.toUpperCase(), MX, PH - 56, f.semi, 6.5, GOLD, 1.5);
  right(page, ctx.running, PW - MX, PH - 56, f.italic, 7.5, SOFT);
  page.drawLine({ start: { x: MX, y: PH - 64 }, end: { x: PW - MX, y: PH - 64 }, thickness: 0.4, color: LINE });
  let c: Cursor = pageTitle(ctx, { page, y: TOP }, "Sommaire", "Au fil de ta lecture", `Préparé pour ${firstName}`);
  const pages = doc.getPages();
  const num = (p: PDFPage) => String(pages.indexOf(p) + 1);
  const entry = (e: TocEntry) => {
    const y = c.y;
    const n = num(e.page);
    if (e.num) txt(page, e.num, MX, y, f.title, 10.5, GOLD);
    const lx = MX + (e.num ? 28 : 0);
    const maxW = CW - 60 - (e.num ? 28 : 0);
    const label = wrap(e.label, f.semi, 10, maxW)[0] ?? "";
    txt(page, label, lx, y, f.semi, 10);
    const startDots = lx + w(f.semi, label, 10) + 8;
    const endDots = PW - MX - w(f.semi, n, 10) - 8;
    for (let x = startDots; x < endDots; x += 4.5) page.drawCircle({ x, y: y + 2.5, size: 0.55, color: SOFT, opacity: 0.6 });
    right(page, n, PW - MX, y, f.semi, 10, INK);
    c.y -= 21;
  };
  const group = (key: TocEntry["group"], title: string) => {
    const list = ctx.toc.filter((e) => e.group === key);
    if (!list.length) return;
    tracked(page, title.toUpperCase(), MX, c.y, f.semi, 6.5, SOFT, 1.4);
    c.y -= 22;
    list.forEach(entry);
    c.y -= 14;
  };
  group("data", "Ton tirage");
  group("lecture", "Ta lecture");
  group("annexe", "Pour les curieux : les calculs de ton ciel");
  group("fin", "Pour aller plus loin");
  c.y -= 6;
  ornament(page, f, PW / 2, c.y);
  c.y -= 26;
  center(page, "Prends ton temps : lis un chapitre, laisse-le résonner, puis passe au suivant.", PW / 2, c.y, f.italic, 9.5, SOFT);
}

/* ---------- Assemblage ---------- */

type PdfOps = {
  pushGraphicsState: () => never;
  popGraphicsState: () => never;
  rectangle: (x: number, y: number, w: number, h: number) => never;
  clip: () => never;
  endPath: () => never;
};

export async function buildConsultationPdf(
  input: ConsultationInput,
  charts: AstroCharts,
  report: AstroReport,
  readyAt: string | null,
  buyer: "membre" | "visiteur" = "visiteur",
  options: { cardImage?: (slug: string) => Promise<Uint8Array | null>; coverImage?: Uint8Array | null } = {},
): Promise<Uint8Array> {
  const lib = await import("pdf-lib/dist/pdf-lib.esm.js");
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const doc = await lib.PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(safe(`${report.titre}, ${report.sousTitre}`));
  doc.setAuthor("Frédéric Barbey");
  doc.setCreator(CABINET_NAME);
  const files = roulotteFontFiles();
  const f: Fonts = {
    title: await doc.embedFont(files.title, { subset: false }),
    body: await doc.embedFont(files.body, { subset: false }),
    semi: await doc.embedFont(files.semi, { subset: false }),
    italic: await doc.embedFont(files.italic, { subset: false }),
    sym: await doc.embedFont(files.sym, { subset: false }),
  };
  const names = input.partner ? `${input.person.firstName} et ${input.partner.firstName}` : input.person.firstName;
  const ctx: Ctx = { doc, f, running: safe(`${CONSULTATIONS[input.type].title}, ${names}`), toc: [] };
  const ops = lib as unknown as PdfOps;
  let photo: PDFImage | null = null;
  if (options.coverImage) {
    try {
      photo = await doc.embedJpg(options.coverImage);
    } catch {
      photo = null;
    }
  }
  const fadeFiles = roulotteCoverFades();
  const fades = photo ? { stone: await doc.embedPng(fadeFiles.stone), veil: await doc.embedPng(fadeFiles.veil) } : null;

  let c: Cursor | undefined;
  // Le grand jeu nouvelle formule : six parties, texte plus gros, schémas dans chaque partie.
  const big = input.type === "grandjeu" && !!charts.humanDesign && report.sections.some((s) => s.partie);
  if (big) {
    const { drawGrandJeu } = await import("./pdf-grandjeu.server");
    c = await drawGrandJeu(ctx, input, charts, report, options.cardImage);
  } else {
  if (charts.tarot) c = await tarotPage(ctx, charts.tarot, options.cardImage);
  if (charts.numerology) c = numerologyBlock(ctx, charts.numerology, charts.tarot ? c : undefined);

  // Lecture, en chapitres.
  c = newPage(ctx);
  let firstPara = true;
  report.sections.forEach((s, i) => {
    const kind = isKeyChapter(s.titre);
    if (i > 0 && c!.y < TOP - 10) {
      c = ensure(ctx, c!, 40);
      if (c.y < TOP - 10) {
        ornament(c.page, f, PW / 2, c.y - 14);
        c.y -= 40;
      }
    }
    c = chapterHeading(ctx, c!, i + 1, s.titre, kind);
    s.paragraphes.forEach((p, j) => {
      c = bodyParagraph(ctx, c!, p, { dropCap: firstPara || (j === 0 && !kind), bar: kind === "synthese", bullet: kind === "pistes" });
      firstPara = false;
    });
    c.y -= 8;
  });

  // Pour les curieux : les calculs du ciel, après la lecture.
  if (charts.natal) c = chartPage(ctx, `Carte du ciel de ${input.person.firstName}`, formatBirthLine(input.person), charts.natal, `Ta carte du ciel`);
  if (charts.partner && input.partner) c = chartPage(ctx, `Carte du ciel de ${input.partner.firstName}`, formatBirthLine(input.partner), charts.partner, `La carte du ciel de ${input.partner.firstName}`);
  if (charts.solarReturn) c = chartPage(ctx, "Révolution solaire", `${frDate(charts.solarReturn.utc)}, ${charts.solarReturn.input.place.name}`, charts.solarReturn, "Ta révolution solaire");
  if (charts.natal) {
    c = newPage(ctx);
    ctx.toc.push({ label: "Ton ciel en un coup d'œil", page: c.page, group: "annexe" });
    c = pageTitle(ctx, c, "En un coup d'œil", "L'équilibre de ton ciel");
    c = balanceBlock(ctx, c, charts.solarReturn ?? charts.natal);
    if (charts.synastry && input.partner) {
      c = aspectsTable(ctx, c, "Aspects croisés", charts.synastry.slice(0, 24).map((a) => ({ ...a, aName: input.person.firstName, bName: input.partner!.firstName })));
    } else {
      const main = charts.solarReturn ?? charts.natal;
      c = aspectsTable(ctx, c, charts.solarReturn ? "Aspects de la révolution solaire" : "Aspects majeurs", main.aspects.slice(0, 24));
    }
    if (charts.transits?.length) c = transitsTimeline(ctx, c, charts.transits);
  }
  }

  // Mentions.
  c = ensure(ctx, c!, 110);
  ornament(c.page, f, PW / 2, c.y - 10);
  c.y -= 34;
  c = note(
    ctx,
    c,
    `${CONSULTATIONS[input.type].title}. ${charts.natal ? "Positions calculées par un moteur astronomique, zodiaque tropical, maisons Placidus. " : ""}${big ? "Human Design calculé avec le même moteur, à partir de la date, de l'heure et du lieu de naissance. " : ""}${charts.tarot ? "Cartes du Tarot de Marseille tirées au hasard après la commande. " : ""}${charts.numerology ? "Nombres calculés selon la numérologie pythagoricienne. " : ""}Interprétation rédigée à partir de ces éléments. Ce compte-rendu propose des repères de réflexion personnelle. Il ne remplace aucun avis professionnel et ne prédit aucun événement certain. Tu gardes toujours ton libre arbitre.`,
  );
  c = note(ctx, c, "La Roulotte · fredericbarbey.com");

  drawCover(ctx, input, charts, report, readyAt, photo, ops, fades);
  if (big) (await import("./pdf-grandjeu.server")).drawGrandJeuToc(ctx, names);
  else drawToc(ctx, names);

  // Numéros de page, sauf sur la couverture.
  doc.getPages().forEach((page, i) => {
    if (i === 0) return;
    const n = String(i + 1);
    const nw = w(f.title, n, 8);
    page.drawText(n, { x: PW / 2 - nw / 2, y: 40, size: 8, font: f.title, color: INK });
    glyph(page, f, "✦", PW / 2 - nw / 2 - 12, 40.5, 5.5);
    glyph(page, f, "✦", PW / 2 + nw / 2 + 12, 40.5, 5.5);
  });
  return doc.save();
}
