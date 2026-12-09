import { describe, expect, it } from "vitest";
import { checkPositions, cleanText, forbiddenWords, personChart } from "./astro.server";
import type { AstroCharts } from "./chart";

const paris = { name: "Paris", region: null, country: "France", latitude: 48.85341, longitude: 2.3488, timezone: "Europe/Paris" };
const natal = personChart({ firstName: "Camille", date: "1984-06-21", time: "14:35", place: paris });
const charts: AstroCharts = { natal, partner: null, solarReturn: null, synastry: null, transits: null, period: null };

describe("contrôle des positions citées", () => {
  it("accepte les positions calculées", () => {
    expect(checkPositions("Le Soleil en Cancer éclaire ta maison 9. Vénus en maison 9 aussi. La Lune en Bélier.", charts)).toEqual([]);
  });
  it("refuse un signe absent du calcul", () => {
    expect(checkPositions("Ta Lune en Taureau te rassure.", charts)).toEqual(["Lune en Taureau"]);
  });
  it("refuse une maison absente du calcul", () => {
    expect(checkPositions("Mars en maison 7 te pousse.", charts)).toEqual(["Mars en maison 7"]);
  });
  it("ne confond pas le maître de l'Ascendant avec l'Ascendant", () => {
    expect(checkPositions("Le maître de ton Ascendant, Vénus, se trouve en maison 9.", charts)).toEqual([]);
  });
});

describe("règles d'écriture", () => {
  it("retire tirets longs et astérisques", () => {
    expect(cleanText("Ton ciel — **lumineux** – et vaste")).toBe("Ton ciel, lumineux, et vaste");
  });
  it("repère le vocabulaire de santé, jamais le signe du Cancer", () => {
    expect(forbiddenWords("Le Soleil en Cancer. Un temps de guérison.")).toEqual(["guérison"]);
    expect(forbiddenWords("Le Soleil en Cancer.")).toEqual([]);
  });
});

import { isLateDelivery, shouldEmailDelivery } from "./astro.server";

describe("e-mail de livraison", () => {
  const paid = new Date("2026-10-21T10:00:00Z").toISOString();
  it("envoyé pour chaque consultation livrée", () => {
    expect(shouldEmailDelivery({ source: "live", input: {} })).toBe(true);
  });
  it("une seule fois par commande", () => {
    expect(shouldEmailDelivery({ source: "live", input: { emailLivraison: paid } })).toBe(false);
  });
  it("jamais pour une commande d'essai", () => {
    expect(shouldEmailDelivery({ source: "test", input: {} })).toBe(false);
  });
  it("mention de précision seulement après 2 min 30", () => {
    expect(isLateDelivery(paid, Date.parse(paid) + 120_000)).toBe(false);
    expect(isLateDelivery(paid, Date.parse(paid) + 151_000)).toBe(true);
  });
});

describe("lecture sans jargon", () => {
  it("repère le vocabulaire technique", async () => {
    const { jargonWords } = await import("./astro.server");
    expect(jargonWords("Ta Lune trigone Vénus, en maison 7, à 12°.")).toEqual(["trigone", "en maison", "12°"]);
  });
  it("laisse passer une lecture en mots de la vie", async () => {
    const { jargonWords } = await import("./astro.server");
    expect(jargonWords("Ta Vénus en Bélier, ta façon d'aimer, aime l'élan. Dans ton couple, tu proposes.")).toEqual([]);
  });
  it("donne les douze domaines des maisons", async () => {
    const { HOUSE_DOMAINS, houseLegend } = await import("./balance");
    expect(HOUSE_DOMAINS).toHaveLength(12);
    expect(houseLegend().startsWith("1 personnalité · 2 argent")).toBe(true);
    expect(HOUSE_DOMAINS[6]!.short).toBe("couple");
  });
});

import { checkHumanDesign, computeCharts as computeGrandJeu, grandJeuPlan } from "./astro.server";

describe("le grand jeu : plan et contrôles", () => {
  const input = {
    type: "grandjeu" as const,
    person: { firstName: "Camille", date: "1986-03-14", time: "07:25", birthName: "Camille Louise Martin", place: { name: "Lyon", region: null, country: "France", latitude: 45.76, longitude: 4.83, timezone: "Europe/Paris" } },
    partner: null,
    residence: null,
    question: "Est-ce le bon moment pour changer de métier ?",
  };
  const charts = computeGrandJeu(input, new Date("2026-12-09T12:00:00Z"));
  it("réunit les quatre approches dans l'ordre : ouverture, astrologie, Human Design, numérologie, tarot, synthèse", () => {
    const parts = grandJeuPlan(input, charts).map((s) => s.partie);
    expect([...new Set(parts)]).toEqual(["ouverture", "astrologie", "humandesign", "numerologie", "tarot", "synthese", "plan"]);
    expect(grandJeuPlan(input, charts).filter((s) => s.partie === "tarot")).toHaveLength(charts.tarot!.cards.length + 2);
  });
  it("le calendrier couvre douze mois à partir du mois en cours", () => {
    expect(charts.calendar).toHaveLength(12);
    expect(charts.calendar![0]!.month).toBe("2026-12");
    expect(charts.calendar![11]!.month).toBe("2027-11");
  });
  it("refuse un type, un profil ou une porte absents du calcul, et toute mention de qui écrit", () => {
    const hd = charts.humanDesign!;
    const other = hd.typeLabel.includes("Projecteur") ? "Réflecteur" : "Projecteur";
    expect(checkHumanDesign(`Tu es ${other}.`, charts)).toHaveLength(1);
    expect(checkHumanDesign(`Ton profil ${hd.profile} et ta porte ${hd.gates[0]!.gate}.`, charts)).toEqual([]);
    const missing = Array.from({ length: 64 }, (_, i) => i + 1).find((g) => !hd.gates.some((x) => x.gate === g))!;
    expect(checkHumanDesign(`La porte ${missing} parle de toi.`, charts)).toHaveLength(1);
    expect(checkHumanDesign("Frédéric a relu ce texte.", charts)).toHaveLength(1);
  });
});
