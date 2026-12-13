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
  /**
   * Request and response field names for each provider's basic text API.
   * OpenAI: Responses API, https://developers.openai.com/api/reference/resources/responses/methods/create
   * Anthropic: Messages API, https://platform.claude.com/docs/en/api/messages/create
   * Google: generateContent, https://ai.google.dev/api/generate-content
   */
  providers: {
    openai: {
      label: "OpenAI",
      api: "Responses API",
      system: "instructions",
      messages: "input",
      maxTokens: "max_output_tokens",
      stopNormal: "status: completed",
      stopLength: "incomplete_details.reason: max_output_tokens",
      usage: "usage.input_tokens, usage.output_tokens",
      maxTemperature: 2,
    },
    anthropic: {
      label: "Anthropic",
      api: "Messages API",
      system: "system",
      messages: "messages",
      maxTokens: "max_tokens",
      stopNormal: "stop_reason: end_turn",
      stopLength: "stop_reason: max_tokens",
      usage: "usage.input_tokens, usage.output_tokens",
      maxTemperature: 1,
    },
    google: {
      label: "Google",
      api: "Gemini generateContent",
      system: "systemInstruction",
      messages: "contents",
      maxTokens: "generationConfig.maxOutputTokens",
      stopNormal: "finishReason: STOP",
      stopLength: "finishReason: MAX_TOKENS",
      usage: "usageMetadata.promptTokenCount, usageMetadata.candidatesTokenCount",
      maxTemperature: 2,
    },
    asOf: "2026-12",
  },
  /**
   * Temperature and top-p are not available everywhere. Seen in the providers' docs: Gemini 3.6 Flash
   * and newer ignore top-p and top-k, and Claude Haiku 5.5's migration guide says to remove
   * temperature, top-p and top-k. From model knowledge, not confirmed in the docs: OpenAI's reasoning
   * models have not accepted them. Lessons say this without naming models.
   */
  samplingSupport: { asOf: "2026-12" },
} as const;

export type ProviderId = "openai" | "anthropic" | "google";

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
