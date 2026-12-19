/**
 * Instrumentation (lessons B1–B3): turns runs of the earlier engines into spans. A run is first
 * described as a plan (each step's own work and its children, in sequence or side by side), then
 * `realize` puts the plan on the clock and gives every span its IDs. Timings come from
 * `lib/latency.ts` with seeded jitter and are Illustrative; what happened in each step (the tool
 * results, the retrieval ranks, the status codes) is computed by the engine that ran it.
 *
 * Attribute names for model, tool, agent and retrieval spans are OpenTelemetry's GenAI conventions,
 * read from `FACTS.genaiSemconv`. What the conventions have no name for is in the app's own namespace
 * (`acme.*`), retrieval's filters, versions and ranks among them.
 */
import { FACTS } from "@/data/facts";
import type { PipelineRun } from "../appeng/api";
import type { Trace as AgentTrace } from "../agents/types";
import type { TeamRun } from "../agents/handoffs";
import { estimateTokens } from "../agents/tokens";
import { redact } from "../evalsec/guardrails";
import { timing } from "../latency";
import type { Rng } from "../random";
import { matches, type Filter } from "../rag/filter";
import { judgeResults, type EvalQuestion } from "../rag/pipeline";
import { rerank } from "../rag/rerank";
import { search, type Hit } from "../rag/search";
import type { Access, Chunk, DocMeta } from "../rag/types";
import { diagnose, generation } from "../evalsec/ragEval";
import type { Answer } from "../evalsec/claims";
import { encodeTraceparent, parseTraceparent, type IdGenerator } from "./trace";
import type { Attributes, AttrValue, Resource, Span, SpanKind, SpanStatus } from "./types";

const A = FACTS.genaiSemconv.attributes;
const OP = FACTS.genaiSemconv.operations;

// ---------------------------------------------------------------------------------------------
// Plans and the clock

export interface PlanEvent {
  name: string;
  /** Milliseconds after the span starts. */
  at: number;
  attributes?: Attributes;
}

export interface PlanNode {
  name: string;
  kind?: SpanKind;
  /** Inherited from the parent when left out. */
  resource?: Resource;
  /** Milliseconds of the span's own work before its children start, and after they end. */
  before?: number;
  after?: number;
  children?: PlanNode[];
  /** The children run side by side; otherwise one after another. */
  parallel?: boolean;
  status?: SpanStatus;
  statusMessage?: string;
  attributes?: Attributes;
  events?: PlanEvent[];
  /**
   * This node is the first span in another service, reached over HTTP. With `propagate` the caller's
   * context travels in a `traceparent` header and the span joins the trace; without it the service
   * starts a trace of its own.
   */
  remote?: { propagate: boolean };
  /** A background job queued by the parent: its own trace, starting `delay` ms after the parent's work. */
  job?: { link: boolean; delay: number };
  /** Shift this subtree's timestamps: a host whose clock is off. */
  skewMs?: number;
  /** The span never ended. */
  unended?: boolean;
}

/** How long a plan node takes, children included. A background job doesn't count. */
export function planDuration(node: PlanNode): number {
  const kids = (node.children ?? []).filter((c) => !c.job).map(planDuration);
  const inner = kids.length ? (node.parallel ? Math.max(...kids) : kids.reduce((a, b) => a + b, 0)) : 0;
  return (node.before ?? 0) + inner + (node.after ?? 0);
}

interface Context {
  traceId: string;
  parentSpanId: string | null;
  resource: Resource;
  skew: number;
}

