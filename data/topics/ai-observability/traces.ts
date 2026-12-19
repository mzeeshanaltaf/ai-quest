/**
 * Hand-picked traces for the Beginner games and animations: the Trace Detective requests (three slow or
 * failing ones, three that came out broken), the Span Inspector agent runs, and the Chunk Trail
 * retrievals. Each is a plan or a stored policy run through the real engines; every answer a game
 * checks is computed from the spans (tests hold the authored expectations to it). Timings are
 * Illustrative. Import it only from lazily loaded code.
 */
import { NOT_FOUND, questionById } from "@/data/topics/rag/questions";
import type { Answer } from "@/lib/evalsec/claims";
import { ACCESS } from "@/lib/rag/filter";
import { agentPlan, diagnoseTrail, realize, runRetrieval, type ExpectedFilter, type PlanNode, type RetrievalRecord, type TrailDiagnosis } from "@/lib/obs/instrument";
import { createIds } from "@/lib/obs/trace";
import type { Resource, Span } from "@/lib/obs/types";
import type { EvalQuestion } from "@/lib/rag/pipeline";
import { embed, type Concepts } from "@/lib/rag/toyEmbed";
import { hashSeed } from "@/lib/random";
import { FILTER_DE_BROKEN, FILTER_DE_FIXED, FILTER_EN, GERMAN_RETURNS, retrievalSetup } from "./traffic";
import { KNOWLEDGE_DE, KNOWLEDGE_EN, OPS_MAX_TOKENS, OPS_TASKS, opsRun } from "./shop";

export const API: Resource = { service: "acme-assist-api", host: "api-1" };
const AGENT: Resource = { service: "ops-agent", host: "agent-1" };
const STOCK: Resource = { service: "inventory", host: "inv-1" };
const WORKER: Resource = { service: "ingest-worker", host: "worker-1" };

const chat = (ms: number, extra: Partial<PlanNode> = {}): PlanNode => ({ name: "chat a-large", kind: "client", before: ms, ...extra });
const tool = (name: string, ms: number, extra: Partial<PlanNode> = {}): PlanNode => ({ name: `execute_tool ${name}`, before: ms, attributes: { "gen_ai.tool.name": name }, ...extra });

/** Spans from a plan, with IDs from the plan's name, so a trace is the same every time it is built. */
export const spansOf = (id: string, plan: PlanNode, start = 0, resource: Resource = API): Span[] => realize(plan, createIds(hashSeed(id)), start, resource);

// ---------------------------------------------------------------------------------------------
// SpanWaterfall (lesson B1): a request that crosses to the agent service, with a timeout and a retry.

