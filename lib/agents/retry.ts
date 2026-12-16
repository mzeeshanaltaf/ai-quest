/**
 * Retries (lesson I10): what is worth trying again, how long to wait, how to make a write safe to
 * repeat, and what a whole crowd of clients does to a struggling service. Time is simulated and
 * starts at zero; randomness is seeded, so the same settings always give the same run.
 */
import { hashSeed, seededRandom, type Rng } from "../random";

export type Failure = "timeout" | "429" | "500" | "503" | "400" | "403" | "404" | "invalid-arguments";

/** Failures that may well succeed next time. */
export const RETRYABLE: readonly Failure[] = ["timeout", "429", "500", "503"];

export type Advice = "backoff" | "stop" | "check-first" | "feed-back";

/** What to do with a failed call. `writes` is true for a call that changes something. */
export function advise(failure: Failure, { writes }: { writes: boolean }): Advice {
  if (failure === "invalid-arguments") return "feed-back";
  if (!RETRYABLE.includes(failure)) return "stop";
  // A 429 is refused before anything happens; a timeout or a server error may not be.
  return writes && failure !== "429" ? "check-first" : "backoff";
}

export interface RetryPolicy {
  /** The first try included. */
  maxAttempts: number;
  baseSeconds: number;
  capSeconds: number;
  /** Add a random extra of up to the same again. */
  jitter: boolean;
}

/** The wait before retry number `retry` (0 for the first): base × 2^retry, capped, plus jitter. */
export function backoff(retry: number, { baseSeconds, capSeconds, jitter }: RetryPolicy, rng: Rng, retryAfter?: number): number {
  // When the server says how long, wait that long. Jitter only ever adds to it.
  const delay = retryAfter ?? Math.min(capSeconds, baseSeconds * 2 ** retry);
  return delay * (jitter ? 1 + rng() * (retryAfter === undefined ? 1 : 0.25) : 1);
}

export interface Attempt {
  /** Seconds since the first call. */
  at: number;
  outcome: Failure | "ok";
  /** The wait after it, when it was retried. */
  wait?: number;
}

export interface Retried {
  attempts: Attempt[];
  ok: boolean;
  gaveUp: "not-retryable" | "max-attempts" | null;
}

/** One call with retries, against the outcomes the service will give, in order. */
export function callWithRetries(
  outcomes: readonly (Failure | "ok")[],
  policy: RetryPolicy,
  rng: Rng,
  retryAfter?: number,
): Retried {
  const attempts: Attempt[] = [];
  let at = 0;
  for (let i = 0; i < policy.maxAttempts && i < outcomes.length; i++) {
    const outcome = outcomes[i];
    const attempt: Attempt = { at, outcome };
    attempts.push(attempt);
    if (outcome === "ok") return { attempts, ok: true, gaveUp: null };
    if (!RETRYABLE.includes(outcome)) return { attempts, ok: false, gaveUp: "not-retryable" };
    if (i === policy.maxAttempts - 1) break;
    attempt.wait = backoff(i, policy, rng, outcome === "429" ? retryAfter : undefined);
    at += attempt.wait;
  }
  return { attempts, ok: false, gaveUp: "max-attempts" };
}

/**
 * An idempotency key: the service remembers what it did under each key, and a repeat gets the first
 * answer without doing it again. With no key, every request runs.
 */
export function runOnce<T>(store: Map<string, T>, key: string | undefined, run: () => T): T {
  if (key === undefined) return run();
  if (!store.has(key)) store.set(key, run());
  return store.get(key)!;
}

export interface LoadSettings {
  maxAttempts: number;
  baseSeconds: number;
  jitter: boolean;
  idempotencyKey: boolean;
}

/** A crowd of clients against a service that is down, then flaky. */
export interface LoadScenario {
  seed: string;
  /** Each makes one write at time zero. */
  clients: number;
  /** Every request before this fails with a 503 and changes nothing. */
  outageSeconds: number;
  /** The share of later requests that time out. */
  timeoutRate: number;
  /** The share of those timeouts where the write happened and only the reply was lost. */
  lostReplyRate: number;
  capSeconds: number;
  /** A client that hasn't heard "ok" by now has failed. */
  deadlineSeconds: number;
  /** The most retries the service can take in any one second. */
  retryLimit: number;
  successTarget: number;
}

export interface LoadResult {
  succeeded: number;
  successRate: number;
  peakRetries: number;
  /** Retries arriving in each second. */
  perSecond: number[];
  /** Writes made more than once. */
  duplicates: number;
  met: { success: boolean; peak: boolean; duplicates: boolean };
}

export function simulate(settings: LoadSettings, scenario: LoadScenario): LoadResult {
  const { maxAttempts, idempotencyKey } = settings;
  const perSecond: number[] = Array.from({ length: scenario.deadlineSeconds + 1 }, () => 0);
  let succeeded = 0;
  let duplicates = 0;

  for (let client = 0; client < scenario.clients; client++) {
    // Three numbers drawn per try, used or not: a client's nth try has the same luck whatever the
    // settings, so runs compare fairly.
    const rng = seededRandom(hashSeed(`${scenario.seed}/${client}`));
    const written = new Map<string, true>();
    let writes = 0;
    let at = 0;
    for (let attempt = 0; attempt < maxAttempts && at <= scenario.deadlineSeconds; attempt++) {
      if (attempt > 0) perSecond[Math.floor(at)]++;
      const [timeoutDraw, lostDraw, jitterDraw] = [rng(), rng(), rng()];
      const down = at < scenario.outageSeconds;
      const timedOut = !down && timeoutDraw < scenario.timeoutRate;
      const wrote = !down && (!timedOut || lostDraw < scenario.lostReplyRate);
      if (wrote) {
        runOnce(written, idempotencyKey ? `client-${client}` : undefined, () => {
          writes++;
          return true as const;
        });
      }
      if (!down && !timedOut) {
        succeeded++;
        break;
      }
      const policy = { ...settings, capSeconds: scenario.capSeconds };
      at += backoff(attempt, policy, () => jitterDraw);
    }
    duplicates += Math.max(0, writes - 1);
  }

  const peakRetries = Math.max(...perSecond);
  const successRate = succeeded / scenario.clients;
  return {
    succeeded,
    successRate,
    peakRetries,
    perSecond,
    duplicates,
    met: {
      success: successRate >= scenario.successTarget,
      peak: peakRetries <= scenario.retryLimit,
      duplicates: duplicates === 0,
    },
  };
}
