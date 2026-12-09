/**
 * PDF du grand jeu : sept parties (plan d'action compris), texte plus gros, un schéma par approche
 * (carte du ciel, schéma du corps, nombres, tirage, calendrier) et un sommaire
 * sur plusieurs pages. Réutilise les briques du PDF de la Roulotte.
 */
import type { PDFPage } from "pdf-lib";
import { POINT_LABELS, type AstroCharts, type CalendarMonth } from "./chart";
import { CABINET_NAME, GRAND_JEU_PARTS, formatBirthLine, type AstroReport, type ConsultationInput, type GrandJeuPart } from "./consultations";
import { isKeyChapter } from "./balance";
import { BODYGRAPH_SIZE, CENTER_SHAPES, CENTER_SHORT, centerPolygon, channelDrawings, gateSides } from "./bodygraph";
import { CENTERS, GATE_NAMES, HD_AUTHORITIES, HD_BODIES, HD_BODY_LABELS, type HumanDesign } from "./humandesign";
import {
  BOTTOM, CW, GOLD, INK, LINE, MX, PAPER, PH, PW, SOFT, STONE, TOP, VELVET, WHITE,
  aspectsTable, balanceBlock, bodyParagraph, center, chapterHeading, chartPage, ensure, glyph, newPage, note, numerologyBlock, ornament,
  pageTitle, right, tarotPage, tracked, transitsTimeline, txt, w, wrap,
  type Ctx, type Cursor, type Fonts,
} from "./pdf.server";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
export const GRAND_JEU_BODY = { size: 12.5, lead: 19.5 };

/* ---------- Schéma du corps ---------- */

export function drawBodygraph(page: PDFPage, f: Fonts, hd: HumanDesign, x0: number, yTop: number, scale: number) {
  const X = (x: number) => x0 + x * scale;
  const Y = (y: number) => yTop - y * scale;
  const sides = gateSides(hd);
  const drawings = channelDrawings();
  // Canaux : gris clair, puis demi-canaux actifs (noir : conscient, rouge : inconscient).
  for (const d of drawings) {
    for (const h of d.halves) {
      page.drawLine({ start: { x: X(h.from.x), y: Y(h.from.y) }, end: { x: X(h.to.x), y: Y(h.to.y) }, thickness: 4.2 * scale, color: LINE });
    }
  }
  for (const d of drawings) {
    for (const h of d.halves) {
      const s = sides.get(h.gate);
      if (!s) continue;
      const line = (thickness: number, color: typeof INK) =>
        page.drawLine({ start: { x: X(h.from.x), y: Y(h.from.y) }, end: { x: X(h.to.x), y: Y(h.to.y) }, thickness: thickness * scale, color });
      if (s.includes("design")) line(4.6, VELVET);
      if (s.includes("personnalite")) line(s.length === 2 ? 1.9 : 4.6, INK);
    }
  }
  for (const c of hd.centers) {
    const pts = centerPolygon(c.key);
    const path = `M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} Z`;
    page.drawSvgPath(path, { x: x0, y: yTop, scale, color: c.defined ? GOLD : WHITE, borderColor: INK, borderWidth: 0.9 });
  }
  for (const d of drawings) {
    for (const l of d.labels) {
      const active = sides.has(l.gate);
      const r = 6.4 * scale;
      page.drawCircle({ x: X(l.at.x), y: Y(l.at.y), size: r, color: active ? INK : WHITE, borderColor: active ? INK : LINE, borderWidth: 0.5 });
      const label = String(l.gate);
      const size = 7 * scale;
      page.drawText(label, { x: X(l.at.x) - w(f.semi, label, size) / 2, y: Y(l.at.y) - size * 0.36, size, font: f.semi, color: active ? WHITE : SOFT });
    }
  }
  for (const c of hd.centers) {
    const s = CENTER_SHAPES[c.key];
    const label = CENTER_SHORT[c.key];
    const size = c.key === "coeur" ? 5.4 : 7;
    center(page, label, X(s.x), Y(s.y) - size * 0.36 - (s.shape === "haut" ? 3 : s.shape === "bas" ? -3 : 0), f.semi, size, INK);
  }
}

