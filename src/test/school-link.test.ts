import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { INTERNAL_MENU, MOBILE_MENU, SCHOOL_URL } from "@/config/site";

const OLD_SCHOOL_URL = "https://resonantia-formations.com/";

const readContent = (name: string) =>
  readFileSync(resolve(process.cwd(), "src/content", name), "utf8");

describe("Destination de l'école", () => {
  it("utilise formations-fredericbarbey.com", () => {
    expect(SCHOOL_URL).toBe("https://formations-fredericbarbey.com/");
  });

  it("est la destination dans les deux menus", () => {
    const mobile = MOBILE_MENU.find((item) => item.label === "L’école");
    const internal = INTERNAL_MENU.find((item) => item.label === "L’école");
    expect(mobile?.href).toBe(SCHOOL_URL);
    expect(internal?.href).toBe(SCHOOL_URL);
  });

  it("est la destination de la carte École de l'accueil", () => {
    expect(readContent("home.html")).toContain(
      `href="${SCHOOL_URL}" target="_blank" rel="noopener"`,
    );
  });

  it("est la destination de « Découvrir l’école » sur À propos", () => {
    expect(readContent("histoire.html")).toContain(
      `href="${SCHOOL_URL}" target="_blank" rel="noopener"`,
    );
  });

  it("est la destination de « Voir les stages d’hypnose » sur /stages/", () => {
    expect(readContent("stages.html")).toContain(
      "href=\"https://formations-fredericbarbey.com/formations/hypnose-spirituelle\"",
    );
  });

  it("ne garde plus aucune adresse de l'ancienne école dans les pages copiées", () => {
    for (const name of ["home.html", "histoire.html", "stages.html"]) {
      expect(readContent(name), name).not.toContain(OLD_SCHOOL_URL);
    }
  });
});
