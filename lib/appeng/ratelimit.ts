/**
 * Rate limiters (lesson I10): a fixed window, a sliding window and a token bucket, each keyed by
 * whoever is being limited, each able to count requests or LLM tokens. A request over the limit gets
 * a `429` with `Retry-After` and the limit headers. Replaying a day of traffic shows who gets
 * turned away. Time is simulated seconds; nothing reads the real clock.
 */
import { errorResponse } from "./errors";
import type { ApiResponse } from "./types";

export type LimitConfig =
  | { kind: "fixed"; limit: number; windowSeconds: number }
  | { kind: "sliding"; limit: number; windowSeconds: number }
  /** `capacity` permits, refilled at `refillPerSecond`. A "token" here is a permit, not an LLM token. */
  | { kind: "bucket"; capacity: number; refillPerSecond: number };

export interface Decision {
  allowed: boolean;
  limit: number;
  /** What is left after this request, if it was let through. */
  remaining: number;
  /** Whole seconds until the same request would be let through. 0 when it was. */
  retryAfter: number;
  /** Seconds until the limit is fully fresh again. */
  resetIn: number;
}

const EPSILON = 1e-9;

export interface Limiter {
  /** `commit: false` looks without counting. A request that is turned away is never counted. */
  check(key: string, at: number, cost?: number, commit?: boolean): Decision;
}

export const limitOf = (config: LimitConfig) => (config.kind === "bucket" ? config.capacity : config.limit);

export function createLimiter(config: LimitConfig): Limiter {
  const limit = limitOf(config);
  const fixed = new Map<string, { window: number; used: number }>();
  const sliding = new Map<string, { at: number; cost: number }[]>();
  const buckets = new Map<string, { permits: number; at: number }>();

  return {
    check(key, at, cost = 1, commit = true) {
      if (config.kind === "fixed") {
        const window = Math.floor(at / config.windowSeconds);
        const state = fixed.get(key);
        const used = state && state.window === window ? state.used : 0;
        const end = (window + 1) * config.windowSeconds;
        if (used + cost > limit) return { allowed: false, limit, remaining: Math.max(0, limit - used), retryAfter: Math.ceil(end - at - EPSILON), resetIn: end - at };
        if (commit) fixed.set(key, { window, used: used + cost });
        return { allowed: true, limit, remaining: limit - used - cost, retryAfter: 0, resetIn: end - at };
      }

      if (config.kind === "sliding") {
        const inside = (sliding.get(key) ?? []).filter((e) => e.at > at - config.windowSeconds);
        const used = inside.reduce((sum, e) => sum + e.cost, 0);
        if (used + cost > limit) {
          // It can go through once enough of the oldest requests have left the window.
          let over = used + cost - limit;
          let free = at;
          for (const e of inside) {
            free = e.at + config.windowSeconds;
            over -= e.cost;
            if (over <= 0) break;
          }
          return { allowed: false, limit, remaining: Math.max(0, limit - used), retryAfter: Math.ceil(free - at - EPSILON), resetIn: free - at };
        }
        if (commit) sliding.set(key, [...inside, { at, cost }]);
        else sliding.set(key, inside);
        const oldest = inside[0]?.at ?? at;
        return { allowed: true, limit, remaining: limit - used - cost, retryAfter: 0, resetIn: oldest + config.windowSeconds - at };
      }

      const state = buckets.get(key) ?? { permits: config.capacity, at };
      const permits = Math.min(config.capacity, state.permits + (at - state.at) * config.refillPerSecond);
      if (permits + EPSILON < cost) {
        const wait = (cost - permits) / config.refillPerSecond;
        return { allowed: false, limit, remaining: Math.floor(permits + EPSILON), retryAfter: Math.ceil(wait - EPSILON), resetIn: (config.capacity - permits) / config.refillPerSecond };
      }
      if (commit) buckets.set(key, { permits: permits - cost, at });
      return { allowed: true, limit, remaining: Math.floor(permits - cost + EPSILON), retryAfter: 0, resetIn: (config.capacity - permits + cost) / config.refillPerSecond };
    },
  };
}

/** One request's fate under a series of arrival times: for the animation and the prediction round. */
export function runTimeline(config: LimitConfig, times: readonly number[], key = "k"): (Decision & { at: number })[] {
  const limiter = createLimiter(config);
  return times.map((at) => ({ at, ...limiter.check(key, at) }));
}

/** The limits a plan has: requests, and LLM tokens (a request can be small or huge). */
export interface PlanLimits {
  requests: LimitConfig;
  tokens: LimitConfig;
}

export interface GuardResult {
  allowed: boolean;
  /** Which limit said no. */
  reason: "requests" | "tokens" | null;
  retryAfter: number;
  decision: Decision;
}

