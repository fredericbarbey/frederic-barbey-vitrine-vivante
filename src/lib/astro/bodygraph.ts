/**
 * Géométrie partagée du schéma du corps (page et PDF). Repère de 400 sur 636,
 * axe vertical vers le bas. Aucun calcul de thème ici : seulement le dessin.
 */
import { CHANNELS, centerOfGate, type CenterKey, type HdSide, type HumanDesign } from "./humandesign";

export const BODYGRAPH_SIZE = { width: 400, height: 636 };

type Shape = "haut" | "bas" | "carre" | "losange" | "gauche" | "droite";
export const CENTER_SHAPES: Record<CenterKey, { x: number; y: number; r: number; shape: Shape }> = {
  tete: { x: 200, y: 42, r: 30, shape: "haut" },
  ajna: { x: 200, y: 142, r: 30, shape: "bas" },
  gorge: { x: 200, y: 236, r: 27, shape: "carre" },
  g: { x: 200, y: 340, r: 32, shape: "losange" },
  coeur: { x: 280, y: 392, r: 20, shape: "haut" },
  sacral: { x: 200, y: 486, r: 27, shape: "carre" },
  rate: { x: 62, y: 476, r: 32, shape: "droite" },
  plexus: { x: 338, y: 476, r: 32, shape: "gauche" },
  racine: { x: 200, y: 586, r: 27, shape: "carre" },
};

/** Contour d'un centre, en points absolus. */
export function centerPolygon(key: CenterKey): { x: number; y: number }[] {
  const { x, y, r, shape } = CENTER_SHAPES[key];
  const rel: [number, number][] =
    shape === "carre"
      ? [[-1, -1], [1, -1], [1, 1], [-1, 1]]
      : shape === "losange"
        ? [[0, -1.15], [1.15, 0], [0, 1.15], [-1.15, 0]]
        : shape === "haut"
          ? [[0, -1], [1.1, 0.85], [-1.1, 0.85]]
          : shape === "bas"
            ? [[0, 1], [1.1, -0.85], [-1.1, -0.85]]
            : shape === "droite"
              ? [[1.05, 0], [-0.8, -1.1], [-0.8, 1.1]]
              : [[-1.05, 0], [0.8, -1.1], [0.8, 1.1]];
  return rel.map(([dx, dy]) => ({ x: x + dx * r, y: y + dy * r }));
}

type Pt = { x: number; y: number };
export type ChannelDrawing = {
  a: number;
  b: number;
  /** Demi-canal de la porte a, puis demi-canal de la porte b. */
  halves: [{ gate: number; from: Pt; to: Pt }, { gate: number; from: Pt; to: Pt }];
  labels: [{ gate: number; at: Pt }, { gate: number; at: Pt }];
};

const SPACING = 10;
/** Canal 20-34 : il contourne le centre G par la gauche. */
const VIA: Record<string, Pt> = { "20-34": { x: 154, y: 358 } };

const along = (from: Pt, to: Pt, dist: number): Pt => {
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: from.x + ((to.x - from.x) * dist) / len, y: from.y + ((to.y - from.y) * dist) / len };
};

export function channelDrawings(): ChannelDrawing[] {
  const groups = new Map<string, typeof CHANNELS>();
  for (const c of CHANNELS) {
    const key = [centerOfGate(c.a), centerOfGate(c.b)].sort().join("|");
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const out: ChannelDrawing[] = [];
  for (const list of groups.values()) {
    list.forEach((c, i) => {
      const ca = CENTER_SHAPES[centerOfGate(c.a)];
      const cb = CENTER_SHAPES[centerOfGate(c.b)];
      // Décalage perpendiculaire, toujours orienté de la même façon pour le groupe.
      const first = CENTER_SHAPES[centerOfGate(list[0]!.a)];
      const second = CENTER_SHAPES[centerOfGate(list[0]!.b)];
      const len = Math.hypot(second.x - first.x, second.y - first.y) || 1;
      const nx = -(second.y - first.y) / len;
      const ny = (second.x - first.x) / len;
      const off = (i - (list.length - 1) / 2) * SPACING;
      const pa = { x: ca.x + nx * off, y: ca.y + ny * off };
      const pb = { x: cb.x + nx * off, y: cb.y + ny * off };
      const mid = VIA[`${c.a}-${c.b}`] ?? { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
      out.push({
        a: c.a,
        b: c.b,
        halves: [
          { gate: c.a, from: pa, to: mid },
          { gate: c.b, from: pb, to: mid },
        ],
        labels: [
          { gate: c.a, at: along(pa, mid, ca.r + 13) },
          { gate: c.b, at: along(pb, mid, cb.r + 13) },
        ],
      });
    });
  }
  return out;
}

/** Côtés actifs de chaque porte : conscient (personnalité), inconscient (design). */
export function gateSides(hd: Pick<HumanDesign, "gates">): Map<number, HdSide[]> {
  return new Map(hd.gates.map((g) => [g.gate, g.sides]));
}

/** Nom court écrit dans chaque centre. */
export const CENTER_SHORT: Record<CenterKey, string> = { tete: "Tête", ajna: "Ajna", gorge: "Gorge", g: "G", coeur: "Cœur", sacral: "Sacral", plexus: "Plexus", rate: "Rate", racine: "Racine" };