/** Puts a plan on the clock, starting at `start` (ms since midnight), and returns every span it makes. */
export function realize(plan: PlanNode, ids: IdGenerator, start: number, resource: Resource, traceId = ids.traceId()): Span[] {
  const spans: Span[] = [];
  const place = (node: PlanNode, at: number, ctx: Context) => {
    let { traceId: tid, parentSpanId: parent } = ctx;
    let links: Span["links"] = [];
    if (node.remote) {
      if (node.remote.propagate && parent) {
        // The header is written by the caller and read by the service: the same code path a real one takes.
        const parsed = parseTraceparent(encodeTraceparent({ traceId: tid, spanId: parent, sampled: true }));
        if (parsed.ok) ({ traceId: tid, spanId: parent } = parsed.context);
      } else {
        tid = ids.traceId();
        parent = null;
      }
    }
    if (node.job) {
      if (node.job.link && parent) links = [{ traceId: tid, spanId: parent }];
      tid = ids.traceId();
      parent = null;
    }
    const spanId = ids.spanId();
    const skew = ctx.skew + (node.skewMs ?? 0);
    const total = planDuration(node);
    const own = node.resource ?? ctx.resource;
    spans.push({
      traceId: tid,
      spanId,
      parentSpanId: parent,
      name: node.name,
      kind: node.kind ?? (node.remote ? "server" : node.job ? "consumer" : "internal"),
      start: at + skew,
      end: node.unended ? null : at + total + skew,
      status: node.status ?? "unset",
      ...(node.statusMessage ? { statusMessage: node.statusMessage } : {}),
      attributes: node.attributes ?? {},
      events: (node.events ?? []).map((e) => ({ name: e.name, time: at + e.at + skew, ...(e.attributes ? { attributes: e.attributes } : {}) })),
      links,
      resource: own,
    });
    let cursor = at + (node.before ?? 0);
    for (const child of node.children ?? []) {
      const childCtx = { traceId: tid, parentSpanId: spanId, resource: own, skew };
      if (child.job) {
        place(child, cursor + child.job.delay, childCtx);
        continue;
      }
      place(child, cursor, childCtx);
      if (!node.parallel) cursor += planDuration(child);
    }
  };
  place(plan, start, { traceId, parentSpanId: null, resource, skew: 0 });
  return spans;
}

/** `ms` give or take `spread` (a share), from a seeded generator. */
export const jitter = (rng: Rng, ms: number, spread = 0.15) => Math.max(1, Math.round(ms * (1 + (rng() * 2 - 1) * spread)));

// ---------------------------------------------------------------------------------------------
// Content capture

/** What a span keeps of prompts, replies and tool arguments. */
export type CapturePolicy = "full" | "redacted" | "off";

/** The text as stored under a policy: as is, with personal data masked, or not at all. */
export function captureText(text: string, policy: CapturePolicy): string | undefined {
  if (policy === "off") return undefined;
  return policy === "redacted" ? redact(text) : text;
}

/** What to do with one field of a span. */
export type FieldPolicy = "capture" | "redact" | "drop";

export interface SpanField {
  key: string;
  value: AttrValue;
}

/** The attributes a span stores when each field is captured, redacted or dropped. */
export function storeFields(fields: readonly SpanField[], policy: Readonly<Record<string, FieldPolicy>>): Record<string, AttrValue> {
  const out: Record<string, AttrValue> = {};
  for (const { key, value } of fields) {
    const p = policy[key] ?? "capture";
    if (p === "drop") continue;
    out[key] = p === "redact" && typeof value === "string" ? redact(value) : value;
  }
  return out;
}

const put = (attrs: Record<string, AttrValue>, key: string, value: AttrValue | undefined) => {
  if (value !== undefined) attrs[key] = value;
};

// ---------------------------------------------------------------------------------------------
// Model calls

export type FinishReason = "stop" | "tool_calls" | "length";