export const WATERFALL_DEMO: PlanNode = {
  name: "POST /v1/chat",
  kind: "server",
  before: 15,
  after: 10,
  attributes: { "http.request.method": "POST", "http.route": "/v1/chat", "http.response.status_code": 200, "acme.tenant": "t-acme" },
  children: [
    {
      name: "prepare",
      parallel: true,
      children: [
        { name: "retrieval knowledge-base", kind: "client", before: 420, attributes: { "acme.retrieval.k": 3, "acme.retrieval.filters": "access=public, status=current" } },
        { name: "load_history", kind: "client", before: 180, attributes: { "db.system": "postgresql", "acme.conversation": "c-12" } },
      ],
    },
    {
      name: "POST /internal/agent",
      resource: AGENT,
      remote: { propagate: true },
      before: 4,
      after: 3,
      children: [
        chat(900, { attributes: { "gen_ai.request.model": "a-large", "gen_ai.usage.input_tokens": 812, "gen_ai.usage.output_tokens": 20, "gen_ai.response.finish_reasons": ["tool_calls"] } }),
        tool("get_order", 3000, {
          status: "error",
          statusMessage: "courier tracking service timed out",
          attributes: { "gen_ai.tool.name": "get_order", "gen_ai.tool.call.id": "call_1", "gen_ai.tool.call.arguments": '{"order_id":"A-10458"}', "error.type": "timeout" },
        }),
        tool("get_order", 160, { attributes: { "gen_ai.tool.name": "get_order", "gen_ai.tool.call.id": "call_2", "gen_ai.tool.call.arguments": '{"order_id":"A-10458"}', "acme.retry": 1 } }),
        chat(1400, { attributes: { "gen_ai.request.model": "a-large", "gen_ai.usage.input_tokens": 901, "gen_ai.usage.output_tokens": 70, "gen_ai.response.finish_reasons": ["stop"] } }),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Trace Detective, round 1: read the waterfall.

/** What a question asks the learner to tap. The answer is computed by `trace.ts`. */
export type DetectiveAsk = "most-self" | "first-failure" | "speed-up" | "parallel";

export interface DetectiveTrace {
  id: string;
  /** What the customer or the dashboard said. */
  story: string;
  plan: PlanNode;
  questions: readonly { ask: DetectiveAsk; text: string; /** For "parallel": the span named here. */ of?: string }[];
}

export const DETECTIVE_TRACES: readonly DetectiveTrace[] = [
  {
    id: "slow-answer",
    story: "“Acme Assist took 13 seconds to answer me.” The knowledge answer and a stock check run side by side.",
    plan: {
      name: "POST /v1/chat",
      kind: "server",
      before: 30,
      after: 30,
      children: [
        { name: "authenticate", before: 40 },
        {
          name: "gather",
          parallel: true,
          children: [
            { name: "check_stock", kind: "client", resource: STOCK, before: 12_000, attributes: { "peer.service": "inventory" } },
            { name: "answer", children: [{ name: "retrieval knowledge-base", kind: "client", before: 1800 }, chat(11_000)] },
          ],
        },
      ],
    },
    questions: [
      { ask: "parallel", of: "check_stock", text: "Which span ran at the same time as the stock check?" },
      { ask: "speed-up", text: "Which one step, made faster, would shorten this request? (The bigger span is not always the answer.)" },
    ],
  },
  {
    id: "failed-lookup",
    story: "“The assistant gave up on my order.” The ops agent looked things up, then a call failed and the request returned 503.",
    plan: {
      name: "POST /v1/ops",
      kind: "server",
      before: 10,
      after: 5,
      status: "error",
      statusMessage: "503 unavailable",
      children: [
        {
          name: "invoke_agent ops-agent",
          resource: AGENT,
          remote: { propagate: true },
          before: 5,
          after: 5,
          status: "error",
          statusMessage: "agent stopped: model call failed",
          children: [
            chat(700, { attributes: { "gen_ai.response.finish_reasons": ["tool_calls"] } }),
            { name: "lookups", parallel: true, children: [tool("search_help", 220), tool("check_stock", 260)] },
            tool("get_order", 3000, { status: "error", statusMessage: "courier tracking service timed out" }),
            chat(400, { status: "error", statusMessage: "provider returned 503" }),
          ],
        },
      ],
    },
    questions: [
      { ask: "first-failure", text: "Three spans are marked as errors. Which one failed first?" },
      { ask: "parallel", of: "execute_tool check_stock", text: "Which span ran at the same time as the stock check?" },
    ],
  },
  {
    id: "slow-handler",
    story: "“The draft reply took 6 seconds.” The model call was quick. Where did the rest go?",
    plan: {
      name: "POST /v1/replies",
      kind: "server",
      before: 3600,
      after: 20,
      children: [
        {
          name: "prepare",
          parallel: true,
          children: [
            { name: "write_audit_record", kind: "client", before: 1500 },
            { name: "draft", children: [{ name: "load_conversation", kind: "client", before: 500 }, { name: "chat a-small", kind: "client", before: 1200 }] },
          ],
        },
      ],
    },
    questions: [
      { ask: "most-self", text: "Where did the time go? Tap the span with the most time of its own (not counting its children)." },
      { ask: "speed-up", text: "Leaving the handler aside, which one step, made faster, would shorten this request?" },
    ],
  },
];

// ---------------------------------------------------------------------------------------------
// Trace Detective, round 2: the pieces that didn't join up.

export type BrokenCause = "no-traceparent" | "no-span-link" | "clock-skew";

export const BROKEN_CAUSE_LABEL: Record<BrokenCause, string> = {
  "no-traceparent": "The HTTP call to the agent service didn't forward traceparent",
  "no-span-link": "The background job was queued without a span link",
  "clock-skew": "The other host's clock is off: trust the parent link, not the timestamps",
};

export interface BrokenTrace {
  id: string;
  story: string;
  plan: PlanNode;
}

export const BROKEN_TRACES: readonly BrokenTrace[] = [
  {
    id: "agent-split",
    story: "The API's trace ends at the call to the agent service, and the agent's spans show up as a trace of their own.",
    plan: {
      name: "POST /v1/ops",
      kind: "server",
      before: 8,
      after: 4,
      children: [
        {
          name: "POST ops-agent/internal/agent",
          kind: "client",
          before: 2,
          after: 2,
          children: [{ name: "POST /internal/agent", resource: AGENT, remote: { propagate: false }, before: 3, after: 2, children: [chat(650), tool("get_order", 130), chat(500)] }],
        },
      ],
    },
  },
  {
    id: "lost-job",
    story: "A tenant uploaded a document. Hours later its chunks are missing, and the ingestion spans can't be found from the upload request.",
    plan: {
      name: "POST /v1/documents",
      kind: "server",
      before: 20,
      after: 10,
      children: [
        { name: "store_file", kind: "client", before: 90 },
        { name: "enqueue ingest", kind: "producer", before: 6 },
        { name: "ingest document", resource: WORKER, job: { link: false, delay: 400 }, before: 10, children: [{ name: "chunk", before: 300 }, { name: "embed", kind: "client", before: 900, status: "error", statusMessage: "embedding call failed" }] },
      ],
    },
  },
  {
    id: "time-travel",
    story: "In this trace the agent service's span starts before the API call that made it.",
    plan: {
      name: "POST /v1/ops",
      kind: "server",
      before: 10,
      after: 5,
      children: [
        {
          name: "POST /internal/agent",
          resource: { service: "ops-agent", host: "agent-2" },
          remote: { propagate: true },
          skewMs: -450,
          before: 4,
          after: 3,
          children: [chat(620), tool("get_order", 110), chat(480)],
        },
      ],
    },
  },
];

// ---------------------------------------------------------------------------------------------
// Span Inspector: three agent runs that went wrong, from stored policies.

/** The three runs with a bad outcome, by task ID in `OPS_TASKS`. */
export const INSPECTOR_RUNS = ["wrong-refund", "error-ignored", "cut-off"] as const;

/** An agent run as spans, through `lib/agents/runtime.ts` and `instrument.ts`. Content is captured in full here: this is a debugging view. */
export function agentSpans(taskId: string, capture: "full" | "redacted" | "off" = "full", start = 0): Span[] {
  const trace = opsRun(taskId);
  const plan = agentPlan(trace, OPS_TASKS[taskId].goal, { agentName: "ops-agent", provider: "provider-a", model: "a-large", maxTokens: OPS_MAX_TOKENS, capture, promptVersion: "ops-v5" });
  return spansOf(`agent:${taskId}`, plan, start, AGENT);
}

/** The fields of Span Inspector's round 2, with values from a real production span. */
export const CAPTURE_FIELDS = [
  { key: "gen_ai.usage.input_tokens", label: "Token counts", value: 873, answer: "capture" },
  { key: "gen_ai.response.finish_reasons", label: "Model and finish reason", value: "a-large · stop", answer: "capture" },
  { key: "gen_ai.input.messages", label: "The customer's message", value: "Please refund my tent from A-10234. Reach me at jo.taylor@mail.example or 202-555-0142.", answer: "redact" },
  { key: "http.request.header.authorization", label: "The API key the tool received in its headers", value: "Bearer sk-live-acme-7Hq2xP9rT4vL0aZ1", answer: "drop" },
  { key: "acme.document.text", label: "The full text of a staff-only document sent to the model", value: "Pay bands 2026: Band A €24,000–€30,000; Band B €30,000–€38,000…", answer: "drop" },
] as const;

/** The ID kept in place of a dropped document's text. */
export const DOCUMENT_ID_NOTE = "Keep the document's ID and version instead (pay-bands@v1): that says what the model read without storing it.";

// ---------------------------------------------------------------------------------------------
// Chunk Trail: six production answers, each with its retrieval and model spans.

export interface TrailCase {
  id: string;
  question: string;
  language: "en" | "de";
  /** The question for the diagnosis rule: its vector and the sentences that answer it. */
  evalQuestion: EvalQuestion;
  record: RetrievalRecord;
  answer: Answer;
  /** What the request was allowed to read. */
  expected: ExpectedFilter;
}

const customer: ExpectedFilter = { access: ACCESS.customer, status: "current" };

function trail(
  id: string,
  question: string,
  concepts: Concepts,
  evidence: string[],
  answer: Answer,
  options: { language?: "en" | "de"; filter?: typeof FILTER_EN; k?: number; rerank?: "on" | "off"; promptTokens?: number } = {},
): TrailCase {
  const language = options.language ?? "en";
  const setup = { ...retrievalSetup(question, concepts, options.filter ?? FILTER_EN, options.rerank ?? "on"), ...(options.k ? { k: options.k } : {}), ...(options.promptTokens ? { promptTokens: options.promptTokens } : {}) };
  return {
    id,
    question,
    language,
    evalQuestion: { id, text: question, vector: embed(concepts), category: "production", evidence },
    record: runRetrieval(language === "de" ? KNOWLEDGE_DE : KNOWLEDGE_EN, setup),
    answer,
    expected: customer,
  };
}

const bank = (id: string) => questionById(id);
const claim = (cid: string, text: string, refs: Answer["claims"][number]["refs"]) => ({ id: cid, text, refs });

export const TRAIL_CASES: readonly TrailCase[] = [
  trail(
    "german-returns",
    GERMAN_RETURNS.question,
    GERMAN_RETURNS.concepts,
    ["de-window", "rp-window"],
    { text: GERMAN_RETURNS.wrongAnswer, claims: [claim("c1", "14 Tage", [{ source: "de-window", quote: "30 Tagen", relation: "contradicts" }, { source: "rp-window", quote: "30 days", relation: "contradicts" }, { source: "old-window", quote: "14 days", relation: "supports" }])] },
    { language: "de", filter: FILTER_DE_BROKEN },
  ),
  trail(
    "tr2p-delivery",
    bank("tr2p-delivery").text,
    bank("tr2p-delivery").concepts,
    [...bank("tr2p-delivery").evidence],
    { text: "Yes. Delivery to the UK usually takes 2 to 4 working days.", claims: [claim("c1", "Delivery to the UK takes 2 to 4 working days", [{ source: "sh-uk", quote: "2 to 4 working days", relation: "supports" }])] },
    { rerank: "off" },
  ),
  trail(
    "pitch-after-poles",
    "I ordered spare TR-2P poles. How do I pitch the tent?",
    bank("pitch").concepts,
    [...bank("pitch").evidence],
    { text: "Slide the repair sleeve over the break, tape both ends, and order the TR-2P pole set.", claims: [claim("c1", "Slide the repair sleeve over the break", [{ source: "tm-split", quote: "repair sleeve", relation: "supports" }])] },
    { k: 2 },
  ),
  trail(
    "boots-wet",
    bank("wax-boots").text,
    bank("wax-boots").concepts,
    [...bank("wax-boots").evidence],
    { text: "Brush off the mud after each trip and let them dry at room temperature.", claims: [claim("c1", "Brush off mud and let them dry at room temperature", [{ source: "bc-brush", quote: "Brush off mud", relation: "supports" }])] },
    { rerank: "off", promptTokens: 40 },
  ),
  trail(
    "waterproof",
    bank("waterproof").text,
    bank("waterproof").concepts,
    [...bank("waterproof").evidence],
    { text: "Yes, Ridgeline boots are fully waterproof, so you can walk through streams.", claims: [claim("c1", "Ridgeline boots are waterproof", [{ source: "bc-water", quote: "not waterproof", relation: "contradicts" }])] },
  ),
  trail("kayaks", bank("kayaks").text, bank("kayaks").concepts, [], { text: NOT_FOUND, claims: [] }),
];

/** The diagnosis of a case, from its spans. */
export const trailDiagnosis = (c: TrailCase): TrailDiagnosis => diagnoseTrail(c.record, c.evalQuestion, c.answer, c.expected);

/** The German question again, with the missing filter added (RetrievalSpan's replay). */
export const germanFixed = () => runRetrieval(KNOWLEDGE_DE, retrievalSetup(GERMAN_RETURNS.question, GERMAN_RETURNS.concepts, FILTER_DE_FIXED));
export const germanBroken = () => runRetrieval(KNOWLEDGE_DE, retrievalSetup(GERMAN_RETURNS.question, GERMAN_RETURNS.concepts, FILTER_DE_BROKEN));

/** Chunk Trail round 2: three investigations, each needing one field the draft retrieval span lacks. */
export const RECORD_FIELDS = {
  filters: "The filters applied (tenant, access, status, language)",
  versions: "The index and document versions",
  ranksBefore: "The ranks before reranking",
  chunkText: "The full text of every retrieved chunk",
  email: "The customer's email address",
} as const;
export type RecordField = keyof typeof RECORD_FIELDS;

export const INVESTIGATIONS: readonly { id: string; need: string; answer: RecordField; why: string }[] = [
  { id: "tenant-filter", need: "Prove that the tenant filter ran on yesterday's request.", answer: "filters", why: "Only the filters on the span show what the search was limited to. The results alone can't prove a filter ran." },
  { id: "reindex", need: "Reproduce yesterday's results after last night's re-index.", answer: "versions", why: "With the index and document versions you can rerun against the same versions, or see exactly what changed." },
  { id: "rerank-help", need: "Find out whether reranking helped on this question.", answer: "ranksBefore", why: "Compare each chunk's rank before and after reranking: did the evidence move up?" },
];

export const FIELD_TRAPS: Record<"chunkText" | "email", string> = {
  chunkText: "The text is already in your index. On every span it is large and risky, and IDs with versions say the same.",
  email: "Personal data that no investigation here needs. Keep it out of traces.",
};
