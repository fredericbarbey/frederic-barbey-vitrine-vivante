import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const HOME_HTML = readFileSync("src/content/home.html", "utf8");

describe("Bloc Résonance Coactive retiré de l'accueil", () => {
  it("ne contient plus le bloc dédié", () => {
    expect(HOME_HTML).not.toContain('<section class="fb-rc"');
    expect(HOME_HTML).not.toContain('id="resonance-coactive"');
    expect(HOME_HTML).not.toContain("fb-rc-plans");
    expect(HOME_HTML).not.toContain("fb-rc-cards");
  });

  it("garde la fenêtre de réservation plus bas", () => {
    expect(HOME_HTML).toContain('class="fb-home-booking"');
    expect(HOME_HTML).toContain("Séance de Résonance Coactive®");
    expect(HOME_HTML).toContain("https://rdv.itiaki.com/frederic-barbey");
  });

  it("garde les sections voisines dans l'ordre", () => {
    const hero = HOME_HTML.indexOf('class="fb-hero"');
    const cards = HOME_HTML.indexOf('class="fb-section-cards"');
    const booking = HOME_HTML.indexOf('class="fb-home-booking"');
    expect(hero).toBeGreaterThanOrEqual(0);
    expect(hero).toBeLessThan(cards);
    expect(cards).toBeLessThan(booking);
  });
});