export interface LlmCall {
  provider: string;
  model: string;
  /** The model that answered, when it differs (a gateway's fallback, a dated snapshot). */
  responseModel?: string;
  input: number;
  /** Input tokens read from the provider's cache: part of `input`, and not re-read. */
  cached?: number;
  output: number;
  finishReason: FinishReason;
  maxTokens?: number;
  temperature?: number;
  promptVersion?: string;
  /** The model writes this many times faster than the large model (from `lib/appeng/modelRouter.ts`). */
  speed?: number;
  /** Multiplies the time to first token: a provider having a slow day. */
  slowdown?: number;
  messages?: { input?: string; output?: string };
  capture?: CapturePolicy;
  conversationId?: string;
  status?: SpanStatus;
  statusMessage?: string;
  /** What kind of failure, for `error.type`. */
  errorType?: string;
}

/** Time to first token and total, in ms, for one call (Illustrative: `lib/latency.ts` plus jitter). */
export function llmTiming(call: Pick<LlmCall, "input" | "output" | "speed" | "slowdown">, rng?: Rng): { ttft: number; total: number } {
  const t = timing({ input: call.input, output: call.output });
  const decode = (t.total - t.firstToken) / (call.speed ?? 1);
  const ttft = t.firstToken * (call.slowdown ?? 1) * 1000;
  const total = ttft + decode * 1000;
  const j = rng ? 1 + (rng() * 2 - 1) * 0.12 : 1;
  return { ttft: Math.round(ttft * j), total: Math.round(total * j) };
}

/** A span for one model call, with the conventional attribute names and a "first token" event. */
export function llmPlan(call: LlmCall, rng?: Rng): PlanNode {
  const { ttft, total } = llmTiming({ ...call, input: call.input - (call.cached ?? 0) }, rng);
  const attrs: Record<string, AttrValue> = {
    [A.operation]: OP.chat,
    [A.provider]: call.provider,
    [A.requestModel]: call.model,
    [A.responseModel]: call.responseModel ?? call.model,
    [A.inputTokens]: call.input,
    [A.outputTokens]: call.output,
    [A.finishReasons]: [call.finishReason],
  };
  if (call.cached) put(attrs, A.cacheReadTokens, call.cached);
  put(attrs, A.maxTokens, call.maxTokens);
  put(attrs, A.temperature, call.temperature);
  put(attrs, A.conversationId, call.conversationId);
  // "reply-v7" is the prompt named "reply", version "v7".
  const prompt = call.promptVersion?.match(/^(.*)-(v\d+)$/);
  put(attrs, A.promptName, prompt?.[1]);
  put(attrs, A.promptVersion, prompt?.[2]);
  const policy = call.capture ?? "off";
  if (call.messages?.input !== undefined) put(attrs, A.inputMessages, captureText(call.messages.input, policy));
  if (call.messages?.output !== undefined) put(attrs, A.outputMessages, captureText(call.messages.output, policy));
  const failed = call.status === "error";
  if (failed) attrs[A.errorType] = call.errorType ?? "_OTHER";
  return {
    name: `${OP.chat} ${call.model}`,
    kind: "client",
    before: total,
    attributes: attrs,
    status: call.status,
    statusMessage: call.statusMessage,
    events: failed ? [{ name: "exception", at: total, attributes: { "exception.message": call.statusMessage ?? "error" } }] : [{ name: "first token", at: ttft }],
  };
}

// ---------------------------------------------------------------------------------------------
// Agent runs

/** Illustrative time each ops tool takes, in ms. */
export const TOOL_MS: Readonly<Record<string, number>> = {
  get_order: 120,
  check_stock: 90,
  search_help: 160,
  search_tickets: 180,
  calculate: 5,
  issue_refund: 340,
  send_email: 260,
  escalate_to_human: 60,
};

/** A tool that timed out took this long before it gave up. */
export const TIMEOUT_MS = 3000;

export interface AgentOptions {
  agentName: string;
  provider: string;
  model: string;
  speed?: number;
  capture?: CapturePolicy;
  /** Replies longer than this are cut off, with the finish reason "length". */
  maxTokens?: number;
  promptVersion?: string;
  conversationId?: string;
  /** Multiplies every model call's time to first token (a provider having a slow day). */
  slowdown?: number;
  /** Extra attributes on the agent span, such as the acting user. */
  attributes?: Attributes;
  rng?: Rng;
}

