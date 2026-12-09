/**
 * Polices du PDF de la Roulotte, intégrées au code serveur : Syne (titres),
 * Plus Jakarta Sans (texte) et un jeu de symboles astrologiques. Fichiers allégés
 * aux seuls caractères latins utiles, pour un PDF léger et sans appel réseau.
 */
import syneBold from "@/assets/fonts/roulotte/roulotte-syne-bold.ttf?inline";
import jakarta from "@/assets/fonts/roulotte/roulotte-jakarta.ttf?inline";
import jakartaSemi from "@/assets/fonts/roulotte/roulotte-jakarta-semibold.ttf?inline";
import jakartaItalic from "@/assets/fonts/roulotte/roulotte-jakarta-italic.ttf?inline";
import symbols from "@/assets/fonts/roulotte/roulotte-symbols.ttf?inline";
import fonduPierre from "@/assets/pdf/roulotte-fondu-pierre.png?inline";
import voileHaut from "@/assets/pdf/roulotte-voile-haut.png?inline";

function bytes(dataUrl: string): Uint8Array {
  const bin = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function roulotteFontFiles() {
  return {
    title: bytes(syneBold),
    body: bytes(jakarta),
    semi: bytes(jakartaSemi),
    italic: bytes(jakartaItalic),
    sym: bytes(symbols),
  };
}

/** Dégradés lisses de la couverture : fondu vers la pierre et voile du haut. */
export function roulotteCoverFades() {
  return { stone: bytes(fonduPierre), veil: bytes(voileHaut) };
}
