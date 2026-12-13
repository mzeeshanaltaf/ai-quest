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
  /** Examples of open-weights model families and of tools that run them. Not a ranking. */
  openModels: {
    families: ["Llama", "Mistral", "Qwen", "Gemma", "DeepSeek"],
    localRunners: ["Ollama", "LM Studio"],
    servingEngines: ["vLLM"],
    asOf: "2026-12",
  },
  /**
   * How an image is counted in tokens. The two providers shown count differently on purpose.
   * Anthropic: one token per 28×28-pixel patch, large images are scaled down first.
   * https://platform.claude.com/docs/en/build-with-claude/vision
   * Google: small images cost a flat amount, larger ones are cut into 768×768 tiles.
   * https://ai.google.dev/gemini-api/docs/tokens
   */
  imageTokens: {
    anthropic: { patchPx: 28, example: { width: 1000, height: 1000, tokens: 1296 } },
    google: { smallMaxPx: 384, tilePx: 768, tokensPerTile: 258 },
    asOf: "2026-12",
  },
  /**
   * Example model names per size tier, from each provider's own models page:
   * https://platform.claude.com/docs/en/about-claude/models/overview
   * https://developers.openai.com/api/docs/models
   * https://ai.google.dev/gemini-api/docs/models
   * Google's page doesn't label tiers; the grouping of its names here is ours.
   */
  modelTiers: {
    large: ["Claude Opus 5.5", "GPT-6.3 Astra", "Gemini 4 Carbon"],
    mid: ["Claude Sonnet 5.5", "GPT-6.2 Sol", "Gemini 4 Hydrogen"],
    small: ["Claude Haiku 5.5", "GPT-6 Luna", "Gemini 3.5 Flash-Lite"],
    asOf: "2026-12",
  },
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