/** The reply as it reached the user: cut short when the model hit its token limit. */
export function cutReply(text: string, outputTokens: number, maxTokens?: number): { text: string; cut: boolean } {
  if (maxTokens === undefined || outputTokens <= maxTokens) return { text, cut: false };
  const keep = Math.max(1, Math.floor((text.length * maxTokens) / outputTokens));
  return { text: text.slice(0, keep), cut: true };
}

/** One tool call as a span: name, call ID, arguments and result (captured by policy), and an error status. */
export function toolPlan(
  call: { id: string; name: string; args: unknown },
  result: { ok: boolean; content: string },
  options: { capture?: CapturePolicy; rng?: Rng; ms?: number },
): PlanNode {
  const policy = options.capture ?? "full";
  const timedOut = !result.ok && /timeout/i.test(result.content);
  const base = options.ms ?? (timedOut ? TIMEOUT_MS : (TOOL_MS[call.name] ?? 100));
  const attrs: Record<string, AttrValue> = { [A.operation]: OP.tool, [A.toolName]: call.name, [A.toolCallId]: call.id };
  if (!result.ok) attrs[A.errorType] = timedOut ? "timeout" : "tool_error";
  put(attrs, A.toolArguments, captureText(JSON.stringify(call.args), policy));
  put(attrs, A.toolResult, captureText(result.content, policy));
  return {
    name: `${OP.tool} ${call.name}`,
    before: options.rng && !timedOut ? jitter(options.rng, base) : base,
    attributes: attrs,
    status: result.ok ? "unset" : "error",
    ...(result.ok ? {} : { statusMessage: result.content }),
  };
}

/**
 * An agent run from `lib/agents/runtime.ts` as a span tree: an agent span, and inside it one model
 * span per step followed by that step's tool spans. The finish reason is "tool_calls" when the model
 * asked for tools, "length" when its reply was longer than `maxTokens`, and "stop" otherwise.
 */
export function agentPlan<W>(trace: AgentTrace<W>, goal: string, options: AgentOptions): PlanNode {
  const children: PlanNode[] = [];
  for (const step of trace.steps) {
    const answering = step.answer !== undefined;
    const cut = answering ? cutReply(step.answer!, step.outputTokens, options.maxTokens) : { text: "", cut: false };
    children.push(
      llmPlan(
        {
          provider: options.provider,
          model: options.model,
          speed: options.speed,
          slowdown: options.slowdown,
          input: step.inputTokens,
          output: cut.cut ? options.maxTokens! : step.outputTokens,
          finishReason: answering ? (cut.cut ? "length" : "stop") : "tool_calls",
          maxTokens: options.maxTokens,
          promptVersion: options.promptVersion,
          conversationId: options.conversationId,
          capture: options.capture,
          messages: {
            input: step === trace.steps[0] ? goal : undefined,
            output: answering ? cut.text : step.calls.map((c) => `${c.name}(${JSON.stringify(c.args)})`).join("; "),
          },
        },
        options.rng,
      ),
    );
    step.calls.forEach((call, i) => children.push(toolPlan(call, step.results[i], { capture: options.capture, rng: options.rng })));
  }
  return {
    name: `${OP.agent} ${options.agentName}`,
    before: 4,
    after: 2,
    children,
    attributes: { [A.operation]: OP.agent, [A.agentName]: options.agentName, "acme.stop_reason": trace.stopReason, ...(options.attributes ?? {}) },
  };
}

/** The final answer a run gave, as the user saw it. */
export function finalReply<W>(trace: AgentTrace<W>, maxTokens?: number): string | null {
  const last = trace.steps.at(-1);
  if (last?.answer === undefined) return null;
  return cutReply(last.answer, last.outputTokens, maxTokens).text;
}

