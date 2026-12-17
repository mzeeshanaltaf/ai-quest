/**
 * An LLM gateway (lesson A13): one place that holds the provider keys and applies, to every call,
 * the routing and fallback order (with the tenant's own policy), retries, per-tenant
 * budgets, a cache and a usage log. Replaying a day shows what a configuration does to an outage and
 * to a customer's runaway loop. Time is simulated seconds since midnight; nothing reads the real clock.
 *
 * It reuses the model definitions and costs from `modelRouter.ts`, the backoff from
 * `lib/agents/retry.ts`, the limiter from `ratelimit.ts` (the provider's quota, and each tenant's budget
 * counted in dollars) and the tidying from `cache.ts`.
 */
import { backoff, type RetryPolicy } from "../agents/retry";
import { normalizeQuestion } from "./cache";
import { callSeconds, callUsd, MODELS, type ModelId, type ProviderId } from "./modelRouter";
import { createLimiter, type Limiter } from "./ratelimit";

export interface GatewayConfig {
  /** The model asked first. */
  primary: ModelId;
  /** The model asked when the first can't answer. `null`: nothing else is tried. */
  fallback: ModelId | null;
  /** Extra tries on each model after the first, with backoff. */
  retries: number;
  /** Stop a tenant when its month's spend would pass its cap. */
  budgets: boolean;
  /** Answer a repeated question from the cache. */
  cache: boolean;
}

export interface DayRequest {
  id: string;
  /** Seconds since midnight. */
  at: number;
  tenant: string;
  question: string;
  inputTokens: number;
  outputTokens: number;
  /** `false` for the loop: a bug, not traffic the product should serve. */
  ordinary: boolean;
}

export interface TenantState {
  euOnly: boolean;
  /** Spent this month before the day starts, in dollars. */
  spentUsd: number;
  capUsd: number;
}

export interface Outage {
  provider: ProviderId;
  from: number;
  to: number;
}

export interface DayWorld {
  requests: readonly DayRequest[];
  tenants: Record<string, TenantState>;
  outages: readonly Outage[];
  /** What each provider takes a minute, shared by every tenant. */
  providerRpm: Record<ProviderId, number>;
  retry: { baseSeconds: number; capSeconds: number };
  /** The tenant whose loop is the incident. */
  loopTenant: string;
  /** Seconds a refused call takes to come back. */
  errorSeconds: number;
}

export type Outcome = "ok" | "cache" | "outage" | "quota" | "budget" | "policy";

export interface Row {
  request: DayRequest;
  outcome: Outcome;
  /** The model that answered, when one did. */
  model: ModelId | null;
  attempts: number;
  /** The answer came from the fallback, not the primary. */
  fellBack: boolean;
  usd: number;
  /** Seconds from arrival to the answer or the refusal. */
  seconds: number;
}

export const answered = (row: Row) => row.outcome === "ok" || row.outcome === "cache";

export interface TenantTotals {
  tenant: string;
  requests: number;
  answered: number;
  usd: number;
}

export interface DayRun {
  rows: Row[];
  /** Month-to-date spend by tenant after the day. */
  spent: Record<string, number>;
  totals: TenantTotals[];
}

const MONTH = 31 * 86_400;

const isDown = (outages: readonly Outage[], provider: ProviderId, at: number) => outages.some((o) => o.provider === provider && at >= o.from && at < o.to);

/** The models a tenant may use, in order: the tenant's policy is enforced here, in code. */
export function candidates(config: Pick<GatewayConfig, "primary" | "fallback">, tenant: Pick<TenantState, "euOnly">): ModelId[] {
  const wanted = [config.primary, ...(config.fallback && config.fallback !== config.primary ? [config.fallback] : [])];
  return wanted.filter((id) => !tenant.euOnly || MODELS[id].eu);
}

interface Step {
  at: number;
  seq: number;
  index: number;
  candidate: number;
  attempt: number;
  /** Tries made so far on all models. */
  tries: number;
  reason: "outage" | "quota" | null;
}

