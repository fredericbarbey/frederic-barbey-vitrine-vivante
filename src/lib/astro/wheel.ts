/**
 * Géométrie partagée de la roue du ciel (page et PDF).
 * Ascendant à gauche, zodiaque dans le sens inverse des aiguilles d'une montre.
 */
import { norm, type Chart, type ChartPoint } from "./chart";

export const SIGN_SHORT = ["Bél", "Tau", "Gém", "Can", "Lion", "Vie", "Bal", "Sco", "Sag", "Cap", "Ver", "Poi"];
export const POINT_SHORT: Record<string, string> = {
  sun: "So",
  moon: "Lu",
  mercury: "Me",
  venus: "Vé",
  mars: "Ma",
  jupiter: "Ju",
  saturn: "Sa",
  uranus: "Ur",
  neptune: "Ne",
  pluto: "Pl",
  node: "NN",
  asc: "AC",
  mc: "MC",
};

/** Longitude placée à gauche de la roue. */
export function wheelOrigin(chart: Chart): number {
  return chart.points.find((p) => p.key === "asc")?.longitude ?? 0;
}

/** Angle mathématique (degrés, sens trigonométrique) d'une longitude. */
export function wheelAngle(longitude: number, origin: number): number {
  return norm(180 + longitude - origin);
}

/** Angles d'affichage des planètes, écartés pour éviter les chevauchements. */
export function spreadPoints(points: ChartPoint[], origin: number, minGap = 8): { point: ChartPoint; angle: number }[] {
  const items = points
    .filter((p) => p.key !== "asc" && p.key !== "mc")
    .map((p) => ({ point: p, angle: wheelAngle(p.longitude, origin) }))
    .sort((a, b) => a.angle - b.angle);
  for (let pass = 0; pass < 6; pass++) {
    for (let i = 1; i < items.length; i++) {
      const gap = items[i]!.angle - items[i - 1]!.angle;
      if (gap < minGap) {
        const push = (minGap - gap) / 2;
        items[i - 1]!.angle -= push;
        items[i]!.angle += push;
      }
    }
  }
  return items;
}
