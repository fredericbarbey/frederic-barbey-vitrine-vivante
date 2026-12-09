/**
 * Conversion d'une heure locale de naissance en instant UTC, avec le fuseau
 * historique du lieu (base IANA de l'environnement : heures d'été anciennes
 * et heure locale moyenne avant l'heure légale comprises).
 */

/** Décalage du fuseau en millisecondes à un instant donné (heure locale moins UTC). */
export function zoneOffsetMs(instantMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    era: "short",
  }).formatToParts(new Date(instantMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? "0");
  const era = parts.find((p) => p.type === "era")?.value;
  let year = get("year");
  if (era === "BC" || era === "B") year = 1 - year;
  const asUtc = Date.UTC(year, get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
  // Intl arrondit à la seconde : on compare à l'instant tronqué à la seconde.
  return asUtc - Math.floor(instantMs / 1000) * 1000;
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Heure locale « AAAA-MM-JJ » + « HH:MM » dans `timeZone` vers instant UTC. */
export function localToUtc(date: string, time: string, timeZone: string): { utc: Date; offsetMinutes: number } {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const [hh, mm] = time.split(":").map(Number) as [number, number];
  const naive = Date.UTC(y, m - 1, d, hh, mm, 0);
  let offset = zoneOffsetMs(naive, timeZone);
  let utc = naive - offset;
  const second = zoneOffsetMs(utc, timeZone);
  if (second !== offset) {
    offset = second;
    utc = naive - offset;
  }
  return { utc: new Date(utc), offsetMinutes: Math.round(offset / 60000) };
}

/**
 * Comme localToUtc, mais pour un lieu précis : quand la base du fuseau donne
 * encore une heure locale moyenne (décalage qui n'est pas un multiple de
 * quinze minutes, avant l'heure légale), on prend l'heure locale moyenne
 * du lieu lui-même, calculée sur sa longitude.
 */
export function birthToUtc(
  date: string,
  time: string,
  timeZone: string,
  longitude: number,
): { utc: Date; offsetMinutes: number; meanLocalTime: boolean } {
  const zoned = localToUtc(date, time, timeZone);
  const offsetMs = zoneOffsetMs(zoned.utc.getTime(), timeZone);
  if (offsetMs % 900000 === 0) return { ...zoned, meanLocalTime: false };
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const [hh, mm] = time.split(":").map(Number) as [number, number];
  const lmtMs = Math.round(longitude * 240000); // 4 minutes par degré
  const utc = new Date(Date.UTC(y, m - 1, d, hh, mm, 0) - lmtMs);
  return { utc, offsetMinutes: Math.round(lmtMs / 60000), meanLocalTime: true };
}
