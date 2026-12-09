import { BODYGRAPH_SIZE, CENTER_SHAPES, CENTER_SHORT, centerPolygon, channelDrawings, gateSides } from "@/lib/astro/bodygraph";
import type { HumanDesign } from "@/lib/astro/humandesign";

/** Schéma du corps du Human Design. Même géométrie que dans le PDF. */
export function Bodygraph({ hd, title }: { hd: HumanDesign; title: string }) {
  const sides = gateSides(hd);
  const drawings = channelDrawings();
  return (
    <svg viewBox={`0 0 ${BODYGRAPH_SIZE.width} ${BODYGRAPH_SIZE.height}`} role="img" aria-label={title} className="h-auto w-full max-w-[24rem]">
      {drawings.flatMap((d) =>
        d.halves.map((h) => <line key={`bg-${d.a}-${d.b}-${h.gate}`} x1={h.from.x} y1={h.from.y} x2={h.to.x} y2={h.to.y} strokeWidth={4.2} className="stroke-border" />),
      )}
      {drawings.flatMap((d) =>
        d.halves.flatMap((h) => {
          const s = sides.get(h.gate);
          if (!s) return [];
          const base = { x1: h.from.x, y1: h.from.y, x2: h.to.x, y2: h.to.y };
          return [
            s.includes("design") ? <line key={`d-${d.a}-${d.b}-${h.gate}`} {...base} strokeWidth={4.6} style={{ stroke: "var(--roulotte-velvet)" }} /> : null,
            s.includes("personnalite") ? <line key={`p-${d.a}-${d.b}-${h.gate}`} {...base} strokeWidth={s.length === 2 ? 1.9 : 4.6} className="stroke-foreground" /> : null,
          ];
        }),
      )}
      {hd.centers.map((c) => (
        <polygon key={c.key} points={centerPolygon(c.key).map((p) => `${p.x},${p.y}`).join(" ")} strokeWidth={1.1} className={`stroke-foreground ${c.defined ? "fill-primary" : "fill-card"}`} />
      ))}
      {drawings.flatMap((d) =>
        d.labels.map((l) => {
          const active = sides.has(l.gate);
          return (
            <g key={`g-${d.a}-${d.b}-${l.gate}`}>
              <circle cx={l.at.x} cy={l.at.y} r={6.4} strokeWidth={0.6} className={active ? "fill-foreground stroke-foreground" : "fill-card stroke-border"} />
              <text x={l.at.x} y={l.at.y + 2.5} textAnchor="middle" fontSize={7} fontWeight={600} className={active ? "fill-background" : "fill-muted-foreground"}>
                {l.gate}
              </text>
            </g>
          );
        }),
      )}
      {hd.centers.map((c) => {
        const s = CENTER_SHAPES[c.key];
        return (
          <text key={`t-${c.key}`} x={s.x} y={s.y + 3 + (s.shape === "haut" ? 4 : s.shape === "bas" ? -4 : 0)} textAnchor="middle" fontSize={c.key === "coeur" ? 6.5 : 8.5} fontWeight={600} className="fill-foreground">
            {CENTER_SHORT[c.key]}
          </text>
        );
      })}
    </svg>
  );
}