function humanDesignPages(ctx: Ctx, hd: HumanDesign, firstName: string): Cursor {
  const { f } = ctx;
  let c = newPage(ctx);
  ctx.toc.push({ label: "Le schéma de ton corps", page: c.page, group: "data" });
  c = pageTitle(ctx, c, "Human Design", `Le schéma du corps de ${firstName}`, hd.timeKnown ? "Calculé à la minute de ta naissance" : "Heure de naissance inconnue : calcul fait pour midi");
  const scale = 0.76;
  const top = c.y + 4;
  drawBodygraph(c.page, f, hd, MX - 6, top, scale);
  // Résumé, colonne de droite.
  const x = MX + BODYGRAPH_SIZE.width * scale + 6;
  const colW = MX + CW - x;
  let y = top - 6;
  const row = (label: string, value: string) => {
    tracked(c.page, label.toUpperCase(), x, y, f.semi, 6.5, GOLD, 1.3);
    y -= 15;
    for (const l of wrap(value, f.semi, 10.5, colW)) {
      txt(c.page, l, x, y, f.semi, 10.5);
      y -= 13.5;
    }
    y -= 9;
  };
  row("Type", hd.typeLabel);
  row("Stratégie", hd.strategy);
  row("Autorité intérieure", hd.authorityLabel);
  row("Profil", hd.profileLabel);
  row("Croix d'incarnation", hd.cross.label);
  row("Définition", hd.definition);
  row("Centres définis", hd.centers.filter((k) => k.defined).map((k) => k.label).join(", ") || "Aucun");
  row("Centres ouverts", hd.centers.filter((k) => !k.defined).map((k) => k.label).join(", ") || "Aucun");
  c.y = Math.min(y, top - BODYGRAPH_SIZE.height * scale) - 14;
  c = note(ctx, c, "Centres dorés : définis. Centres blancs : ouverts. Trait noir : ce dont tu es conscient (personnalité, positions à ta naissance). Trait rouge : ce qui agit sans que tu y penses (design, positions environ trois mois avant). Pastilles noires : tes portes actives.", 9);
  if (!hd.timeKnown) {
    c = note(ctx, c, `Sans heure de naissance, ces éléments peuvent changer selon l'heure réelle : ${hd.uncertain.length ? hd.uncertain.join(", ") : "aucun élément principal"}. La lecture reste prudente sur eux.`, 9);
  }

  // Tableau des portes.
  c = newPage(ctx);
  ctx.toc.push({ label: "Tes portes et tes canaux", page: c.page, group: "data" });
  c = pageTitle(ctx, c, "Human Design", "Tes portes et tes canaux");
  const half = (CW - 18) / 2;
  (["personnalite", "design"] as const).forEach((side, col) => {
    const cx = MX + col * (half + 18);
    tracked(c.page, side === "personnalite" ? "CONSCIENT · À TA NAISSANCE" : "INCONSCIENT · TON DESIGN", cx, c.y - 8, f.semi, 6.5, side === "personnalite" ? INK : VELVET, 1.3);
    HD_BODIES.forEach((body, i) => {
      const a = hd.activations.find((k) => k.side === side && k.body === body)!;
      const yy = c.y - 30 - i * 21;
      if (i % 2 === 0) c.page.drawRectangle({ x: cx - 4, y: yy - 6, width: half + 8, height: 20, color: STONE, opacity: 0.7 });
      txt(c.page, HD_BODY_LABELS[body], cx, yy, f.semi, 9.5);
      txt(c.page, `${a.gate}.${a.line}`, cx + 66, yy, f.title, 10, side === "personnalite" ? INK : VELVET);
      txt(c.page, wrap(GATE_NAMES[a.gate] ?? "", f.body, 8.5, half - 100)[0] ?? "", cx + 100, yy, f.body, 8.5, SOFT);
    });
  });
  c.y -= 30 + HD_BODIES.length * 21 + 14;
  c = note(ctx, c, "Lecture : « 51.5 » veut dire porte 51, ligne 5.", 9);
  tracked(c.page, "TES CANAUX DÉFINIS", MX, c.y - 8, f.semi, 6.5, SOFT, 1.4);
  c.y -= 28;
  if (!hd.channels.length) c = note(ctx, c, "Aucun canal défini : tes portes travaillent chacune pour elle, et tu captes beaucoup de ton entourage.", 9.5);
  for (const ch of hd.channels) {
    c = ensure(ctx, c, 22);
    txt(c.page, `${ch.a}-${ch.b}`, MX, c.y, f.title, 11, GOLD);
    txt(c.page, `Le canal de ${ch.name}`.replace("de le ", "du "), MX + 50, c.y, f.semi, 10);
    right(c.page, `${CENTERS[ch.centers[0]].label} et ${CENTERS[ch.centers[1]].label}`, MX + CW, c.y, f.body, 9, SOFT);
    c.y -= 21;
  }
  return c;
}

