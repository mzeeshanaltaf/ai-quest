/**
 * The traffic day (docs/curriculum/ai-observability.md, "The running example"): Acme Assist in
 * production for one simulated day. From a seed, it draws when each request arrives, from which
 * tenant and user, for which feature, and which stored reply, question or agent task it carries; it
 * runs each one through the API pipeline (`lib/appeng/api.ts`), the tenant's rate limit
 * (`lib/appeng/ratelimit.ts`), the gateway's timeout and fallback, and records it with
 * `instrument.ts` and `logs.ts`. The incident schedule is applied on the simulated clock.
 *
 * What a request carries (replies, token counts, retrieval runs, agent runs) is prepared by the
 * topic's data from the earlier engines; this file never imports data. The same seed always gives the
 * same day. Spans are built when a trace is opened, from the plan stored for each request, so
 * generating the day stays fast.
 */
import { runPipeline, type PipelineRun } from "../appeng/api";
import { errorResponse, type FailureKind } from "../appeng/errors";
import { createLimiter, type Limiter } from "../appeng/ratelimit";
import type { Endpoint, Identity } from "../appeng/types";
import type { Trace as AgentTrace } from "../agents/types";
import { hashSeed, seededRandom, type Rng } from "../random";
import { agentPlan, llmPlan, llmTiming, planDuration, realize, requestPlan, retrievalPlan, type FinishReason, type PlanNode, type RetrievalRecord } from "./instrument";
import { createIds } from "./trace";
import type { FieldValue, LogRecord, Resource, Span } from "./types";

export type Feature = "reply" | "knowledge" | "ops";

export const FEATURES: readonly Feature[] = ["reply", "knowledge", "ops"];

export interface ModelSetup {
  provider: "A" | "B";
  /** The provider as the conventions name it on spans. */
  providerName: string;
  model: string;
  /** How many times faster than the large model it writes. */
  speed: number;
}

export interface ReplyKind {
  id: string;
  weight: number;
  input: number;
  output: number;
  text: string;
}

export interface KnowledgeCase {
  id: string;
  weight: number;
  language: "en" | "de";
  question: string;
  /** The retrieval as the knowledge feature runs it today (filters, bugs and all). */
  record: RetrievalRecord;
  /** The same retrieval while the reranker is timing out. */
  timeoutRecord: RetrievalRecord;
  answer: string;
  /** The answer comes from the right, current source. */
  correct: boolean;
  /** The same two, when the reranker timed out and the prompt held different chunks. */
  timeoutAnswer: string;
  timeoutCorrect: boolean;
  input: number;
  output: number;
}

export interface OpsCase {
  id: string;
  weight: number;
  goal: string;
  trace: AgentTrace<unknown>;
  /** Every refund in the run is for an order the request named (computed from the run). */
  ledgerOk: boolean;
}

export interface TenantMix {
  id: string;
  weight: number;
  /** The plan's requests a minute (`PLANS`). */
  rpm: number;
  euOnly: boolean;
  /** The plan includes the gateway's fallback model. */
  fallback: boolean;
  /** Staff users of Acme Assist at this tenant. */
  users: readonly string[];
  /** Share of this tenant's knowledge questions asked in German. */
  german: number;
}

export interface DayConfig {
  seed: number;
  /** The day's date, for display and log timestamps only. */
  date: string;
  /** Ordinary requests, before the incidents add theirs. */
  requests: number;
  /** Relative traffic in each hour, 0–23 (UTC). */
  hourWeights: readonly number[];
  tenants: readonly TenantMix[];
  features: Readonly<Record<Feature, number>>;
  models: { primary: ModelSetup; fallback: ModelSetup; eu: ModelSetup };
  routes: Readonly<Record<Feature, string>>;
  endpoint: Endpoint;
  promptVersions: Readonly<Record<Feature, string>>;
  replies: readonly ReplyKind[];
  knowledge: readonly KnowledgeCase[];
  ops: readonly OpsCase[];
  /** The static start of the knowledge prompt, which the provider caches (Illustrative). */
  knowledgePrefixTokens: number;
  /** How often requests go wrong without failing. Illustrative rates. */
  outcomes: OutcomeRates;
  /** The gateway gives up on a call with no first token after this long (plus reading time for a long prompt). */
  gatewayTimeoutMs: number;
  /** Chance that a model call fails with a provider error. Illustrative. */
  providerErrorRate: number;
  maxTokens: number;
  incidents: {
    slowdown: { provider: "A" | "B"; from: number; to: number; factor: number };
    promptChange: { at: number; version: string; outputFactor: number };
    loop: { tenant: string; user: string; from: number; to: number; everyMs: number; caseId: string };
    rerankTimeout: { from: number; to: number };
    wrongRefund: { at: number; tenant: string; user: string; caseId: string };
    /** One tenant's requests carry long documents for a while. */
    longDocs: { tenant: string; from: number; to: number; extraTokens: number };
    /** A knowledge prompt version that stops the provider caching the prefix. */
    cacheBreak: { from: number; to: number; version: string };
  };
}

