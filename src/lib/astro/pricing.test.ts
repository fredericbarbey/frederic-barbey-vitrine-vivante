import { describe, expect, it } from "vitest";
import { ASTRO_PRICES, astroPrice } from "../pricing";

describe("prix de La Roulotte sur fredericbarbey.com, grille du 09/12/2026", () => {
  it("chaque consultation a le prix validé par Frédéric", () => {
    expect(astroPrice("tirage")).toBe(29);
    expect(astroPrice("question")).toBe(39);
    expect(astroPrice("annee")).toBe(59);
    expect(astroPrice("natal")).toBe(69);
    expect(astroPrice("couple")).toBe(89);
    expect(astroPrice("monciel")).toBe(109);
    expect(astroPrice("grandjeu")).toBe(180);
  });
  it("hors Académie, plus de prix membre : tout le monde paie le prix de la grille", () => {
    for (const p of Object.values(ASTRO_PRICES)) expect(p.membre).toBe(p.visiteur);
  });
});