/** Both limits at once. Neither is counted unless both let the request through. */
export function createGuard(limits: PlanLimits) {
  const requests = createLimiter(limits.requests);
  const tokens = createLimiter(limits.tokens);
  return {
    check(key: string, at: number, llmTokens: number): GuardResult {
      const r = requests.check(key, at, 1, false);
      const t = tokens.check(key, at, llmTokens, false);
      if (r.allowed && t.allowed) {
        requests.check(key, at, 1);
        tokens.check(key, at, llmTokens);
        return { allowed: true, reason: null, retryAfter: 0, decision: r };
      }
      // Say which one, and wait for whichever takes longer.
      const reason = !r.allowed && (t.allowed || r.retryAfter >= t.retryAfter) ? "requests" : "tokens";
      const decision = reason === "requests" ? r : t;
      return { allowed: false, reason, retryAfter: Math.max(r.retryAfter, t.retryAfter), decision };
    },
  };
}

/** The header names our own API uses. Providers name theirs differently (`FACTS.rateLimits`). */
export const HEADERS = { retryAfter: "Retry-After", limit: "x-ratelimit-limit", remaining: "x-ratelimit-remaining", reset: "x-ratelimit-reset" } as const;

export function limitHeaders(decision: Decision): Record<string, string> {
  return {
    [HEADERS.limit]: String(decision.limit),
    [HEADERS.remaining]: String(decision.remaining),
    [HEADERS.reset]: String(Math.ceil(decision.resetIn)),
    ...(decision.allowed ? {} : { [HEADERS.retryAfter]: String(decision.retryAfter) }),
  };
}

/** The `429` a caller gets: the standard error body, `Retry-After`, and what is left. */
export function limitedResponse(result: GuardResult | Decision, requestId: string): ApiResponse {
  const decision = "decision" in result ? result.decision : result;
  const retryAfter = "decision" in result ? result.retryAfter : result.retryAfter;
  return { ...errorResponse({ kind: "over-limit", requestId, retryAfter }), headers: limitHeaders({ ...decision, allowed: false, retryAfter }) };
}

export interface DayRequest {
  at: number;
  /** LLM tokens in the request. */
  tokens: number;
}

export type UserKind = "ordinary" | "script" | "heavy" | "huge";
export type DayPlan = "free" | "pro";

export interface DayUser {
  id: string;
  plan: DayPlan;
  kind: UserKind;
  requests: readonly DayRequest[];
}

export interface PlanSettings {
  requestsPerMinute: number;
  /** `Infinity` for no token limit: a limit on requests alone. */
  tokensPerDay: number;
}

export interface UserDay {
  user: DayUser;
  allowed: number;
  denied: number;
  tokensServed: number;
  /** Seconds after the user's first request when the first one was turned away, or `null`. */
  firstDeniedAfter: number | null;
}

export interface DayResult {
  users: UserDay[];
  /** LLM tokens sent on to the provider, over everyone. */
  tokensServed: number;
}

const DAY = 86_400;

export function replayDay(users: readonly DayUser[], plans: Record<DayPlan, PlanSettings>): DayResult {
  const days = users.map((user): UserDay => {
    const p = plans[user.plan];
    const guard = createGuard({
      requests: { kind: "sliding", limit: p.requestsPerMinute, windowSeconds: 60 },
      tokens: { kind: "fixed", limit: p.tokensPerDay, windowSeconds: DAY },
    });
    const day: UserDay = { user, allowed: 0, denied: 0, tokensServed: 0, firstDeniedAfter: null };
    const first = user.requests[0]?.at ?? 0;
    for (const request of user.requests) {
      const result = guard.check(user.id, request.at, request.tokens);
      if (result.allowed) {
        day.allowed++;
        day.tokensServed += request.tokens;
      } else {
        day.denied++;
        day.firstDeniedAfter ??= request.at - first;
      }
    }
    return day;
  });
  return { users: days, tokensServed: days.reduce((sum, d) => sum + d.tokensServed, 0) };
}

export interface DayTargets {
  /** The provider's quota for the day, in LLM tokens. */
  quota: number;
  /** The looping script must be turned away within this many seconds of starting. */
  throttleWithin: number;
}

export interface DayVerdict {
  scriptThrottled: boolean;
  noOrdinaryTurnedAway: boolean;
  underQuota: boolean;
  /** Everyone who is not the script or the huge-prompt user, and was turned away. */
  hurt: UserDay[];
}

export function judgeDay(result: DayResult, targets: DayTargets): DayVerdict {
  const script = result.users.find((d) => d.user.kind === "script");
  const hurt = result.users.filter((d) => (d.user.kind === "ordinary" || d.user.kind === "heavy") && d.denied > 0);
  return {
    scriptThrottled: !!script && script.firstDeniedAfter !== null && script.firstDeniedAfter <= targets.throttleWithin,
    noOrdinaryTurnedAway: hurt.length === 0,
    underQuota: result.tokensServed <= targets.quota,
    hurt,
  };
}

export const verdictsMet = (v: DayVerdict) => Number(v.scriptThrottled) + Number(v.noOrdinaryTurnedAway) + Number(v.underQuota);
