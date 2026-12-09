import { describe, expect, it } from "vitest";
import { CENTERS, CENTER_ORDER, CHANNELS, GATE_WHEEL, computeHumanDesign, designInstant, gateAt, trueNode } from "./humandesign";
import { angularDiff, bodyLongitude } from "./chart";
import { channelDrawings } from "./bodygraph";

describe("Human Design : tables", () => {
  it("64 portes sur la roue, 64 portes dans les centres, 36 canaux", () => {
    expect(new Set(GATE_WHEEL).size).toBe(64);
    expect(new Set(CENTER_ORDER.flatMap((k) => CENTERS[k].gates)).size).toBe(64);
    expect(CHANNELS).toHaveLength(36);
    expect(channelDrawings()).toHaveLength(36);
  });
  it("la porte 41 commence à 2° du Verseau, la porte 25 à 28°15 des Poissons", () => {
    expect(gateAt(302.01)).toEqual({ gate: 41, line: 1 });
    expect(gateAt(301.99).gate).toBe(60);
    expect(gateAt(358.26)).toEqual({ gate: 25, line: 1 });
  });
});

describe("Human Design : calcul", () => {
  const birth = new Date("1948-04-09T05:14:00Z");
  it("le design est pris quand le Soleil était 88 degrés avant sa position de naissance", () => {
    const d = designInstant(birth);
    expect(angularDiff(bodyLongitude("sun", birth), bodyLongitude("sun", d))).toBeCloseTo(88, 4);
    expect((birth.getTime() - d.getTime()) / 86400000).toBeGreaterThan(84);
  });
  it("thème de référence publié : Manifesteur 5/1, autorité splénique, portes 51 et 57, 61 et 62", () => {
    const hd = computeHumanDesign(birth, true);
    expect(hd.type).toBe("manifesteur");
    expect(hd.strategy).toBe("Informer avant d'agir");
    expect(hd.authority).toBe("splenique");
    expect(hd.profile).toBe("5/1");
    expect(hd.cross.angle).toBe("gauche");
    expect(hd.cross.gates).toEqual([51, 57, 61, 62]);
    expect(hd.channels.map((c) => `${c.a}-${c.b}`)).toEqual(["10-20", "10-57", "20-57", "23-43", "25-51"]);
    expect(hd.centers.filter((c) => c.defined).map((c) => c.key)).toEqual(["ajna", "gorge", "g", "coeur", "rate"]);
    expect(hd.activations).toHaveLength(26);
    expect(hd.uncertain).toEqual([]);
  });
  it("le nœud vrai reste proche du nœud moyen", () => {
    expect(Math.abs(angularDiff(trueNode(birth), bodyLongitude("node", birth)))).toBeLessThan(2);
  });
  it("sans heure de naissance, la consultation signale ce qui peut changer", () => {
    const hd = computeHumanDesign(new Date("1990-06-15T10:00:00Z"), false);
    expect(hd.timeKnown).toBe(false);
    expect(hd.uncertain).toContain("la porte de la Lune");
  });
});
