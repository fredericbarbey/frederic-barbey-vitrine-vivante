import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { INTERNAL_MENU, MOBILE_MENU, ROULOTTE_URL } from "@/config/site";

const readContent = (name: string) =>
  readFileSync(resolve(process.cwd(), "src/content", name), "utf8");

describe("Onglet « La Roulotte »", () => {
  it("utilise l'adresse convenue", () => {
    expect(ROULOTTE_URL).toBe("https://academieduspirituel.com/la-roulotte");
  });

  it("figure dans le menu mobile et le menu de bureau", () => {
    for (const menu of [MOBILE_MENU, INTERNAL_MENU]) {
      const item = menu.find((l) => l.label === "La Roulotte");
      expect(item?.href).toBe(ROULOTTE_URL);
    }
  });

  it("s'ouvre dans un nouvel onglet", () => {
    for (const menu of [MOBILE_MENU, INTERNAL_MENU]) {
      const item = menu.find((l) => l.label === "La Roulotte");
      expect("newTab" in (item ?? {})).toBe(true);
    }
  });

  it("se place juste avant le dernier onglet", () => {
    for (const menu of [MOBILE_MENU, INTERNAL_MENU]) {
      const last = menu[menu.length - 1];
      const beforeLast = menu[menu.length - 2];
      expect(last?.label).toBe("Réserver");
      expect(beforeLast?.label).toBe("La Roulotte");
    }
  });

  it("apparaît dans le menu de l'accueil, avant « Réserver »", () => {
    const home = readContent("home.html").replaceAll("{{ROULOTTE_URL}}", ROULOTTE_URL);
    const roulotte = home.indexOf(
      `href="${ROULOTTE_URL}" target="_blank" rel="noopener">La Roulotte</a>`,
    );
    const reserver = home.indexOf(`<a class="fbn-cta" href="/coaching/#reserver">Réserver</a>`);
    expect(roulotte).toBeGreaterThan(-1);
    expect(reserver).toBeGreaterThan(-1);
    expect(roulotte).toBeLessThan(reserver);
  });

  it("ne garde l'adresse que dans la constante", () => {
    expect(readContent("home.html")).not.toContain("academieduspirituel.com");
  });
});