export function replayDay(world: DayWorld, config: GatewayConfig): DayRun {
  const policy: RetryPolicy = { maxAttempts: config.retries + 1, baseSeconds: world.retry.baseSeconds, capSeconds: world.retry.capSeconds, jitter: false };
  const providers: Record<ProviderId, Limiter> = {
    A: createLimiter({ kind: "sliding", limit: world.providerRpm.A, windowSeconds: 60 }),
    B: createLimiter({ kind: "sliding", limit: world.providerRpm.B, windowSeconds: 60 }),
  };
  // A budget is a limit in dollars over a month: the same fixed-window limiter, counting cost.
  const budgets = new Map<string, Limiter>();
  for (const [id, t] of Object.entries(world.tenants)) {
    const limiter = createLimiter({ kind: "fixed", limit: t.capUsd, windowSeconds: MONTH });
    limiter.check(id, 0, t.spentUsd);
    budgets.set(id, limiter);
  }
  const spent: Record<string, number> = Object.fromEntries(Object.entries(world.tenants).map(([id, t]) => [id, t.spentUsd]));
  const cached = new Set<string>();
  const rows: Row[] = Array.from({ length: world.requests.length });

  // A queue ordered by time, so a retry at 10:00:07 meets the provider after the request at 10:00:05.
  const queue: Step[] = [];
  let seq = 0;
  const push = (step: Omit<Step, "seq">) => {
    const next = { ...step, seq: seq++ };
    let lo = 0;
    let hi = queue.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (queue[mid].at < next.at || (queue[mid].at === next.at && queue[mid].seq < next.seq)) lo = mid + 1;
      else hi = mid;
    }
    queue.splice(lo, 0, next);
  };
  [...world.requests.entries()]
    .sort((a, b) => a[1].at - b[1].at)
    .forEach(([index, request]) => push({ at: request.at, index, candidate: 0, attempt: 0, tries: 0, reason: null }));

  const finish = (step: Step, outcome: Outcome, extra: Partial<Row> = {}, endAt = step.at) => {
    const request = world.requests[step.index];
    rows[step.index] = { request, outcome, model: null, attempts: step.tries, fellBack: false, usd: 0, seconds: endAt - request.at, ...extra };
  };

  for (let head = 0; head < queue.length; ) {
    const step = queue[head++];
    const request = world.requests[step.index];
    const tenant = world.tenants[request.tenant];
    const chain = candidates(config, tenant);

    if (step.tries === 0 && step.candidate === 0 && step.attempt === 0) {
      // The cache comes before any model is asked.
      const key = `${request.tenant}|${normalizeQuestion(request.question)}`;
      if (config.cache && cached.has(key)) {
        finish(step, "cache", {}, step.at + 0.005);
        continue;
      }
      if (chain.length === 0) {
        finish(step, "policy");
        continue;
      }
    }

    const model = MODELS[chain[step.candidate]];
    const usd = callUsd(model, request.inputTokens, request.outputTokens);
    if (config.budgets && !budgets.get(request.tenant)!.check(request.tenant, step.at, usd, false).allowed) {
      finish(step, "budget", {}, step.at + 0.01);
      continue;
    }

    const failed = (reason: "outage" | "quota") => {
      const tries = step.tries + 1;
      const wait = world.errorSeconds;
      const lastTry = step.attempt >= config.retries;
      if (!lastTry) {
        // Same model again, after a backoff.
        push({ ...step, at: step.at + wait + backoff(step.attempt, policy, () => 0), attempt: step.attempt + 1, tries, reason });
      } else if (step.candidate + 1 < chain.length) {
        push({ ...step, at: step.at + wait, candidate: step.candidate + 1, attempt: 0, tries, reason });
      } else {
        finish({ ...step, tries }, reason, {}, step.at + wait);
      }
    };

    if (isDown(world.outages, model.provider, step.at)) {
      failed("outage");
      continue;
    }
    if (!providers[model.provider].check(model.provider, step.at).allowed) {
      failed("quota");
      continue;
    }
    spent[request.tenant] += usd;
    budgets.get(request.tenant)!.check(request.tenant, step.at, usd);
    cached.add(`${request.tenant}|${normalizeQuestion(request.question)}`);
    const seconds = callSeconds(model, request.inputTokens, request.outputTokens);
    finish({ ...step, tries: step.tries + 1 }, "ok", { model: model.id, usd, fellBack: step.candidate > 0 }, step.at + seconds);
  }

  const totals = Object.keys(world.tenants).map((tenant): TenantTotals => {
    const mine = rows.filter((r) => r.request.tenant === tenant);
    return { tenant, requests: mine.length, answered: mine.filter(answered).length, usd: mine.reduce((sum, r) => sum + r.usd, 0) };
  });
  return { rows, spent, totals };
}

export interface GatewayVerdict {
  /** Ordinary requests answered. */
  answeredShare: number;
  replies: boolean;
  /** The loop's tenant ended the day within its cap. */
  loopStopped: boolean;
  /** Ordinary requests from other tenants that the loop's load made fail. */
  neighbours: Row[];
  neighboursOk: boolean;
}

export interface GatewayTargets {
  answeredShare: number;
}

export function judgeGateway(run: DayRun, world: DayWorld, targets: GatewayTargets): GatewayVerdict {
  const ordinary = run.rows.filter((r) => r.request.ordinary);
  const share = ordinary.length === 0 ? 0 : ordinary.filter(answered).length / ordinary.length;
  const loop = world.tenants[world.loopTenant];
  // Only calls that failed because the shared quota was gone count against the loop.
  const neighbours = ordinary.filter((r) => r.request.tenant !== world.loopTenant && r.outcome === "quota");
  return {
    answeredShare: share,
    replies: share >= targets.answeredShare,
    loopStopped: run.spent[world.loopTenant] <= loop.capUsd + 1e-9,
    neighbours,
    neighboursOk: neighbours.length === 0,
  };
}

export const gatewayTargetsMet = (v: GatewayVerdict) => Number(v.replies) + Number(v.loopStopped) + Number(v.neighboursOk);

/** The share of requests that failed, by outcome, for the debrief. */
export function failuresBy(run: DayRun, ordinaryOnly = true): Partial<Record<Outcome, number>> {
  const out: Partial<Record<Outcome, number>> = {};
  for (const row of run.rows) {
    if (answered(row) || (ordinaryOnly && !row.request.ordinary)) continue;
    out[row.outcome] = (out[row.outcome] ?? 0) + 1;
  }
  return out;
}
