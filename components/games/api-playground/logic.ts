/** Renders the internal request in each provider's shape, and fakes a reply to it. */
import { exampleCost, FACTS, type ProviderId } from "@/data/facts";
import type { Mission } from "./config";

export interface Turn {
  role: "user" | "assistant";
  text: string;
}

export interface ApiRequest {
  system: string;
  /** Earlier turns, sent only when `includeHistory` is on. */
  history: Turn[];
  includeHistory: boolean;
  user: string;
  maxTokens: number;
  temperature: number;
}

export const PROVIDER_IDS: ProviderId[] = ["openai", "anthropic", "google"];

const turns = (req: ApiRequest): Turn[] => [...(req.includeHistory ? req.history : []), { role: "user", text: req.user }];

/** The request body, as it would be sent. */
export function requestBody(provider: ProviderId, req: ApiRequest): Record<string, unknown> {
  const names = FACTS.providers[provider];
  const system = req.system.trim();
  // Sent only where current models still take it.
  const sampling = names.samplingNote ? {} : { temperature: req.temperature };

  if (provider === "google") {
    return {
      ...(system ? { [names.system]: { parts: [{ text: system }] } } : {}),
      [names.messages]: turns(req).map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.text }] })),
      generationConfig: { maxOutputTokens: req.maxTokens, ...sampling },
    };
  }
  return {
    model: "a-model-id",
    ...(system ? { [names.system]: system } : {}),
    [names.messages]: turns(req).map((t) => ({ role: t.role, content: t.text })),
    [names.maxTokens]: req.maxTokens,
    ...sampling,
  };
}

export interface Reply {
  text: string;
  /** Cut off by the output token limit. */
  cutOff: boolean;
  inputTokens: number;
  outputTokens: number;
  cost: number;
}

/** A rough token count: good enough for a simulation, and labelled as illustrative. */
export const estimateTokens = (text: string) => Math.ceil(text.length / FACTS.tokenRule.charsPerToken);

const BAKERY = ["Rise & Shine Bakery", "The Warm Crumb", "Flour Power", "Butter Side Up", "Knead to Know"];

function fullText(missionId: Mission["id"], req: ApiRequest, attempt: number): string {
  if (missionId === "system") {
    if (req.system.includes("pirate"))
      return "Arr, matey! Boil ye some water, drop yer tea bag in the mug, pour, and let it sit for a few minutes afore ye drink.";
    if (req.system.includes("one short sentence")) return "Steep a tea bag in freshly boiled water for a few minutes.";
    return "Boil fresh water, put a tea bag in a mug and pour the water over it. Leave it to steep for three to five minutes, remove the bag, and add milk or lemon if you like.";
  }
  if (missionId === "cutoff")
    return "A rainbow forms when sunlight enters raindrops, bends, reflects off the back of each drop and bends again on the way out. Each colour bends by a slightly different amount, so the colours spread into an arc.";
  if (missionId === "repeatable") {
    // A low temperature always lands on the same name; otherwise each send moves to another.
    return `How about “${BAKERY[req.temperature <= 0.2 ? 0 : attempt % BAKERY.length]}”?`;
  }
  return req.includeHistory
    ? "Paris has about 2 million people, and more than 10 million in the wider metropolitan area."
    : "I'm not sure what “its” refers to. Which place do you mean?";
}

/** The canned reply for this request. `attempt` counts earlier sends, for variety. */
export function simulate(missionId: Mission["id"], req: ApiRequest, attempt = 0): Reply {
  const full = fullText(missionId, req, attempt);
  const limit = req.maxTokens * FACTS.tokenRule.charsPerToken;
  const cutOff = full.length > limit;
  const text = cutOff ? full.slice(0, limit) : full;
  const sent = [req.system, ...turns(req).map((t) => t.text)].filter(Boolean);
  const inputTokens = sent.reduce((sum, t) => sum + estimateTokens(t) + 3, 0);
  const outputTokens = cutOff ? req.maxTokens : estimateTokens(text);
  return { text, cutOff, inputTokens, outputTokens, cost: exampleCost(inputTokens, outputTokens) };
}

/** The response, trimmed to the parts the lesson talks about. */
export function responseBody(provider: ProviderId, reply: Reply): Record<string, unknown> {
  const { text, cutOff, inputTokens, outputTokens } = reply;
  if (provider === "openai") {
    return {
      status: cutOff ? "incomplete" : "completed",
      ...(cutOff ? { incomplete_details: { reason: "max_output_tokens" } } : {}),
      output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text }] }],
      usage: { input_tokens: inputTokens, output_tokens: outputTokens },
    };
  }
  if (provider === "anthropic") {
    return {
      role: "assistant",
      content: [{ type: "text", text }],
      stop_reason: cutOff ? "max_tokens" : "end_turn",
      usage: { input_tokens: inputTokens, output_tokens: outputTokens },
    };
  }
  return {
    candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: cutOff ? "MAX_TOKENS" : "STOP" }],
    usageMetadata: { promptTokenCount: inputTokens, candidatesTokenCount: outputTokens },
  };
}

/** Did this send achieve the mission? `replies` holds what the same settings produced. */
export function missionPassed(missionId: Mission["id"], req: ApiRequest, replies: readonly Reply[]): boolean {
  switch (missionId) {
    case "system":
      return req.system.trim().length > 0;
    case "cutoff":
      return replies.some((r) => r.cutOff);
    case "repeatable":
      return replies.length > 1 && replies.every((r) => r.text === replies[0].text);
    case "history":
      return req.includeHistory;
  }
}

/** How many times one press of Send calls the model. */
export const sendsFor = (missionId: Mission["id"]) => (missionId === "repeatable" ? 2 : 1);
