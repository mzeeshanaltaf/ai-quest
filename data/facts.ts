/**
 * Figures that change quickly. Lessons and games read them from here instead of hard-coding them.
 * `asOf` is the month the figure was last checked; re-verify before shipping new content.
 */
export const FACTS = {
  /** OpenAI's rule of thumb for English text. */
  tokenRule: { wordsPerToken: 0.75, charsPerToken: 4, asOf: "2026-12" },
  /** Rough span across current models from the major providers. Some go higher or lower. */
  contextWindow: { typicalSmall: 128_000, typicalLarge: 1_000_000, asOf: "2026-12" },
  /** A made-up but realistic price for one mid-sized model, in US dollars per million tokens. */
  examplePrice: { inputPerMillion: 3, outputPerMillion: 15, asOf: "2026-12" },
} as const;

/** `2026-12` → `December 2026`. */
export function formatAsOf(asOf: string): string {
  const [year, month] = asOf.split("-").map(Number);
  const names = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${names[month - 1]} ${year}`;
}

export function exampleCost(inputTokens: number, outputTokens: number): number {
  const { inputPerMillion, outputPerMillion } = FACTS.examplePrice;
  return (inputTokens * inputPerMillion + outputTokens * outputPerMillion) / 1_000_000;
}
