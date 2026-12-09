import { useEffect, useState } from "react";
import { Copy, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AstroWheel } from "./AstroWheel";
import { Bodygraph } from "./Bodygraph";
import { CONSULTATION_IMAGES } from "./roulotte-images";
import { POINT_GLYPHS, POINT_LABELS, formatPosition, type AspectType, type AstroCharts, type Chart } from "@/lib/astro/chart";
import { HOUSE_DOMAINS, chartBalance, chartHighlights, isKeyChapter } from "@/lib/astro/balance";
import { tarotImage } from "@/lib/almanach-images";
import { CABINET_NAME, GRAND_JEU_PARTS, formatBirthLine, type AstroReport, type ConsultationInput } from "@/lib/astro/consultations";

const VS = "\uFE0E"; // symboles en texte, jamais en emoji

function frDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

const ASPECT_GLYPH: Record<AspectType, string> = { conjonction: "☌", sextile: "⚹", carré: "□", trigone: "△", opposition: "☍" };
const harmonic = (t: AspectType) => t === "trigone" || t === "sextile";

function Glyph({ g, className = "" }: { g: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`roulotte-glyph ${className}`}>
      {g === "AC" || g === "MC" ? <span className="text-[0.62em] font-bold tracking-wide">{g}</span> : g + VS}
    </span>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">{eyebrow}</p>
      <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl leading-tight sm:text-4xl">{title}</h2>
      {sub && <p className="mt-1 text-[0.98rem] italic text-muted-foreground">{sub}</p>}
      <div className="roulotte-rule mt-4" aria-hidden="true">
        ✦
      </div>
    </div>
  );
}