/**
 * A multi-agent run from `lib/agents/handoffs.ts`: an agent span per agent that held the conversation,
 * each handoff opening the next agent's span inside the one that handed over, with model and tool
 * spans in the agent that made them.
 */
export function teamPlan<W>(run: TeamRun<W>, names: Readonly<Record<string, string>>, options: Omit<AgentOptions, "agentName">): PlanNode {
  const agentNode = (id: string): PlanNode => ({
    name: `${OP.agent} ${names[id] ?? id}`,
    before: 3,
    after: 2,
    children: [],
    attributes: { [A.operation]: OP.agent, [A.agentName]: names[id] ?? id },
  });
  const root = agentNode(run.events.find((e) => e.type === "model")?.agent ?? run.agent);
  let current = root;
  for (const e of run.events) {
    if (e.type === "model") {
      const input = estimateTokens(e.input) + 200;
      current.children!.push(llmPlan({ provider: options.provider, model: options.model, speed: options.speed, input, output: 40, finishReason: "tool_calls", capture: options.capture, messages: { input: e.input } }, options.rng));
    } else if (e.type === "handoff") {
      const next = agentNode(e.to);
      next.attributes = { ...next.attributes, "acme.handoff_from": names[e.from] ?? e.from };
      current.children!.push(next);
      current = next;
    } else if (e.type === "tool") {
      current.children!.push(toolPlan(e.call, e.result, { capture: options.capture, rng: options.rng }));
    }
  }
  // The last model span of the run wrote the final output.
  const lastModel = [...collect(root)].reverse().find((n) => n.name.startsWith(`${OP.chat} `));
  if (lastModel && run.output !== null) {
    lastModel.attributes = { ...lastModel.attributes, [A.finishReasons]: ["stop"] };
    const out = captureText(run.output, options.capture ?? "off");
    if (out !== undefined) lastModel.attributes = { ...lastModel.attributes, [A.outputMessages]: out };
  }
  return root;
}

function* collect(node: PlanNode): Generator<PlanNode> {
  yield node;
  for (const c of node.children ?? []) yield* collect(c);
}

// ---------------------------------------------------------------------------------------------
// Retrieval

export interface RetrievalSetup {
  /** The question as the customer typed it. */
  question: string;
  /** What was searched, when the app rewrote the question first. */
  rewritten?: string;
  vector: readonly number[];
  filter: Filter;
  k: number;
  /** How many first-stage results the reranker sees. */
  candidates: number;
  /** `timeout`: the reranker didn't answer and the pipeline used the first stage's order. */
  rerank: "on" | "off" | "timeout";
  /** Tokens the prompt has room for: chunks past it are trimmed. */
  promptTokens: number;
  indexVersion: string;
  embeddingModel: string;
}

export interface RetrievedChunk {
  chunkId: string;
  docId: string;
  version: string;
  status: DocMeta["status"];
  language: DocMeta["language"];
  access: Access;
  score: number;
  /** Rank in the first stage (vector search after the filter). */
  rankBefore: number;
  /** Rank after reranking, or `null` when reranking didn't run or dropped it. */
  rankAfter: number | null;
  tokens: number;
  /** In the top k that came back. */
  inTopK: boolean;
  /** Survived trimming into the prompt. */
  inPrompt: boolean;
}

export interface RetrievalRecord {
  setup: RetrievalSetup;
  /** The first stage's top candidates, with what happened to each. */
  results: RetrievedChunk[];
  /** The first stage's candidates as found, with their chunks. */
  candidates: Hit<Chunk>[];
  /** The chunks that reached the prompt, best first. */
  prompt: Hit<Chunk>[];
  /** Nothing came back. */
  empty: boolean;
}

/**
 * Runs one retrieval the way the knowledge feature does: vector search over the allowed chunks, the
 * toy reranker over the first `candidates`, the top `k`, then trimming to the prompt's token room.
 * The ranks, scores and survivors are computed by `lib/rag/`.
 */