/* ---------- Calendrier ---------- */

function calendarPage(ctx: Ctx, calendar: CalendarMonth[]): Cursor {
  const { f } = ctx;
  let c = newPage(ctx);
  ctx.toc.push({ label: "Ton calendrier en un coup d'œil", page: c.page, group: "data" });
  c = pageTitle(ctx, c, "Les douze mois", "Ton calendrier en un coup d'œil", "Des repères pour t'organiser, jamais des annonces");
  const gap = 10;
  const tw = (CW - 2 * gap) / 3;
  const th = 124;
  calendar.slice(0, 12).forEach((m, i) => {
    const x = MX + (i % 3) * (tw + gap);
    const y = c.y - Math.floor(i / 3) * (th + gap);
    c.page.drawRectangle({ x, y: y - th, width: tw, height: th, color: WHITE, borderColor: LINE, borderWidth: 0.6 });
    c.page.drawRectangle({ x, y: y - 3, width: tw, height: 3, color: GOLD });
    txt(c.page, m.label.charAt(0).toUpperCase() + m.label.slice(1), x + 10, y - 22, f.title, 11.5);
    c.page.drawCircle({ x: x + tw - 20, y: y - 20, size: 11, color: PAPER, borderColor: GOLD, borderWidth: 0.8 });
    center(c.page, String(m.personalMonth), x + tw - 20, y - 24.5, f.title, 12, INK);
    txt(c.page, "Mois personnel", x + 10, y - 36, f.italic, 8, SOFT);
    let ly = y - 56;
    if (!m.periods.length) txt(c.page, "Mois calme côté ciel", x + 10, ly, f.italic, 8.5, SOFT);
    for (const p of m.periods.slice(0, 3)) {
      const soft = p.type === "trigone" || p.type === "sextile";
      c.page.drawCircle({ x: x + 13, y: ly + 3, size: 2.6, color: soft ? GOLD : VELVET });
      txt(c.page, `${POINT_LABELS[p.transit]} et ${POINT_LABELS[p.natal]}`, x + 21, ly, f.semi, 8.5);
      if (p.peak) txt(c.page, `au plus fort le ${Number(p.peak.slice(8, 10))}`, x + 21, ly - 10, f.body, 7.5, SOFT);
      ly -= p.peak ? 23 : 15;
    }
  });
  c.y -= 4 * (th + gap) + 6;
  return note(ctx, c, "Point doré : période fluide. Point rouge : période plus exigeante, qui demande de la patience. Le nombre dans le cercle est ton mois personnel en numérologie.", 9);
}

/* ---------- Ouverture de partie ---------- */

