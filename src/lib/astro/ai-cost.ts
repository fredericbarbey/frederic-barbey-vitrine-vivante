/** Coût estimé d'une rédaction, en dollars, d'après les tarifs Claude (par million de jetons). */
const TARIFS: Record<string, { entree: number; sortie: number }> = {
  "claude-sonnet-5-5": { entree: 3, sortie: 15 },
  "claude-opus-5-5": { entree: 15, sortie: 75 },
  "claude-haiku-5-5": { entree: 1, sortie: 5 },
};

export function aiCostUsd(model: string, inputTokens: number, outputTokens: number): number {
  const t = TARIFS[model] ?? TARIFS["claude-sonnet-5-5"]!;
  return Math.round(((inputTokens * t.entree + outputTokens * t.sortie) / 1_000_000) * 10000) / 10000;
}