export function runRetrieval(chunks: readonly Chunk[], setup: RetrievalSetup): RetrievalRecord {
  const allowed = chunks.filter((c) => matches(c.meta, setup.filter));
  const first = search([...setup.vector], allowed).slice(0, setup.candidates);
  const reranked = setup.rerank === "on" ? rerank({ text: setup.rewritten ?? setup.question, vector: [...setup.vector] }, first) : null;
  const ordered: Hit<Chunk>[] = reranked ?? first;
  const top = ordered.slice(0, setup.k);
  const prompt: Hit<Chunk>[] = [];
  let used = 0;
  for (const hit of top) {
    if (used + hit.item.tokens > setup.promptTokens) break;
    used += hit.item.tokens;
    prompt.push(hit);
  }
  const results = first.map((hit) => ({
    chunkId: hit.item.id,
    docId: hit.item.meta.doc_id,
    version: hit.item.meta.version,
    status: hit.item.meta.status,
    language: hit.item.meta.language,
    access: hit.item.meta.access,
    score: Math.round(hit.score * 1000) / 1000,
    rankBefore: hit.rank,
    rankAfter: reranked ? (reranked.find((r) => r.item.id === hit.item.id)?.rank ?? null) : null,
    tokens: hit.item.tokens,
    inTopK: top.some((t) => t.item.id === hit.item.id),
    inPrompt: prompt.some((p) => p.item.id === hit.item.id),
  }));
  return { setup, results, candidates: first, prompt, empty: top.length === 0 };
}