function partOpener(ctx: Ctx, index: number, part: (typeof GRAND_JEU_PARTS)[number], chapters: { num: string; titre: string }[]) {
  const { f } = ctx;
  const c = newPage(ctx);
  ctx.toc.push({ label: `${ROMAN[index]}. ${part.title}`, page: c.page, group: "lecture", part: true });
  const cx = PW / 2;
  let y = PH - 230;
  c.page.drawCircle({ x: cx, y, size: 34, color: WHITE, borderColor: GOLD, borderWidth: 0.9 });
  c.page.drawCircle({ x: cx, y, size: 28, borderColor: GOLD, borderWidth: 0.4 });
  center(c.page, ROMAN[index]!, cx, y - 9, f.title, 26, GOLD);
  y -= 74;
  tracked(c.page, `PARTIE ${ROMAN[index]}`, cx, y, f.semi, 8, GOLD, 2.4, "center");
  y -= 44;
  for (const l of wrap(part.title, f.title, 34, CW - 40)) {
    center(c.page, l, cx, y, f.title, 34);
    y -= 40;
  }
  y -= 2;
  ornament(c.page, f, cx, y, 50);
  y -= 34;
  for (const l of wrap(part.intro, f.italic, 13, CW - 90)) {
    center(c.page, l, cx, y, f.italic, 13, SOFT);
    y -= 20;
  }
  y -= 34;
  for (const ch of chapters) {
    const label = wrap(ch.titre, f.semi, 11, CW - 150)[0] ?? "";
    const total = w(f.title, ch.num, 11) + 12 + w(f.semi, label, 11);
    txt(c.page, ch.num, cx - total / 2, y, f.title, 11, GOLD);
    txt(c.page, label, cx - total / 2 + w(f.title, ch.num, 11) + 12, y, f.semi, 11);
    y -= 21;
  }
}

/* ---------- Corps du compte-rendu ---------- */

export async function drawGrandJeu(
  ctx: Ctx,
  input: ConsultationInput,
  charts: AstroCharts,
  report: AstroReport,
  cardImage?: (slug: string) => Promise<Uint8Array | null>,
): Promise<Cursor> {
  ctx.body = GRAND_JEU_BODY;
  const { f } = ctx;
  const numbered = report.sections.map((s, i) => ({ s, n: i + 1 }));
  let c: Cursor | null = null;
  for (let pi = 0; pi < GRAND_JEU_PARTS.length; pi++) {
    const part = GRAND_JEU_PARTS[pi]!;
    const list = numbered.filter((x) => (x.s.partie ?? "synthese") === (part.key as GrandJeuPart));
    if (!list.length) continue;
    partOpener(ctx, pi, part, list.map((x) => ({ num: String(x.n).padStart(2, "0"), titre: x.s.titre })));
    // Le schéma de la partie, avant sa lecture.
    if (part.key === "astrologie" && charts.natal) chartPage(ctx, `Carte du ciel de ${input.person.firstName}`, formatBirthLine(input.person), charts.natal, "Ta carte du ciel", "L'astrologie · La carte du ciel");
    if (part.key === "humandesign" && charts.humanDesign) humanDesignPages(ctx, charts.humanDesign, input.person.firstName);
    if (part.key === "numerologie" && charts.numerology) numerologyBlock(ctx, charts.numerology);
    if (part.key === "tarot" && charts.tarot) await tarotPage(ctx, charts.tarot, cardImage);

    c = newPage(ctx);
    let first = true;
    for (const { s, n } of list) {
      const kind = isKeyChapter(s.titre);
      const calendar = part.key === "synthese" && /^Ton calendrier/.test(s.titre);
      if (calendar && charts.calendar?.length && !ctx.toc.some((t) => t.label === "Ton calendrier en un coup d'œil")) {
        calendarPage(ctx, charts.calendar);
        c = newPage(ctx);
        first = true;
      }
      if (!first && c!.y < TOP - 10) {
        c = ensure(ctx, c!, 150);
        if (c.y < TOP - 10) {
          ornament(c.page, f, PW / 2, c.y - 14);
          c.y -= 44;
        }
      }
      c = chapterHeading(ctx, c!, n, s.titre, kind);
      s.paragraphes.forEach((p, j) => {
        c = bodyParagraph(ctx, c!, p, { dropCap: j === 0 && !kind && !calendar, bar: kind === "synthese", bullet: kind === "pistes" || calendar });
      });
      c!.y -= 10;
      first = false;
    }
    // Les calculs du ciel, à la fin de la partie astrologie.
    if (part.key === "astrologie" && charts.natal) {
      c = newPage(ctx);
      ctx.toc.push({ label: "Les calculs de ton ciel", page: c.page, group: "annexe" });
      c = pageTitle(ctx, c, "Pour les curieux", "Les calculs de ton ciel");
      c = balanceBlock(ctx, c, charts.natal);
      c = aspectsTable(ctx, c, "Aspects majeurs", charts.natal.aspects.slice(0, 24));
      if (charts.transits?.length) c = transitsTimeline(ctx, c, charts.transits);
    }
  }
  return c ?? newPage(ctx);
}

