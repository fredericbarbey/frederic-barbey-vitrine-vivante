import { describe, expect, it } from "vitest";
import { buildChart, findSolarReturn, bodyLongitude, angularDiff, findTransits, type ChartPoint } from "./chart";
import { birthToUtc, localToUtc } from "./time";

const arc = (deg: number, min: number, sign: number) => sign * 30 + deg + min / 60;
const near = (p: ChartPoint | undefined, expected: number, tolMinutes: number) => {
  expect(p).toBeDefined();
  expect(Math.abs(angularDiff(p!.longitude, expected)) * 60).toBeLessThanOrEqual(tolMinutes);
};

describe("carte du ciel de référence (Einstein, 14/03/1879 10:50 UT, Ulm)", () => {
  const place = { name: "Ulm", region: null, country: null, latitude: 48.4, longitude: 10, timezone: "Europe/Berlin" };
  const chart = buildChart({ firstName: "Albert", date: "1879-03-14", time: "11:30", place }, new Date(Date.UTC(1879, 2, 14, 10, 50)), 40);
  const get = (k: string) => chart.points.find((p) => p.key === k);

  it("positions des planètes à une minute d'arc près des valeurs publiées", () => {
    near(get("sun"), arc(23, 30, 11), 1);
    near(get("moon"), arc(14, 32, 8), 1);
    near(get("venus"), arc(16, 59, 0), 1);
    near(get("mars"), arc(26, 55, 9), 1);
    near(get("saturn"), arc(4, 11, 0), 1);
    near(get("neptune"), arc(7, 52, 1), 1);
    near(get("pluto"), arc(24, 44, 1), 1);
    expect(get("uranus")!.retrograde).toBe(true);
  });

  it("Ascendant et Milieu du Ciel à deux minutes d'arc près", () => {
    near(get("asc"), arc(11, 38, 3), 2);
    near(get("mc"), arc(12, 50, 11), 2);
  });

  it("maisons Placidus cohérentes avec la référence", () => {
    expect(chart.houseSystem).toBe("placidus");
    expect(Math.abs(angularDiff(chart.houses![1]!, arc(29, 0, 3)))).toBeLessThan(1);
    expect(Math.abs(angularDiff(chart.houses![2]!, arc(18, 0, 4)))).toBeLessThan(1);
    expect(Math.abs(angularDiff(chart.houses![5]!, arc(3, 0, 8)))).toBeLessThan(1);
    expect(get("sun")!.house).toBe(10);
    expect(get("moon")!.house).toBe(6);
  });
});

describe("heure de naissance", () => {
  it("applique l'absence d'heure d'été en France en 1975 et sa présence en 1976", () => {
    expect(localToUtc("1975-07-01", "12:00", "Europe/Paris").utc.toISOString()).toBe("1975-07-01T11:00:00.000Z");
    expect(localToUtc("1976-07-01", "12:00", "Europe/Paris").utc.toISOString()).toBe("1976-07-01T10:00:00.000Z");
  });

  it("prend l'heure locale moyenne du lieu avant l'heure légale", () => {
    const r = birthToUtc("1879-03-14", "11:30", "Europe/Berlin", 10);
    expect(r.meanLocalTime).toBe(true);
    expect(r.utc.toISOString()).toBe("1879-03-14T10:50:00.000Z");
  });

  it("sans heure connue : aucune maison ni Ascendant", () => {
    const place = { name: "Paris", region: null, country: null, latitude: 48.85, longitude: 2.35, timezone: "Europe/Paris" };
    const c = buildChart({ firstName: "X", date: "1990-05-10", time: null, place }, new Date(Date.UTC(1990, 4, 10, 10)), 120);
    expect(c.houses).toBeNull();
    expect(c.points.some((p) => p.key === "asc")).toBe(false);
  });
});

describe("révolution solaire et transits", () => {
  it("le Soleil revient à sa longitude natale à la seconde d'arc près", () => {
    const natal = bodyLongitude("sun", new Date(Date.UTC(1980, 3, 20, 8)));
    const sr = findSolarReturn(natal, new Date(Date.UTC(2026, 3, 20)));
    expect(Math.abs(angularDiff(bodyLongitude("sun", sr), natal)) * 3600).toBeLessThan(1);
  });

  it("détecte un transit connu : Saturne conjoint à une position natale", () => {
    const place = { name: "Paris", region: null, country: null, latitude: 48.85, longitude: 2.35, timezone: "Europe/Paris" };
    const start = new Date(Date.UTC(2026, 0, 1));
    const sat = bodyLongitude("saturn", new Date(Date.UTC(2026, 5, 1)));
    const c = buildChart({ firstName: "X", date: "1990-05-10", time: "10:00", place }, new Date(Date.UTC(1990, 4, 10, 8)), 120);
    const sun = c.points.find((p) => p.key === "sun")!;
    sun.longitude = sat;
    const events = findTransits(c, start, 365);
    expect(events.some((e) => e.transit === "saturn" && e.natal === "sun" && e.type === "conjonction")).toBe(true);
  });
});
