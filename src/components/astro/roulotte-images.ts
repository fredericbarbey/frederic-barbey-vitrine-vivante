import type { AstroConsultationType } from "@/lib/astro/consultations";
import natal from "@/assets/cabinet/natal.jpg";
import annee from "@/assets/cabinet/annee.jpg";
import couple from "@/assets/cabinet/couple.jpg";
import question from "@/assets/cabinet/question.jpg";
import tirage from "@/assets/cabinet/tirage.jpg";
import monciel from "@/assets/cabinet/monciel.jpg";
import grandjeu from "@/assets/cabinet/grandjeu.jpg";
export { default as roulotteEntree } from "@/assets/cabinet/roulotte-entree.jpg";
export { default as roulotteAttente } from "@/assets/cabinet/attente.jpg";

/** Une photo par consultation, comme un objet du cabinet. */
export const CONSULTATION_IMAGES: Record<AstroConsultationType, string> = {
  natal,
  annee,
  couple,
  question,
  tirage,
  grandjeu,
  monciel,
};
