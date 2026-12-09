import type { Chart } from "@/lib/astro/chart";
import { POINT_GLYPHS, POINT_LABELS, SIGNS } from "@/lib/astro/chart";
import { spreadPoints, wheelAngle, wheelOrigin } from "@/lib/astro/wheel";

const RAD = Math.PI / 180;
const VS = "\uFE0E"; // présentation texte, jamais emoji

/** Roue du ciel en SVG : signes, maisons, planètes et aspects. */
export function AstroWheel({ chart, title }: { chart: Chart; title: string }) {
  const size = 520;
  const c = size / 2;
  const R = 240;
  const rSign = R * 0.83;
  const rPlanet = R * 0.66;
  const rInner = R * 0.5;
  const origin = wheelOrigin(chart);
  const pt = (angle: number, r: number) => ({ x: c + r * Math.cos(angle * RAD), y: c - r * Math.sin(angle * RAD) });
  const line = (a: number, r1: number, r2: number) => {
    const p = pt(a, r1);
    const q = pt(a, r2);
    return { x1: p.x, y1: p.y, x2: q.x, y2: q.y };
  };

  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={title} className="h-auto w-full max-w-[34rem]">
      <title>{title}</title>
      <circle cx={c} cy={c} r={R} className="fill-card stroke-foreground" strokeWidth={1.4} />
      <circle cx={c} cy={c} r={rSign} className="fill-background stroke-foreground" strokeWidth={1} />
      <circle cx={c} cy={c} r={rInner} className="fill-none stroke-border" strokeWidth={1} />
      {SIGNS.map((s, i) => {
        const a = wheelAngle(i * 30, origin);
        const mid = pt(a + 15, (R + rSign) / 2);
        return (
          <g key={s.key}>
            <line {...line(a, rSign, R)} className="stroke-foreground" strokeWidth={0.8} />
            <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" className={i % 2 ? "fill-foreground" : "fill-primary"} fontSize={20}>
              {s.glyph + VS}
            </text>
          </g>
        );
      })}
      {chart.houses?.map((h, i) => {
        const a = wheelAngle(h, origin);
        const angular = i % 3 === 0;
        const next = chart.houses![(i + 1) % 12]!;
        const span = ((next - h + 360) % 360) / 2;
        const m = pt(wheelAngle(h + span, origin), rInner - 14);
        return (
          <g key={i}>
            <line {...line(a, angular ? 0 : rInner, rSign)} className={angular ? "stroke-foreground" : "stroke-border"} strokeWidth={angular ? 1.6 : 0.8} />
            <text x={m.x} y={m.y} textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground" fontSize={11}>
              {i + 1}
            </text>
          </g>
        );
      })}
      {chart.aspects
        .filter((a) => a.type !== "conjonction")
        .map((a, i) => {
          const pa = chart.points.find((p) => p.key === a.a)!;
          const pb = chart.points.find((p) => p.key === a.b)!;
          const p = pt(wheelAngle(pa.longitude, origin), rInner);
          const q = pt(wheelAngle(pb.longitude, origin), rInner);
          const harmonic = a.type === "trigone" || a.type === "sextile";
          return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={harmonic ? "stroke-primary" : "stroke-foreground"} strokeWidth={0.9} strokeOpacity={0.7} />;
        })}
      {spreadPoints(chart.points, origin, 9).map(({ point, angle }) => {
        const tick = wheelAngle(point.longitude, origin);
        const p = pt(angle, rPlanet);
        const d = pt(angle, rPlanet - 22);
        return (
          <g key={point.key}>
            <title>{`${POINT_LABELS[point.key]} ${point.degree}°${String(point.minute).padStart(2, "0")}' ${point.signLabel}`}</title>
            <line {...line(tick, rSign, rSign - 8)} className="stroke-foreground" strokeWidth={1.2} />
            <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize={20} className={point.key === "sun" || point.key === "moon" ? "fill-primary" : "fill-foreground"}>
              {POINT_GLYPHS[point.key] + VS}
            </text>
            <text x={d.x} y={d.y} textAnchor="middle" dominantBaseline="central" fontSize={10} className="fill-muted-foreground">
              {`${point.degree}°${point.retrograde && point.key !== "node" ? "R" : ""}`}
            </text>
          </g>
        );
      })}
      {(["asc", "mc"] as const).map((k) => {
        const p = chart.points.find((q) => q.key === k);
        if (!p) return null;
        const e = pt(wheelAngle(p.longitude, origin), R - 0);
        const label = pt(wheelAngle(p.longitude, origin), R + 0);
        return (
          <text key={k} x={label.x + (k === "asc" ? -4 : 0)} y={e.y + (k === "mc" ? -6 : 0)} textAnchor={k === "asc" ? "end" : "middle"} dominantBaseline={k === "mc" ? "auto" : "central"} fontSize={12} fontWeight={700} className="fill-foreground">
            {POINT_GLYPHS[k]}
          </text>
        );
      })}
    </svg>
  );
}