/* ---------- Sommaire sur plusieurs pages ---------- */

export function drawGrandJeuToc(ctx: Ctx, firstName: string) {
  const { f, doc } = ctx;
  const ROW = 17.5;
  const height = (e: (typeof ctx.toc)[number]) => (e.part ? ROW + 16 : ROW);
  // Combien de pages faut-il ? Les numéros dépendent du nombre de pages insérées.
  const firstTop = TOP - 96;
  let pagesNeeded = 1;
  let y = firstTop;
  for (const e of ctx.toc) {
    if (y - height(e) < BOTTOM + 6) {
      pagesNeeded += 1;
      y = TOP - 10;
    }
    y -= height(e);
  }
  const tocPages: PDFPage[] = [];
  for (let i = 0; i < pagesNeeded; i++) {
    const page = doc.insertPage(1 + i, [PW, PH]);
    page.drawRectangle({ x: 0, y: 0, width: PW, height: PH, color: PAPER });
    page.drawRectangle({ x: 22, y: 22, width: PW - 44, height: PH - 44, borderColor: GOLD, borderWidth: 0.6, borderOpacity: 0.45 });
    page.drawRectangle({ x: 26, y: 26, width: PW - 52, height: PH - 52, borderColor: GOLD, borderWidth: 0.3, borderOpacity: 0.3 });
    tracked(page, CABINET_NAME.toUpperCase(), MX, PH - 56, f.semi, 6.5, GOLD, 1.5);
    right(page, ctx.running, PW - MX, PH - 56, f.italic, 7.5, SOFT);
    page.drawLine({ start: { x: MX, y: PH - 64 }, end: { x: PW - MX, y: PH - 64 }, thickness: 0.4, color: LINE });
    tocPages.push(page);
  }
  const pages = doc.getPages();
  let pageIndex = 0;
  let page = tocPages[0]!;
  y = pageTitle(ctx, { page, y: TOP }, "Sommaire", "Au fil de ta lecture", `Préparé pour ${firstName}`).y;
  for (const e of ctx.toc) {
    if (y - height(e) < BOTTOM + 6) {
      pageIndex += 1;
      page = tocPages[pageIndex] ?? page;
      y = TOP - 10;
    }
    const n = String(pages.indexOf(e.page) + 1);
    if (e.part) {
      y -= 14;
      txt(page, e.label, MX, y, f.title, 12.5, INK);
      right(page, n, PW - MX, y, f.title, 11, GOLD);
      page.drawLine({ start: { x: MX, y: y - 5 }, end: { x: PW - MX, y: y - 5 }, thickness: 0.4, color: GOLD, opacity: 0.7 });
      y -= ROW + 2;
      continue;
    }
    const lx = MX + 14 + (e.num ? 24 : 0);
    if (e.num) txt(page, e.num, MX + 14, y, f.title, 9.5, GOLD);
    else glyph(page, f, "✦", MX + 19, y + 1, 6);
    const font = e.num ? f.semi : f.italic;
    const label = wrap(e.label, font, 9.5, CW - 70 - (e.num ? 24 : 0))[0] ?? "";
    txt(page, label, e.num ? lx : MX + 30, y, font, 9.5, e.num ? INK : SOFT);
    const startDots = (e.num ? lx : MX + 30) + w(font, label, 9.5) + 8;
    const endDots = PW - MX - w(f.semi, n, 9.5) - 8;
    for (let x = startDots; x < endDots; x += 4.5) page.drawCircle({ x, y: y + 2.5, size: 0.5, color: SOFT, opacity: 0.6 });
    right(page, n, PW - MX, y, f.semi, 9.5, INK);
    y -= ROW;
  }
}