export interface OutcomeRates {
  /** Share of drafted replies that are a refusal, by prompt version (`default` for the rest). */
  refusal: Readonly<Record<string, number>> & { readonly default: number };
  /** Share of replies that failed validation once and were asked for again. */
  validationRetry: number;
  /** Share of requests handed to a person. */
  escalation: number;
  /** Chance of a thumbs-down, by what the user got. */
  thumbsDown: { right: number; wrong: number; slow: number };
  thumbsUp: number;
  /** A first token later than this feels slow. */
  slowMs: number;
}

/** What the user got back. `stale-policy` and `guess` are wrong answers that look like right ones. */
export type AnswerKind = "right" | "stale-policy" | "guess" | "refusal";

export interface DayRequest {
  index: number;
  id: string;
  traceId: string;
  /** Arrival, ms since midnight. */
  at: number;
  tenant: string;
  user: string;
  feature: Feature;
  route: string;
  language: "en" | "de";
  /** The reply kind, question or agent task it carried. */
  caseId: string;
  /** The model that answered, or the one that failed. */
  model: string;
  promptVersion: string;
  status: number;
  /** `null` when it succeeded. */
  errorType: string | null;
  durationMs: number;
  /** Time to the first token of the reply the user saw; `null` when no reply streamed. */
  ttftMs: number | null;
  inputTokens: number;
  outputTokens: number;
  finishReason: FinishReason | null;
  fellBack: boolean;
  /** Input tokens the provider read from its cache (part of `inputTokens`). */
  cachedTokens: number;
  /** Model calls made for it: the agent's steps, or one, plus a failed first try before a fallback. */
  modelCalls: number;
  /** `null` when no reply reached the user, and for the agent. */
  answer: AnswerKind | null;
  validationRetry: boolean;
  escalated: boolean;
  feedback: "up" | "down" | null;
  /** Why the agent run stopped; `null` for the other features. */
  stopReason: string | null;
  /** The agent's refunds match the request; `null` for the other features. */
  ledgerOk: boolean | null;
  /** Incidents this request is part of, by name. */
  incidents: readonly string[];
}

export interface Day {
  config: DayConfig;
  requests: readonly DayRequest[];
  logs: readonly LogRecord[];
  byId: ReadonlyMap<string, DayRequest>;
  /** The plan each request's spans are built from. */
  plans: readonly PlanNode[];
}

const pick = <T extends { weight: number }>(rng: Rng, items: readonly T[]): T => {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = rng() * total;
  for (const item of items) if ((r -= item.weight) < 0) return item;
  return items[items.length - 1];
};

const requestId = (rng: Rng) => {
  let s = "req_";
  for (let i = 0; i < 12; i++) s += "0123456789abcdefghijklmnopqrstuvwxyz"[Math.floor(rng() * 36)];
  return s;
};

const HOSTS = ["api-1", "api-2"];
export const API_SERVICE = "acme-assist-api";
export const AGENT_SERVICE = "ops-agent";

interface Arrival {
  at: number;
  tenant: TenantMix;
  user: string;
  feature: Feature;
  incident?: "loop" | "wrong-refund";
  caseId?: string;
}