function ChartBlock({ id, title, sub, chart }: { id: string; title: string; sub: string; chart: Chart }) {
  return (
    <section id={id} className="roulotte-frame scroll-mt-28 rounded-[1.75rem] bg-card p-6 text-card-foreground sm:p-8 max-sm:px-4 print:break-inside-avoid print:shadow-none">
      <SectionHead eyebrow="La carte du ciel" title={title} sub={sub} />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
        <div className="flex justify-center">
          <AstroWheel chart={chart} title={title} />
        </div>
        <table className="w-full text-[0.9rem] sm:text-[0.96rem] lg:text-[0.9rem]">
          <tbody>
            {chart.points.map((p) => (
              <tr key={p.key} className="border-b border-border/60 last:border-0">
                <td className="w-8 py-1.5">
                  <span className="grid h-6 w-6 place-items-center rounded-full border border-primary/40 bg-background text-[0.85rem] text-primary">
                    <Glyph g={POINT_GLYPHS[p.key]} />
                  </span>
                </td>
                <th scope="row" className="whitespace-nowrap py-1.5 pr-2 text-left font-semibold">{POINT_LABELS[p.key]}</th>
                <td className="whitespace-nowrap py-1.5">
                  {formatPosition(p)}
                  {p.retrograde && p.key !== "node" ? " R" : ""}
                </td>
                <td className="whitespace-nowrap py-1.5 pl-2 text-right text-muted-foreground">
                  {p.house ? (
                    <>
                      <span className="sm:hidden" aria-label={`maison ${p.house}`}>M{p.house}</span>
                      <span className="hidden sm:inline">maison {p.house}</span>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!chart.timeKnown && <p className="mt-4 text-[0.9rem] text-muted-foreground">Heure inconnue : carte calculée pour midi, sans Ascendant ni maisons.</p>}
      {chart.timeKnown && (
        <div className="mt-6 rounded-2xl border border-border bg-background/60 px-5 py-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-muted-foreground">Les maisons en clair</p>
          <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[0.92rem] sm:grid-cols-2 lg:grid-cols-3">
            {HOUSE_DOMAINS.map((d, i) => (
              <li key={i} className="flex min-w-0 gap-2">
                <span className="w-6 shrink-0 font-semibold tabular-nums text-primary">{i + 1}</span>
                <span className="min-w-0">{d.short.charAt(0).toUpperCase() + d.short.slice(1)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Bars({ title, rows, total }: { title: string; rows: { key: string; label: string; count: number }[]; total: number }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-muted-foreground">{title}</p>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.key} className="grid grid-cols-[5.5rem_minmax(0,1fr)_1.5rem] items-center gap-3 text-[0.95rem]">
            <span className="font-semibold">{r.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-muted">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${(r.count / total) * 100}%` }} />
            </span>
            <span className="text-right font-semibold tabular-nums">{r.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BalanceBlock({ chart, aspects, partnerName, firstName }: { chart: Chart; aspects: Chart["aspects"]; partnerName?: string; firstName: string }) {
  const b = chartBalance(chart);
  const lead = (rows: { label: string; count: number }[]) => {
    const max = Math.max(...rows.map((r) => r.count));
    const top = rows.filter((r) => r.count === max);
    return top.length === 1 ? top[0]!.label.toLowerCase() : null;
  };
  const el = lead(b.elements);
  const mo = lead(b.modes);
  return (
    <section id="equilibre" className="roulotte-frame scroll-mt-28 rounded-[1.75rem] bg-card p-6 text-card-foreground sm:p-8 print:break-inside-avoid print:shadow-none">
      <SectionHead eyebrow="En un coup d'œil" title="L'équilibre de ton ciel" sub="Répartition des dix planètes, de la Lune à Pluton." />
      <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-12">
        <Bars title="Les éléments" rows={b.elements} total={b.total} />
        <Bars title="Les modes" rows={b.modes} total={b.total} />
      </div>
      {(el || mo) && (
        <p className="mt-6 text-[0.98rem] text-muted-foreground">
          {el && <>Élément dominant{"\u00a0"}: <strong className="font-semibold text-foreground">{el}</strong>. </>}
          {mo && <>Mode dominant{"\u00a0"}: <strong className="font-semibold text-foreground">{mo}</strong>.</>}
        </p>
      )}
      {aspects.length > 0 && (
        <details className="group mt-6 rounded-2xl border border-border bg-background/60 print:hidden">
          <summary className="cursor-pointer list-none px-5 py-4 font-semibold text-foreground marker:hidden">
            <span className="text-primary">✦</span> {partnerName ? "Voir les aspects croisés" : "Voir les aspects majeurs"} ({Math.min(aspects.length, 24)})
          </summary>
          <ul className="grid gap-x-8 px-5 pb-5 text-[0.92rem] sm:grid-cols-2">
            {aspects.slice(0, 24).map((a, i) => (
              <li key={i} className="flex items-center justify-between gap-3 border-b border-border/60 py-2">
                <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <Glyph g={POINT_GLYPHS[a.a]} className="text-primary" />
                  <span className="font-semibold">{POINT_LABELS[a.a]}{partnerName ? ` de ${firstName}` : ""}</span>
                  <Glyph g={ASPECT_GLYPH[a.type]} className={harmonic(a.type) ? "text-primary" : "roulotte-velvet"} />
                  <span className="italic text-muted-foreground">{a.type}</span>
                  <Glyph g={POINT_GLYPHS[a.b]} className="text-primary" />
                  <span className="font-semibold">{POINT_LABELS[a.b]}{partnerName ? ` de ${partnerName}` : ""}</span>
                </span>
                <span className="shrink-0 text-[0.85rem] text-muted-foreground tabular-nums">{a.orb.toFixed(1).replace(".", ",")}°</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

type TocItem = { id: string; label: string; num?: string };

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = key.split("|").map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [key]);
  return active;
}

function TocList({ items, active }: { items: TocItem[]; active: string | null }) {
  return (
    <ol className="space-y-0.5 text-[0.92rem]">
      {items.map((it) => (
        <li key={it.id}>
          <a
            href={`#${it.id}`}
            className={`flex gap-2 rounded-lg px-3 py-1.5 leading-snug transition-colors hover:bg-accent hover:text-primary ${active === it.id ? "bg-accent font-semibold text-primary" : "text-muted-foreground"}`}
          >
            {it.num && <span className="w-6 shrink-0 font-[family-name:var(--font-serif)] text-primary">{it.num}</span>}
            <span className="min-w-0">{it.label}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

export function ConsultationReport({
  token,
  type,
  readyAt,
  input,
  charts,
  report,
  onCopyLink,
  volet,
}: {
  /** Pack « Mon ciel » : lecture affichée, pour ouvrir le bon PDF. */
  volet?: string;
  token: string;
  type: ConsultationInput["type"];
  readyAt: string | null;
  input: ConsultationInput;
  charts: AstroCharts;
  report: AstroReport;
  onCopyLink?: () => void;
}) {
  const blocks: { id: string; title: string; sub: string; chart: Chart; toc: string }[] = [];
  if (charts.natal) blocks.push({ id: "carte", title: `Carte du ciel de ${input.person.firstName}`, sub: formatBirthLine(input.person), chart: charts.natal, toc: "Ta carte du ciel" });
  if (charts.partner && input.partner) blocks.push({ id: "carte-partenaire", title: `Carte du ciel de ${input.partner.firstName}`, sub: formatBirthLine(input.partner), chart: charts.partner, toc: `La carte de ${input.partner.firstName}` });
  if (charts.solarReturn) blocks.push({ id: "revolution", title: "Révolution solaire", sub: `${frDate(charts.solarReturn.utc)}, ${charts.solarReturn.input.place.name}`, chart: charts.solarReturn, toc: "Ta révolution solaire" });

  const mainChart = charts.solarReturn ?? charts.natal;
  const aspects = charts.synastry && input.partner ? charts.synastry : (mainChart?.aspects ?? []);

  // Ordre de lecture : le tirage et les nombres, puis la lecture, puis les calculs du ciel pour les curieux.
  const toc: TocItem[] = [
    ...(charts.tarot ? [{ id: "tirage", label: "Le tirage" }] : []),
    ...(charts.numerology ? [{ id: "nombres", label: "Tes nombres" }] : []),
    ...(charts.humanDesign ? [{ id: "human-design", label: "Ton Human Design" }] : []),
  ];
  const annex: TocItem[] = [
    ...blocks.map((b) => ({ id: b.id, label: b.toc })),
    ...(mainChart ? [{ id: "equilibre", label: "L'équilibre de ton ciel" }] : []),
    ...(charts.transits?.length ? [{ id: "transits", label: "Les grandes périodes" }] : []),
  ];
  const chapters: TocItem[] = report.sections.map((s, i) => ({ id: `chapitre-${i + 1}`, label: s.titre, num: String(i + 1).padStart(2, "0") }));
  const active = useActiveSection([...toc, ...chapters, ...annex].map((t) => t.id));

  const highlights = charts.natal
    ? chartHighlights(charts.natal).map((h) => ({ g: h.signGlyph, number: false, label: h.label, value: h.signLabel }))
    : [
        ...(charts.numerology?.numbers.filter((n) => n.key === "lifePath").map((n) => ({ g: String(n.value), number: true, label: "Chemin de vie", value: n.title })) ?? []),
        ...(charts.tarot ? [{ g: String(charts.tarot.cards.length), number: true, label: "Cartes tirées", value: charts.tarot.name }] : []),
        ...(charts.numerology?.numbers.filter((n) => n.key === "personalYear").map((n) => ({ g: String(n.value), number: true, label: "Année personnelle", value: n.title })) ?? []),
      ];
  const births = [formatBirthLine(input.person), ...(input.partner ? [formatBirthLine(input.partner)] : [])];
  const established = readyAt ? new Date(readyAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }) : null;

  return (
    <div className="roulotte-report">
      {/* Couverture */}
      <header className="roulotte-ribbon grid overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-[var(--shadow-elegant)] md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] print:shadow-none">
        <div className="order-2 flex min-w-0 flex-col justify-center px-6 py-9 sm:px-10 sm:py-12 md:order-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-primary">{CABINET_NAME} · Compte-rendu personnel</p>
          <h1 className="mt-4 font-[family-name:var(--font-serif)] text-4xl leading-[1.05] sm:text-5xl">{report.titre}</h1>
          <p className="mt-2 text-xl italic text-primary">{report.sousTitre}</p>
          <div className="mt-4 space-y-0.5 text-[0.95rem] text-muted-foreground">
            {births.map((b) => (
              <p key={b}>{b}</p>
            ))}
            {established && <p>Établi le {established}</p>}
          </div>
          {highlights.length > 0 && (
            <ul className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3">
              {highlights.map((h) => (
                <li key={h.label} className="flex min-w-0 flex-col items-center rounded-2xl border border-border bg-background/70 px-2 py-3.5 text-center">
                  <span className={`grid h-11 w-11 place-items-center rounded-full border border-primary/60 bg-card ${h.number ? "font-[family-name:var(--font-serif)] text-xl text-foreground" : "text-[1.35rem] text-primary"}`}>
                    {h.number ? h.g : <Glyph g={h.g} />}
                  </span>
                  <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{h.label}</span>
                  <span className="mt-0.5 line-clamp-2 text-[0.92rem] font-semibold leading-snug">{h.value}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-7 flex flex-wrap gap-3 print:hidden">
            <Button asChild className="h-auto min-h-11 rounded-md border border-primary bg-primary px-5 py-3 text-base font-semibold text-primary-foreground shadow-none hover:bg-primary/90">
              <a href={`/api/public/astro-pdf/${token}${volet ? `?volet=${volet}` : ""}`} target="_blank" rel="noopener">
                <Download className="h-5 w-5" /> Télécharger le PDF
              </a>
            </Button>
            <Button type="button" variant="outline" className="h-auto min-h-11 border-foreground/30 bg-transparent px-5 py-3 text-base text-foreground hover:bg-accent hover:text-primary" onClick={() => window.print()}>
              <Printer className="h-5 w-5" /> Imprimer
            </Button>
            {onCopyLink && (
              <Button type="button" variant="outline" className="h-auto min-h-11 border-foreground/30 bg-transparent px-5 py-3 text-base text-foreground hover:bg-accent hover:text-primary" onClick={onCopyLink}>
                <Copy className="h-5 w-5" /> Copier le lien
              </Button>
            )}
          </div>
          {onCopyLink && <p className="mt-3 text-[0.88rem] text-muted-foreground print:hidden">Ce lien personnel te permet d'y revenir. Ne le partage qu'avec qui tu veux.</p>}
        </div>
        <div className="relative order-1 h-56 overflow-hidden sm:h-72 md:order-2 md:h-auto md:min-h-[30rem] print:hidden">
          <img src={CONSULTATION_IMAGES[type]} alt="" aria-hidden="true" width={912} height={1104} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </header>

      <div className="mt-12 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside className="hidden lg:block print:hidden">
          <nav aria-label="Sommaire" className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pb-6">
            <p className="px-3 text-[11px] font-bold uppercase tracking-[0.28em] text-primary">Sommaire</p>
            {toc.length > 0 && (
              <>
                <p className="mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">Ton tirage</p>
                <div className="mt-1.5">
                  <TocList items={toc} active={active} />
                </div>
              </>
            )}
            <p className="mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">Ta lecture</p>
            <div className="mt-1.5">
              <TocList items={chapters} active={active} />
            </div>
            {annex.length > 0 && (
              <>
                <p className="mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">Pour les curieux</p>
                <div className="mt-1.5">
                  <TocList items={annex} active={active} />
                </div>
              </>
            )}
          </nav>
        </aside>

        <div className="min-w-0 space-y-12">
          <details className="roulotte-frame rounded-[1.5rem] bg-card text-card-foreground lg:hidden print:hidden">
            <summary className="cursor-pointer list-none px-5 py-4 font-semibold marker:hidden">
              <span className="text-primary">✦</span> Sommaire de ta lecture
            </summary>
            <div className="px-2 pb-4">
              <TocList items={[...toc, ...chapters, ...annex]} active={active} />
            </div>
          </details>

          {charts.tarot && (
            <section id="tirage" className="roulotte-frame scroll-mt-28 rounded-[1.75rem] bg-card p-6 text-card-foreground sm:p-8 print:break-inside-avoid print:shadow-none">
              <SectionHead eyebrow="Le tirage" title={charts.tarot.name} />
              <p className="mt-5 max-w-3xl border-l-2 border-primary pl-4 text-[1.02rem] italic text-muted-foreground">{charts.tarot.reason}</p>
              <ul className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-10 sm:gap-x-7">
                {charts.tarot.cards.map((card, i) => {
                  const img = tarotImage(card.slug) ?? tarotImage(card.name);
                  return (
                    <li key={i} className="roulotte-deal flex w-[8.5rem] flex-col items-center text-center sm:w-[10rem]" style={{ animationDelay: `${i * 0.12}s` }}>
                      <div className="roulotte-tarot relative">
                        <span className="absolute -top-3 left-1/2 z-10 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full border-2 border-card bg-primary text-[0.8rem] font-bold text-primary-foreground">{i + 1}</span>
                        <div className="overflow-hidden rounded-lg border border-primary/60 shadow-[var(--shadow-elegant)]">
                          {img ? (
                            <img src={img} alt={card.name} loading="lazy" width={240} height={410} className={`aspect-[7/12] w-full object-cover ${card.reversed ? "rotate-180" : ""}`} />
                          ) : (
                            <div className="grid aspect-[7/12] w-full place-items-center bg-muted font-[family-name:var(--font-serif)] text-4xl text-primary">{card.number}</div>
                          )}
                        </div>
                      </div>
                      <p className="mt-3 text-[0.85rem] italic text-muted-foreground">{card.positionLabel}</p>
                      <p className="font-semibold leading-snug">{card.name}{card.reversed ? " (inversée)" : ""}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {charts.numerology && (
            <section id="nombres" className="roulotte-frame scroll-mt-28 rounded-[1.75rem] bg-card p-6 text-card-foreground sm:p-8 print:break-inside-avoid print:shadow-none">
              <SectionHead eyebrow="La numérologie" title="Tes nombres" />
              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {charts.numerology.numbers.map((n) => (
                  <li key={n.key} className="flex flex-col items-center rounded-2xl border border-border bg-background/60 px-3 py-5 text-center">
                    <span className="roulotte-medal grid h-16 w-16 place-items-center rounded-full font-[family-name:var(--font-serif)] text-3xl text-foreground">{n.value}</span>
                    <span className="mt-3 text-[0.92rem] font-semibold leading-snug">{n.label}</span>
                    <span className="text-[0.88rem] italic text-muted-foreground">{n.title}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[0.9rem] italic text-muted-foreground">Calcul pythagoricien sur tes prénoms et ton nom de naissance. Année et mois personnels au {charts.numerology.profile.todayLabel}.</p>
            </section>
          )}

          {charts.humanDesign && (
            <section id="human-design" className="roulotte-frame scroll-mt-28 rounded-[1.75rem] bg-card p-6 text-card-foreground sm:p-8 print:break-inside-avoid print:shadow-none">
              <SectionHead eyebrow="Human Design" title="Le schéma de ton corps" sub={charts.humanDesign.timeKnown ? "Calculé à la minute de ta naissance" : "Heure de naissance inconnue : calcul fait pour midi"} />
              <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:items-start">
                <div className="flex justify-center">
                  <Bodygraph hd={charts.humanDesign} title={`Schéma du corps de ${input.person.firstName}`} />
                </div>
                <dl className="space-y-4">
                  {[
                    ["Type", charts.humanDesign.typeLabel],
                    ["Stratégie", charts.humanDesign.strategy],
                    ["Autorité intérieure", charts.humanDesign.authorityLabel],
                    ["Profil", charts.humanDesign.profileLabel],
                    ["Croix d'incarnation", charts.humanDesign.cross.label],
                    ["Centres définis", charts.humanDesign.centers.filter((c) => c.defined).map((c) => c.label).join(", ") || "Aucun"],
                    ["Centres ouverts", charts.humanDesign.centers.filter((c) => !c.defined).map((c) => c.label).join(", ") || "Aucun"],
                    ["Canaux définis", charts.humanDesign.channels.map((c) => `${c.a}-${c.b}`).join(", ") || "Aucun"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">{label}</dt>
                      <dd className="mt-1 text-[1.02rem] font-semibold leading-snug">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="mt-6 text-[0.9rem] italic text-muted-foreground">
                Centres dorés : définis. Centres clairs : ouverts. Trait noir : ce dont tu es conscient. Trait rouge : ce qui agit sans que tu y penses. Pastilles noires : tes portes actives.
                {!charts.humanDesign.timeKnown && ` Sans heure de naissance, ces éléments peuvent changer selon l'heure réelle : ${charts.humanDesign.uncertain.join(", ") || "aucun élément principal"}.`}
              </p>
            </section>
          )}

          <article className="max-w-3xl pt-4">
            <p className="text-center text-[11px] font-bold uppercase tracking-[0.3em] text-primary">Ta lecture</p>
            <div className="roulotte-ornament mt-3" aria-hidden="true">
              ✦
            </div>
            {report.sections.map((s, i) => {
              const kind = isKeyChapter(s.titre);
              const num = String(i + 1).padStart(2, "0");
              const eyebrow = kind === "synthese" ? `Chapitre ${num} · L'essentiel` : kind === "pistes" ? `Chapitre ${num} · Pour avancer` : `Chapitre ${num}`;
              const partIndex = s.partie && s.partie !== report.sections[i - 1]?.partie ? GRAND_JEU_PARTS.findIndex((p) => p.key === s.partie) : -1;
              const part = partIndex >= 0 ? GRAND_JEU_PARTS[partIndex] : null;
              return (
                <section key={s.titre + i} id={`chapitre-${i + 1}`} className="scroll-mt-28 print:break-inside-avoid-page">
                  {part && (
                    <div className={`${i > 0 ? "mt-16" : "mt-10"} mb-10 border-y border-primary/40 py-6 text-center`}>
                      <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-primary">Partie {["I", "II", "III", "IV", "V", "VI"][partIndex]}</p>
                      <p className="mt-2 font-[family-name:var(--font-serif)] text-3xl leading-tight">{part.title}</p>
                      <p className="mt-2 text-[0.98rem] italic text-muted-foreground">{part.intro}</p>
                    </div>
                  )}
                  {i > 0 && !part && (
                    <div className="roulotte-ornament my-12" aria-hidden="true">
                      ✦
                    </div>
                  )}
                  <div className={kind ? "roulotte-frame rounded-[1.75rem] bg-card p-6 text-card-foreground sm:p-9" : i === 0 ? "mt-10" : ""}>
                    <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">{eyebrow}</p>
                    <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl leading-tight sm:text-4xl">{s.titre}</h2>
                    <div className="roulotte-rule mt-4" aria-hidden="true">
                      ✦
                    </div>
                    {kind === "pistes" ? (
                      <ul className="mt-6 space-y-5">
                        {s.paragraphes.map((p, j) => (
                          <li key={j} className="flex gap-4">
                            <span aria-hidden="true" className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-primary/60 text-[0.8rem] text-primary">✦</span>
                            <p className="text-[1.06rem] leading-8 text-foreground/90">{p}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className={`mt-6 space-y-5 ${kind === "synthese" ? "border-l-2 border-primary pl-5" : ""}`}>
                        {s.paragraphes.map((p, j) => (
                          <p key={j} className={`text-[1.08rem] leading-8 text-foreground/90 ${j === 0 && !kind ? "roulotte-dropcap" : ""}`}>
                            {p}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
            <div className="roulotte-ornament my-12" aria-hidden="true">
              ✦
            </div>
            <p className="text-[0.9rem] italic leading-7 text-muted-foreground">
              {charts.natal ? "Positions calculées par un moteur astronomique, zodiaque tropical, maisons Placidus. " : ""}
              {charts.humanDesign ? "Human Design calculé avec le même moteur. " : ""}
              {charts.tarot ? "Cartes du Tarot de Marseille tirées au hasard après la commande. " : ""}
              {charts.numerology ? "Nombres calculés selon la numérologie pythagoricienne. " : ""}
              Ce compte-rendu propose des repères de réflexion personnelle. Il ne remplace aucun avis professionnel et ne prédit aucun événement certain. Tu gardes toujours ton libre arbitre.
            </p>
          </article>

          {annex.length > 0 && (
            <div className="space-y-12 border-t border-border pt-12">
              <div className="max-w-3xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-primary">Pour les curieux</p>
                <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl leading-tight sm:text-4xl">Les calculs de ton ciel</h2>
                <p className="mt-3 text-[1rem] text-muted-foreground">Tout ce qui compte est dans ta lecture. Voici, pour qui aime les détails, la carte du ciel qui a servi à l'écrire.</p>
              </div>
              {blocks.map((b) => (
                <ChartBlock key={b.id} id={b.id} title={b.title} sub={b.sub} chart={b.chart} />
              ))}
              {mainChart && <BalanceBlock chart={mainChart} aspects={aspects} {...(charts.synastry && input.partner?.firstName ? { partnerName: input.partner.firstName } : {})} firstName={input.person.firstName} />}
          {charts.transits && charts.transits.length > 0 && (
            <section id="transits" className="roulotte-frame scroll-mt-28 rounded-[1.75rem] bg-card p-6 text-card-foreground sm:p-8 print:break-inside-avoid print:shadow-none">
              <SectionHead eyebrow="Les douze prochains mois" title="Les grandes périodes" sub="Les planètes lentes qui touchent ton ciel. Ta lecture les traduit en mots simples." />
              <ol className="relative mt-8 space-y-5 border-l border-primary/50 pl-6">
                {charts.transits.map((t, i) => (
                  <li key={i} className="relative">
                    <span aria-hidden="true" className={`absolute -left-[1.86rem] top-1.5 h-3 w-3 rounded-full border-2 border-card ${harmonic(t.type) ? "bg-primary" : "roulotte-velvet-bg"}`} />
                    <p className="flex flex-wrap items-center gap-x-1.5 font-semibold">
                      <Glyph g={POINT_GLYPHS[t.transit]} className="text-primary" /> {POINT_LABELS[t.transit]}
                      <Glyph g={ASPECT_GLYPH[t.type]} className={harmonic(t.type) ? "text-primary" : "roulotte-velvet"} />
                      <span className="font-normal italic text-muted-foreground">{t.type}</span>
                      <Glyph g={POINT_GLYPHS[t.natal]} className="text-primary" /> {POINT_LABELS[t.natal]} natal
                    </p>
                    <p className="text-[0.92rem] text-muted-foreground">{t.exact.length ? `Exact le ${t.exact.map(frDate).join(", ")}` : `En cours, jusqu'au ${frDate(t.end)}`}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