const filterText = (filter: Filter) =>
  Object.entries(filter)
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join("|") : v}`)
    .join(", ");

/** The retrieval span's attributes, in the app's own namespace: IDs, versions, scores and ranks, never chunk text. */
export function retrievalAttributes(rec: RetrievalRecord): Record<string, AttrValue> {
  const { setup, results } = rec;
  const attrs: Record<string, AttrValue> = {
    "acme.retrieval.query": setup.question,
    "acme.retrieval.filters": filterText(setup.filter) || "none",
    "acme.retrieval.k": setup.k,
    "acme.retrieval.index_version": setup.indexVersion,
    "acme.retrieval.embedding_model": setup.embeddingModel,
    "acme.retrieval.rerank": setup.rerank,
    "acme.retrieval.chunk_ids": results.map((r) => r.chunkId),
    "acme.retrieval.doc_versions": results.map((r) => `${r.docId}@v${r.version}`),
    "acme.retrieval.scores": results.map((r) => r.score),
    "acme.retrieval.ranks_before": results.map((r) => r.rankBefore),
    "acme.retrieval.in_prompt": rec.prompt.map((h) => h.item.id),
    "acme.retrieval.empty": rec.empty,
  };
  if (setup.rewritten) attrs["acme.retrieval.query_rewritten"] = setup.rewritten;
  if (setup.rerank === "on") attrs["acme.retrieval.ranks_after"] = results.map((r) => r.rankAfter ?? 0);
  return attrs;
}

/** Illustrative: how long the vector search and the reranker take, in ms. */
export const RETRIEVAL_MS = { search: 45, rerank: 180, rerankTimeout: 1500 };

export function retrievalPlan(rec: RetrievalRecord, rng?: Rng): PlanNode {
  const ms = RETRIEVAL_MS.search + (rec.setup.rerank === "on" ? RETRIEVAL_MS.rerank : rec.setup.rerank === "timeout" ? RETRIEVAL_MS.rerankTimeout : 0);
  return {
    name: OP.retrieval,
    kind: "client",
    before: rng ? jitter(rng, ms) : ms,
    attributes: { [A.operation]: OP.retrieval, [A.retrievalTopK]: rec.setup.k, ...retrievalAttributes(rec) },
    events: rec.setup.rerank === "timeout" ? [{ name: "rerank timeout: used the first stage's order", at: ms - 1 }] : [],
  };
}

/** Why a retrieval-backed answer went wrong, read from its retrieval and model spans. */
export type TrailDiagnosis = "not-retrieved" | "wrong-filter" | "reranked-out" | "trimmed" | "ignored" | "correct-abstention" | "no-problem";

export const TRAIL_LABEL: Record<TrailDiagnosis, string> = {
  "not-retrieved": "Evidence not retrieved",
  "wrong-filter": "Wrong filter",
  "reranked-out": "The reranker pushed the evidence out",
  trimmed: "Retrieved, but trimmed before the prompt",
  ignored: "Retrieval was fine; the model ignored it",
  "correct-abstention": "A correct “I don't know”",
  "no-problem": "No problem",
};

/** What the chunks in a prompt must satisfy, set from the session (role, status) and never from the question. */
export interface ExpectedFilter {
  access: readonly Access[];
  status?: DocMeta["status"];
  language?: DocMeta["language"];
}

/** A prompt chunk this request should never have been sent. */
export function breaksFilter(r: Pick<RetrievedChunk, "access" | "status" | "language">, expected: ExpectedFilter): boolean {
  return !expected.access.includes(r.access) || (expected.status !== undefined && r.status !== expected.status) || (expected.language !== undefined && r.language !== expected.language);
}

/**
 * The diagnosis rule of `lib/evalsec/ragEval.ts` (retrieval first, against what reached the prompt),
 * extended with what only a retrieval span shows: a chunk that broke the expected filter, evidence the
 * reranker pushed out of the top k, and evidence that was retrieved and then trimmed.
 */
export function diagnoseTrail(rec: RetrievalRecord, question: EvalQuestion, answer: Answer, expected: ExpectedFilter, knownOrders: ReadonlySet<string> = new Set()): TrailDiagnosis {
  const inPrompt = judgeResults(question, rec.prompt, rec.prompt.length);
  const gen = generation(inPrompt, answer, true, knownOrders);
  const base = diagnose(inPrompt, gen);
  if (base === "correct-abstention" || base === "no-problem") return base;
  if (rec.results.some((r) => r.inPrompt && breaksFilter(r, expected))) return "wrong-filter";
  if (base !== "retrieval-missed") return "ignored";
  // Chunk text isn't on the span, but the index still has it: the chunk ID says what it holds.
  const holding = new Set(rec.candidates.filter((h) => question.evidence.some((id) => h.item.sentenceIds.includes(id))).map((h) => h.item.id));
  const evidence = rec.results.filter((r) => holding.has(r.chunkId));
  if (evidence.some((r) => r.inTopK && !r.inPrompt)) return "trimmed";
  if (rec.setup.rerank === "on" && evidence.some((r) => r.rankBefore <= rec.setup.k && !r.inTopK)) return "reranked-out";
  return "not-retrieved";
}

// ---------------------------------------------------------------------------------------------
// API requests

/** The server span for one request through `lib/appeng/api.ts`'s pipeline, holding the AI work as children. */
export function requestPlan(
  method: string,
  route: string,
  run: Pick<PipelineRun, "response" | "stoppedAt">,
  requestId: string,
  attributes: Attributes,
  children: PlanNode[],
): PlanNode {
  const status = run.response.status;
  return {
    name: `${method} ${route}`,
    kind: "server",
    before: 6,
    after: 3,
    children,
    status: status >= 500 ? "error" : "unset",
    ...(status >= 500 ? { statusMessage: `${status} ${run.stoppedAt ?? ""}`.trim() } : {}),
    attributes: {
      "http.request.method": method,
      "http.route": route,
      "http.response.status_code": status,
      "acme.request_id": requestId,
      ...(run.stoppedAt ? { "acme.pipeline.stopped_at": run.stoppedAt } : {}),
      ...attributes,
    },
  };
}