/** Generates the whole day. Deterministic for a config. */
export function generateDay(config: DayConfig): Day {
  const rng = seededRandom(config.seed);
  const tenantById = new Map(config.tenants.map((t) => [t.id, t]));
  const hours = config.hourWeights.map((weight, hour) => ({ weight, hour }));
  const features = (Object.keys(config.features) as Feature[]).map((f) => ({ weight: config.features[f], f }));
  const { incidents: inc } = config;

  // When each request arrives.
  const arrivals: Arrival[] = [];
  for (let i = 0; i < config.requests; i++) {
    const { hour } = pick(rng, hours);
    const at = Math.floor((hour + rng()) * 3_600_000);
    const tenant = pick(rng, config.tenants);
    arrivals.push({ at, tenant, user: tenant.users[Math.floor(rng() * tenant.users.length)], feature: pick(rng, features).f });
  }
  const loopTenant = tenantById.get(inc.loop.tenant)!;
  for (let at = inc.loop.from; at < inc.loop.to; at += inc.loop.everyMs) {
    arrivals.push({ at, tenant: loopTenant, user: inc.loop.user, feature: "ops", incident: "loop", caseId: inc.loop.caseId });
  }
  arrivals.push({ at: inc.wrongRefund.at, tenant: tenantById.get(inc.wrongRefund.tenant)!, user: inc.wrongRefund.user, feature: "ops", incident: "wrong-refund", caseId: inc.wrongRefund.caseId });
  arrivals.sort((a, b) => a.at - b.at);

  const limiters = new Map<string, Limiter>(config.tenants.map((t) => [t.id, createLimiter({ kind: "fixed", limit: t.rpm, windowSeconds: 60 })]));
  const ids = createIds(config.seed ^ 0x5eed);
  const requests: DayRequest[] = [];
  const plans: PlanNode[] = [];
  const logs: LogRecord[] = [];

  arrivals.forEach((arrival, index) => {
    const id = requestId(rng);
    const traceId = ids.traceId();
    const { tenant, feature, at } = arrival;
    const tags: string[] = arrival.incident ? [arrival.incident] : [];
    const route = config.routes[feature];
    const base = { request_id: id, trace_id: traceId, tenant: tenant.id, user: arrival.user, route };
    const log = (time: number, level: LogRecord["level"], message: string, fields: Record<string, FieldValue>) =>
      logs.push({ time, level, message, fields: { ...base, ...fields } });

    // What the request carries.
    let language: "en" | "de" = "en";
    let caseId: string;
    let reply: ReplyKind | undefined;
    let question: KnowledgeCase | undefined;
    let task: OpsCase | undefined;
    if (feature === "reply") {
      reply = pick(rng, config.replies);
      caseId = reply.id;
    } else if (feature === "knowledge") {
      language = rng() < tenant.german ? "de" : "en";
      question = pick(rng, config.knowledge.filter((k) => k.language === language));
      caseId = question.id;
    } else {
      task = arrival.caseId ? config.ops.find((o) => o.id === arrival.caseId)! : pick(rng, config.ops.filter((o) => o.weight > 0));
      caseId = task.id;
    }
    const cacheBroken = feature === "knowledge" && at >= inc.cacheBreak.from && at < inc.cacheBreak.to;
    const promptVersion =
      feature === "reply" && at >= inc.promptChange.at ? inc.promptChange.version : cacheBroken ? inc.cacheBreak.version : config.promptVersions[feature];
    if (feature === "reply" && promptVersion === inc.promptChange.version) tags.push("prompt-change");
    if (cacheBroken) tags.push("cache-break");
    if (language === "de") tags.push("german-retrieval");
    const longDocs = feature !== "ops" && tenant.id === inc.longDocs.tenant && at >= inc.longDocs.from && at < inc.longDocs.to;
    if (longDocs) tags.push("long-documents");
    // Its own generator: drawing from `rng` here would change every later request ID.
    const luck = seededRandom(hashSeed(`${id}:outcome`));
    const [refusalDraw, retryDraw, escalateDraw, feedbackDraw] = [luck(), luck(), luck(), luck()];

    // The model and what can go wrong with it.
    const primary = tenant.euOnly ? config.models.eu : config.models.primary;
    const slow = primary.provider === inc.slowdown.provider && at >= inc.slowdown.from && at < inc.slowdown.to;
    if (slow) tags.push("slowdown");
    const providerError = rng() < config.providerErrorRate;
    const jitterRng = seededRandom(hashSeed(id));

    const children: PlanNode[] = [];
    let model = primary.model;
    let fellBack = false;
    let failure: FailureKind | null = null;
    let errorType: string | null = null;
    let ttftMs: number | null = null;
    let inputTokens = 0;
    let outputTokens = 0;
    let finishReason: FinishReason | null = null;
    let cachedTokens = 0;
    let modelCalls = 0;
    let answer: AnswerKind | null = null;
    let elapsed = 6; // the server span's own work before its children

    const identity: Identity = { userId: arrival.user, tenantId: tenant.id, role: "agent" };
    const limiter = limiters.get(tenant.id)!;
    const run: PipelineRun = runPipeline(
      config.endpoint,
      { authorization: `Bearer ${arrival.user}`, body: {} },
      {
        authenticate: () => identity,
        authorize: () => ({ allowed: true }),
        overLimit: () => {
          const d = limiter.check(tenant.id, at / 1000);
          return d.allowed ? null : d.retryAfter;
        },
        callModel: () => ({ reply: "ok" }),
      },
      id,
    );

    if (run.stoppedAt === null) {
      if (feature === "ops") {
        const steps = task!.trace.steps;
        modelCalls = steps.length;
        const agent = agentPlan(task!.trace, task!.goal, {
          agentName: "ops-agent",
          provider: primary.providerName,
          model: primary.model,
          speed: primary.speed,
          slowdown: slow ? inc.slowdown.factor : 1,
          maxTokens: config.maxTokens,
          promptVersion,
          capture: "redacted",
          attributes: { "acme.tenant": tenant.id, "acme.acting_user": arrival.user },
          rng: jitterRng,
        });
        children.push({ name: "POST /internal/agent", kind: "server", resource: { service: AGENT_SERVICE, host: "agent-1" }, remote: { propagate: true }, before: 3, after: 2, children: [agent] });
        inputTokens = steps.reduce((s, st) => s + st.inputTokens, 0);
        outputTokens = steps.reduce((s, st) => s + st.outputTokens, 0);
        finishReason = steps.at(-1)?.answer !== undefined ? "stop" : "tool_calls";
        // Tool errors, written when each happened.
        let t = at + elapsed + 5;
        for (const step of steps) {
          t += llmTiming({ input: step.inputTokens, output: step.outputTokens, speed: primary.speed }).total;
          step.results.forEach((r, i) => {
            if (!r.ok) log(t, "warn", `tool ${r.name} failed: ${r.content}`, { error_type: "tool_error", tool: r.name, call_id: step.calls[i].id });
          });
        }
      } else {
        let input: number;
        let output: number;
        let text: string;
        let cached = 0;
        let got: AnswerKind;
        if (question) {
          const timedOutRerank = at >= inc.rerankTimeout.from && at < inc.rerankTimeout.to;
          const record = timedOutRerank ? question.timeoutRecord : question.record;
          if (timedOutRerank) tags.push("rerank-timeout");
          const retrieval = retrievalPlan(record, jitterRng);
          children.push(retrieval);
          elapsed += planDuration(retrieval);
          input = question.input + config.knowledgePrefixTokens;
          cached = cacheBroken ? 0 : config.knowledgePrefixTokens;
          output = question.output;
          text = timedOutRerank ? question.timeoutAnswer : question.answer;
          const correct = timedOutRerank ? question.timeoutCorrect : question.correct;
          got = correct ? "right" : question.language === "de" ? "stale-policy" : "guess";
        } else {
          input = reply!.input;
          output = Math.round(reply!.output * (promptVersion === inc.promptChange.version ? inc.promptChange.outputFactor : 1));
          text = reply!.text;
          got = refusalDraw < (config.outcomes.refusal[promptVersion] ?? config.outcomes.refusal.default) ? "refusal" : "right";
        }
        if (longDocs) input += inc.longDocs.extraTokens;
        const uncached = input - cached;
        const timing = llmTiming({ input: uncached, output, speed: primary.speed, slowdown: slow ? inc.slowdown.factor : 1 }, jitterRng);
        // A long prompt is given its reading time on top of the usual wait.
        const patience = config.gatewayTimeoutMs + Math.max(0, uncached - 2000) / 5;
        const timedOut = timing.ttft > patience;
        if (timedOut || providerError) {
          const kind: FailureKind = timedOut ? "timeout" : "provider-error";
          const ms = timedOut ? Math.round(patience) : 400;
          modelCalls += 1;
          errorType = timedOut ? "provider_timeout" : "provider_error";
          const message = timedOut
            ? `provider_timeout: ${primary.providerName} sent no first token within ${ms / 1000}s for ${id}`
            : `provider_error: ${primary.providerName} returned 500 for ${id}`;
          const failed = llmPlan({ provider: primary.providerName, model: primary.model, input, output: 0, finishReason: "stop", status: "error", statusMessage: message, errorType: errorType });
          children.push({ ...failed, before: ms, events: [{ name: "exception", at: ms, attributes: { "exception.message": message } }] });
          log(at + elapsed + ms, "error", message, { error_type: errorType, provider: primary.providerName, model: primary.model });
          elapsed += ms;
          if (tenant.fallback && !tenant.euOnly) {
            fellBack = true;
            model = config.models.fallback.model;
            tags.push("fallback");
          } else {
            failure = kind;
          }
        }
        if (!failure) {
          const used = fellBack ? config.models.fallback : primary;
          const call = llmPlan(
            {
              provider: used.providerName,
              model: used.model,
              speed: used.speed,
              input,
              cached,
              output,
              finishReason: "stop",
              maxTokens: config.maxTokens,
              promptVersion,
              slowdown: !fellBack && slow ? inc.slowdown.factor : 1,
              messages: { output: text },
              capture: "redacted",
            },
            jitterRng,
          );
          children.push(call);
          modelCalls += 1;
          answer = got;
          cachedTokens = cached;
          ttftMs = elapsed + (call.events?.[0]?.at ?? 0);
          inputTokens = input;
          outputTokens = output;
          finishReason = "stop";
          if (!fellBack) errorType = null;
        }
      }
    }

    const response = failure ? errorResponse({ kind: failure, requestId: id }) : run.response;
    const stoppedAt = failure ? "model" : run.stoppedAt;
    const status = failure ? response.status : run.stoppedAt ? run.response.status : config.endpoint.success;
    if (run.stoppedAt === "limits") errorType = "rate_limited";
    if (status === 200 && fellBack) errorType = null;

    const served = status === 200;
    const rates = config.outcomes;
    const validationRetry = served && feature !== "ops" && retryDraw < rates.validationRetry;
    const escalated = served && escalateDraw < rates.escalation;
    const wrong = answer !== null && answer !== "right";
    const downChance = wrong ? rates.thumbsDown.wrong : ttftMs !== null && ttftMs > rates.slowMs ? rates.thumbsDown.slow : rates.thumbsDown.right;
    const feedback: DayRequest["feedback"] = !served ? null : feedbackDraw < downChance ? "down" : feedbackDraw > 1 - rates.thumbsUp ? "up" : null;

    // On the root span too, so a tail sampler can pick the slow ones.
    const attributes = { "acme.tenant": tenant.id, "acme.feature": feature, "acme.user": arrival.user, ...(served && ttftMs !== null ? { "acme.ttft_ms": ttftMs } : {}) };
    const root = requestPlan(config.endpoint.method, route, { response: { status, body: response.body }, stoppedAt }, id, attributes, children);
    const durationMs = planDuration(root);
    plans.push(root);

    const end = at + durationMs;
    const level: LogRecord["level"] = status >= 500 ? "error" : status >= 400 ? "warn" : "info";
    const message =
      status === 429
        ? `${feature} request refused: rate limit exceeded`
        : status >= 500
          ? `${feature} request failed: no reply from the model provider`
          : `${feature} request completed`;
    log(end, level, message, {
      model,
      prompt_version: promptVersion,
      status,
      duration_ms: durationMs,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      finish_reason: finishReason,
      fallback: fellBack,
      error_type: status >= 400 ? errorType : null,
      language,
    });

    requests.push({
      index,
      id,
      traceId,
      at,
      tenant: tenant.id,
      user: arrival.user,
      feature,
      route,
      language,
      caseId,
      model,
      promptVersion,
      status,
      errorType: status >= 400 ? errorType : null,
      durationMs,
      ttftMs: status === 200 ? ttftMs : null,
      inputTokens,
      outputTokens,
      finishReason,
      fellBack,
      cachedTokens: served ? cachedTokens : 0,
      modelCalls,
      answer: served ? answer : null,
      validationRetry,
      escalated,
      feedback,
      stopReason: task && run.stoppedAt === null ? task.trace.stopReason : null,
      ledgerOk: task && run.stoppedAt === null ? task.ledgerOk : null,
      incidents: tags,
    });
  });

  logs.sort((a, b) => a.time - b.time);
  return { config, requests, logs, byId: new Map(requests.map((r) => [r.id, r])), plans };
}

/** The spans of one request, built from its stored plan. The same request always gets the same span IDs. */
export function traceOf(day: Day, request: DayRequest | string): Span[] {
  const r = typeof request === "string" ? day.byId.get(request) : request;
  if (!r) return [];
  const resource: Resource = { service: API_SERVICE, host: HOSTS[r.index % HOSTS.length] };
  return realize(day.plans[r.index], createIds(hashSeed(r.id)), r.at, resource, r.traceId);
}

const cache = new WeakMap<DayConfig, Day>();

/** The day for a config, generated once per session and shared by every game and animation. */
export function cachedDay(config: DayConfig): Day {
  let day = cache.get(config);
  if (!day) {
    day = generateDay(config);
    cache.set(config, day);
  }
  return day;
}
