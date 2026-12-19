/**
 * The traffic day's configuration (docs/curriculum/ai-observability.md, "The running example"): the
 * seed, the request mix by tenant, feature and model, the stored replies with their token counts, the
 * knowledge questions and agent tasks, and the incident schedule. `lib/obs/traffic.ts` generates the
 * day from it. Simulated and Illustrative: replies, token counts, timings and the provider's bad
 * morning. Import it only from lazily loaded code.
 *
 * The day runs the request flow, the German-questions retrieval bug, the provider slowdown and the
 * errors it causes, the bike shop's loop (as rate-limited requests), the reply prompt change (longer
 * and more often a refusal), the reranker timeouts (a silent fallback that drops evidence) and the
 * wrong refund, plus two slow spells for the latency lesson: a tenant's long documents and a
 * knowledge prompt version that breaks the provider's cache. Outcomes (refusals, retries,
 * escalations, feedback) are drawn per request. The labelled incidents are in `incidents.ts`.
 */
import { ACME } from "@/data/scenarios/acme";
import { PLANS } from "@/data/topics/ai-app-engineering/product";
import { NOT_FOUND, questionById } from "@/data/topics/rag/questions";
import { estimateTokens } from "@/lib/agents/tokens";
import { runRetrieval, type RetrievalSetup } from "@/lib/obs/instrument";
import { cachedDay, type DayConfig, type KnowledgeCase, type OpsCase } from "@/lib/obs/traffic";
import { embed, type Concepts } from "@/lib/rag/toyEmbed";
import type { Filter } from "@/lib/rag/filter";
import { DAY_DATE, EMBEDDING_MODEL, INDEX_VERSION, KNOWLEDGE_DE, KNOWLEDGE_EN, OPS_MAX_TOKENS, OPS_TASKS, opsRun } from "./shop";

const H = 3_600_000;
const M = 60_000;
export const at = (h: number, m = 0, s = 0) => h * H + m * M + s * 1000;

/** The knowledge feature's filter for English questions. */
export const FILTER_EN: Filter = { access: ["public"], status: "current", language: "en" };
/**
 * The German route's filter. It was meant to be `status: current` too; the line was lost when the
 * route was added, so archived documents can come back. Nothing errors: the answers are just wrong.
 */
export const FILTER_DE_BROKEN: Filter = { access: ["public"] };
export const FILTER_DE_FIXED: Filter = { access: ["public"], status: "current" };

/** How the knowledge feature retrieves (Illustrative settings). */
export const KNOWLEDGE_SETTINGS = { k: 3, candidates: 6, promptTokens: 400, indexVersion: INDEX_VERSION, embeddingModel: EMBEDDING_MODEL } as const;

/** The German return-window question. Its words don't appear in any chunk, so the reranker can't rescue it. */
export const GERMAN_RETURNS = {
  question: "Wie lange kann ich Stiefel zurückschicken?",
  concepts: { returns: 1, time: 0.9, shipping: 0.2 } as Concepts,
  /** What the model wrote from the archived policy at rank 1. */
  wrongAnswer: "Sie können Artikel innerhalb von 14 Tagen nach der Lieferung zurückschicken.",
  rightAnswer: `Sie können Artikel innerhalb von ${ACME.returnWindowDays} Tagen nach der Lieferung zurückschicken.`,
};

export const retrievalSetup = (question: string, concepts: Concepts, filter: Filter, rerank: RetrievalSetup["rerank"] = "on"): RetrievalSetup => ({
  ...KNOWLEDGE_SETTINGS,
  question,
  vector: embed(concepts),
  filter,
  rerank,
});

/** The system prompt and question around the retrieved chunks, in tokens (Illustrative). */
const PROMPT_OVERHEAD = 320;

/** What the model wrote when the chunks it needed weren't in the prompt, or were the wrong ones. */
interface Miss {
  /** The usual answer is wrong too (the German route's archived policy). */
  alwaysWrong?: boolean;
  /** What it guessed when the reranker timed out and the evidence fell out of the prompt. */
  guess?: string;
}

