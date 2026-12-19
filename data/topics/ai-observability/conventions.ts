/**
 * The material of lesson A9: three services that each made up their own names, the mapping to the
 * conventional ones, the eight attributes Attribute Fixer asks about and its three flawed spans. The
 * answers are checked by `lib/obs/semconv.ts` against `FACTS.genaiSemconv`. Illustrative. Import it
 * only from lazily loaded code.
 */
import { FACTS } from "@/data/facts";
import type { Mapping } from "@/lib/obs/semconv";
import type { Attributes, Span, SpanKind } from "@/lib/obs/types";

const { attributes: A, operations: OP } = FACTS.genaiSemconv;

export type AdHocSpan = Pick<Span, "name" | "kind" | "attributes" | "status"> & { service: string };

const span = (service: string, name: string, attributes: Attributes, kind: SpanKind = "client"): AdHocSpan => ({ service, name, kind, attributes, status: "unset" });

export const AD_HOC_SPANS: readonly AdHocSpan[] = [
  span("support-bot", "llm request", { "llm.model": "a-large", prompt_tokens: 812, completion_tokens: 40, "llm.vendor": "provider-a" }),
  span("search", "generate", { model_name: "a-small", tokens_in: 9400, tokens_out: 30 }),
  span("agent", "bot run", { bot: "ops-agent" }, "internal"),
  span("agent", "model step", { "ai.model.id": "a-large", in_tok: 640, out_tok: 25 }),
  span("agent", "fn call", { "fn.name": "get_order" }, "internal"),
];

/** What the Collector's transform does: renames, and sets the operation each kind of span performs. */
export const MAPPING: Mapping = {
  renames: {
    "llm.model": A.requestModel,
    model_name: A.requestModel,
    "ai.model.id": A.requestModel,
    prompt_tokens: A.inputTokens,
    tokens_in: A.inputTokens,
    in_tok: A.inputTokens,
    completion_tokens: A.outputTokens,
    tokens_out: A.outputTokens,
    out_tok: A.outputTokens,
    "llm.vendor": A.provider,
    bot: A.agentName,
    "fn.name": A.toolName,
  },
  set: {
    "llm request": { [A.operation]: OP.chat },
    generate: { [A.operation]: OP.chat, [A.provider]: "provider-a" },
    "bot run": { [A.operation]: OP.agent },
    "model step": { [A.operation]: OP.chat, [A.provider]: "provider-a" },
    "fn call": { [A.operation]: OP.tool },
  },
};

export interface NameRound {
  id: string;
  /** The service's own attribute, as it was written. */
  adHoc: string;
  value: string;
  meaning: string;
  options: readonly string[];
  answer: string;
  why: string;
}

export const NAME_ROUNDS: readonly NameRound[] = [
  { id: "model", adHoc: "llm.model", value: "a-large", meaning: "the model the service asked for", options: ["gen_ai.model", A.requestModel, "gen_ai.llm.model_name"], answer: A.requestModel, why: "The requested and the answering model each have their own name: a gateway can fall back to another one." },
  { id: "input", adHoc: "prompt_tokens", value: "812", meaning: "tokens sent to the model", options: [A.inputTokens, "gen_ai.usage.prompt_tokens", "gen_ai.tokens.input"], answer: A.inputTokens, why: "The conventions count input and output tokens, under gen_ai.usage." },
  { id: "output", adHoc: "completion_tokens", value: "40", meaning: "tokens the model wrote", options: ["gen_ai.usage.completion_tokens", "gen_ai.response.tokens", A.outputTokens], answer: A.outputTokens, why: "Output tokens pair with input tokens under gen_ai.usage." },
  { id: "tool", adHoc: "fn.name", value: "get_order", meaning: "the tool the agent ran", options: ["gen_ai.function.name", A.toolName, "gen_ai.tool"], answer: A.toolName, why: "Tools are named gen_ai.tool.name, the one attribute besides the operation that a tool span must have." },
  { id: "stop", adHoc: "stop_reason", value: "stop", meaning: "why the model stopped writing", options: [A.finishReasons, "gen_ai.response.stop_reason", "gen_ai.finish_reason"], answer: A.finishReasons, why: "It is a list, because one response can hold several choices." },
  { id: "vendor", adHoc: "llm.vendor", value: "provider-a", meaning: "whose API served the call", options: ["gen_ai.vendor", "gen_ai.system.vendor", A.provider], answer: A.provider, why: "The provider's name is required on a model call." },
  { id: "agent", adHoc: "bot", value: "ops-agent", meaning: "which agent ran", options: [A.agentName, "gen_ai.bot.name", "agent.gen_ai.name"], answer: A.agentName, why: "Agent runs are grouped by gen_ai.agent.name." },
  { id: "tenant", adHoc: "customer_org", value: "t-acme", meaning: "which of your tenants the request belongs to", options: ["gen_ai.tenant.id", "acme.tenant", "gen_ai.customer.org"], answer: "acme.tenant", why: "There is no standard name for your tenant. Put your own attributes in your own namespace, never under gen_ai, where a real name could collide with yours later." },
];

export type BrokenSpan = Pick<Span, "name" | "attributes" | "status"> & { id: string; label: string };

/** Three spans from services that have not turned message capture on. */
export const BROKEN_SPANS: readonly BrokenSpan[] = [
  {
    id: "llm",
    label: "A model call",
    name: "chat a-large",
    status: "unset",
    attributes: { [A.operation]: OP.chat, [A.provider]: "provider-a", [A.requestModel]: "a-large", [A.inputTokens]: "812", [A.outputTokens]: 40, [A.inputMessages]: "Where is my order A-10458?" },
  },
  { id: "tool", label: "A tool call", name: "execute_tool get_order", status: "unset", attributes: { [A.operation]: OP.tool, [A.toolCallId]: "call_1", "acme.tenant": "t-acme" } },
  { id: "agent", label: "An agent run", name: "invoke_agent ops-agent", status: "unset", attributes: { [A.operation]: OP.agent, [A.agentName]: "ops-agent", "gen_ai.tenant.id": "t-acme", "acme.stop_reason": "final-answer" } },
];