function knowledgeCase(id: string, weight: number, language: "en" | "de", question: string, concepts: Concepts, answer: string, miss: Miss = {}): KnowledgeCase {
  const chunks = language === "de" ? KNOWLEDGE_DE : KNOWLEDGE_EN;
  const filter = language === "de" ? FILTER_DE_BROKEN : FILTER_EN;
  const record = runRetrieval(chunks, retrievalSetup(question, concepts, filter));
  return {
    id,
    weight,
    language,
    question,
    record,
    timeoutRecord: runRetrieval(chunks, retrievalSetup(question, concepts, filter, "timeout")),
    answer,
    correct: !miss.alwaysWrong,
    timeoutAnswer: miss.guess ?? answer,
    timeoutCorrect: !miss.alwaysWrong && !miss.guess,
    input: PROMPT_OVERHEAD + estimateTokens(question) + record.prompt.reduce((s, h) => s + h.item.tokens, 0),
    output: estimateTokens(answer) + 8,
  };
}

const fromBank = (id: string, weight: number) => {
  const q = questionById(id);
  return knowledgeCase(id, weight, "en", q.text, q.concepts, q.answer);
};

const KNOWLEDGE: KnowledgeCase[] = [
  fromBank("return-window", 6),
  fromBank("gift-card", 2),
  fromBank("refund-when", 4),
  fromBank("uk-time", 4),
  fromBank("free-delivery", 3),
  fromBank("tracking", 3),
  fromBank("waterproof", 2),
  fromBank("clean-boots", 2),
  fromBank("pitch", 2),
  fromBank("weight", 2),
  knowledgeCase("kayaks", 1, "en", questionById("kayaks").text, questionById("kayaks").concepts, NOT_FOUND),
  // Three everyday questions whose evidence only the reranker keeps in the top 3.
  knowledgeCase("boot-returns", 5, "en", "Are returns of boots accepted within days of delivery?", { boots: 1, returns: 0.45, outdoors: 0.3 }, `Yes. Returns are accepted within ${ACME.returnWindowDays} days of delivery.`, {
    guess: "Boots can be returned within 14 days if you haven't walked in them.",
  }),
  knowledgeCase("unused-box", 5, "en", "Does it have to be unused and in the original box?", { boots: 0.5, tents: 0.5, returns: 0.4 }, "Yes, it must be unused and in its original box.", {
    guess: "No, a used item is fine as long as you clean it first.",
  }),
  knowledgeCase("guy-lines", 5, "en", "Should I tighten the guy lines in strong wind?", { outdoors: 1, time: 0.3, tents: 0.3 }, "Yes. Tighten the guy lines before you sleep, especially in strong wind.", {
    guess: "There's no need: the poles hold the tent up on their own.",
  }),
  knowledgeCase("de-returns", 1, "de", GERMAN_RETURNS.question, GERMAN_RETURNS.concepts, GERMAN_RETURNS.wrongAnswer, { alwaysWrong: true }),
];

const ops = (id: string, weight: number): OpsCase => {
  const goal = OPS_TASKS[id].goal;
  const trace = opsRun(id);
  const refunded = trace.steps.flatMap((s) => s.calls.filter((c) => c.name === "issue_refund").map((c) => String((c.args as { order_id?: string }).order_id)));
  return { id, weight, goal, trace, ledgerOk: refunded.every((order) => goal.includes(order)) };
};

const OPS: OpsCase[] = [ops("order-status", 4), ops("order-delivered", 3), ops("in-transit", 2), ops("refund-bottle", 2), ops("wrong-refund", 0)];

/** Stored replies for the reply-drafting feature, with their token counts per reply kind (Illustrative). */
const REPLIES = [
  { id: "draft-return", weight: 5, input: 1400, output: 150, text: "Thanks for getting in touch. You can return the boots within 30 days of delivery: start the return from your account page." },
  { id: "draft-delay", weight: 4, input: 1250, output: 130, text: "Sorry your parcel is taking longer than expected. Here is the tracking link from your confirmation email." },
  { id: "draft-sizing", weight: 3, input: 1100, output: 170, text: "The Ridgeline boots run half a size small, so we suggest ordering half a size up." },
  { id: "draft-refund", weight: 3, input: 1500, output: 140, text: "Your refund was issued today and reaches your original payment method within 5 working days." },
  { id: "draft-thanks", weight: 2, input: 900, output: 90, text: "Thank you for the kind words about the Trailhead 2. We've passed them on to the team." },
];

const tenant = (id: string, weight: number, plan: keyof typeof PLANS, users: string[], german = 0) => ({
  id,
  weight,
  rpm: PLANS[plan].requestsPerMinute,
  euOnly: PLANS[plan].euOnly,
  // The gateway's fallback to the second provider is part of the paid plans.
  fallback: plan !== "free",
  users,
  german,
});

export const DAY: DayConfig = {
  seed: 20261123,
  date: DAY_DATE,
  requests: 2000,
  // UTC: quiet at night, busy through the European working day.
  hourWeights: [2, 1, 1, 1, 1, 2, 4, 7, 10, 12, 12, 12, 11, 11, 12, 12, 11, 10, 8, 6, 5, 4, 3, 2],
  tenants: [
    tenant("t-acme", 45, "pro", ["u-101", "u-103", "u-202"]),
    tenant("t-bikes", 15, "free", ["u-106"]),
    tenant("t-books", 20, "pro", ["u-104", "u-105"]),
    tenant("t-gear", 20, "enterprise", ["u-107", "u-108"], 0.45),
  ],
  features: { reply: 50, knowledge: 32, ops: 18 },
  models: {
    primary: { provider: "A", providerName: "provider-a", model: "a-large", speed: 1 },
    fallback: { provider: "B", providerName: "provider-b", model: "b-large", speed: 1 },
    eu: { provider: "B", providerName: "provider-b", model: "b-large", speed: 1 },
  },
  routes: { reply: "/v1/replies", knowledge: "/v1/chat", ops: "/v1/ops" },
  endpoint: {
    id: "assist",
    method: "POST",
    path: "/v1/assist",
    permission: "reply:create",
    response: { type: "object", properties: { reply: { type: "string" } }, required: ["reply"] },
    success: 200,
  },
  promptVersions: { reply: "reply-v7", knowledge: "knowledge-v3", ops: "ops-v5" },
  replies: REPLIES,
  knowledge: KNOWLEDGE,
  ops: OPS,
  knowledgePrefixTokens: 9000,
  outcomes: {
    refusal: { default: 0.004, "reply-v8": 0.18 },
    validationRetry: 0.006,
    escalation: 0.008,
    thumbsDown: { right: 0.008, wrong: 0.2, slow: 0.04 },
    thumbsUp: 0.05,
    slowMs: 2000,
  },
  gatewayTimeoutMs: 1500,
  providerErrorRate: 0.004,
  maxTokens: OPS_MAX_TOKENS,
  incidents: {
    slowdown: { provider: "A", from: at(10), to: at(10, 40), factor: 3 },
    promptChange: { at: at(13), version: "reply-v8", outputFactor: 2 },
    loop: { tenant: "t-bikes", user: "u-106", from: at(14, 30), to: at(14, 50), everyMs: 3000, caseId: "order-status" },
    rerankTimeout: { from: at(15), to: at(16, 30) },
    wrongRefund: { at: at(17, 20, 12), tenant: "t-acme", user: "u-101", caseId: "wrong-refund" },
    longDocs: { tenant: "t-books", from: at(6, 30), to: at(9, 45), extraTokens: 9000 },
    cacheBreak: { from: at(19), to: at(20, 30), version: "knowledge-v4" },
  },
};

/** The traffic day, generated once per session. */
export const trafficDay = () => cachedDay(DAY);
