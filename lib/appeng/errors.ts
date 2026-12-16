/**
 * What goes wrong in an AI endpoint, and what to do about it (lesson B3): whose fault each failure
 * is, the action it calls for, the error body the caller sees (which never holds internal details)
 * and a fallback chain run on a failure schedule. Retries use lesson I10's policies.
 */
import { callWithRetries, type Failure, type RetryPolicy } from "../agents/retry";
import { hashSeed, seededRandom } from "../random";
import type { ApiResponse } from "./types";

export type FailureKind =
  | "invalid-input"
  | "not-signed-in"
  | "not-allowed"
  | "not-found"
  | "over-limit"
  | "timeout"
  | "provider-rate-limit"
  | "provider-overloaded"
  | "provider-error"
  | "invalid-output"
  | "provider-auth";

export type Fault = "caller" | "provider" | "model" | "ours";

export interface FailureInfo {
  label: string;
  fault: Fault;
  /** The same call may succeed next time. */
  retryable: boolean;
  /** What the caller of *our* API sees. */
  status: number;
  code: string;
  /** Safe to show. */
  message: string;
}

const UNAVAILABLE = { status: 503, code: "unavailable", message: "We couldn't write a reply just now. Please try again shortly." };

export const TAXONOMY: Record<FailureKind, FailureInfo> = {
  "invalid-input": { label: "Invalid input", fault: "caller", retryable: false, status: 422, code: "invalid_request", message: "The request isn't valid." },
  "not-signed-in": { label: "Not signed in", fault: "caller", retryable: false, status: 401, code: "unauthenticated", message: "Sign in and try again." },
  "not-allowed": { label: "Not allowed", fault: "caller", retryable: false, status: 403, code: "forbidden", message: "You don't have permission to do that." },
  "not-found": { label: "Not found", fault: "caller", retryable: false, status: 404, code: "not_found", message: "There is nothing here." },
  "over-limit": { label: "Over their limit", fault: "caller", retryable: false, status: 429, code: "rate_limited", message: "Too many requests. Please wait before trying again." },
  timeout: { label: "Provider timed out", fault: "provider", retryable: true, ...UNAVAILABLE },
  "provider-rate-limit": { label: "Provider rate-limited us", fault: "provider", retryable: true, ...UNAVAILABLE },
  "provider-overloaded": { label: "Provider overloaded", fault: "provider", retryable: true, ...UNAVAILABLE },
  "provider-error": { label: "Provider server error", fault: "provider", retryable: true, ...UNAVAILABLE },
  "invalid-output": { label: "Model output didn't validate", fault: "model", retryable: true, ...UNAVAILABLE },
  // Our key, our fault: the caller is signed in to us, so they must never see a 401 for it.
  "provider-auth": { label: "Provider rejected our API key", fault: "ours", retryable: false, ...UNAVAILABLE },
};

export type Action = "retry" | "fallback" | "re-ask" | "reject" | "degrade" | "alert" | "fail";

export const ACTION_LABELS: Record<Action, string> = {
  retry: "Retry with backoff",
  fallback: "Fall back to another model",
  "re-ask": "Re-ask with the validation error",
  reject: "Reject with a 4xx (no model call)",
  degrade: "Serve a cached or non-AI answer",
  alert: "Stop and alert: it's our fault",
  fail: "Return a clean error",
};

export interface Situation {
  /** Retries the current model still has. */
  retriesLeft: number;
  /** Another model or provider is left to try. */
  hasFallback: boolean;
  /** A cached answer or an article fits the question. */
  hasCachedAnswer: boolean;
}

export function actionFor(kind: FailureKind, { retriesLeft, hasFallback, hasCachedAnswer }: Situation): Action {
  const { fault, retryable } = TAXONOMY[kind];
  if (fault === "caller") return "reject";
  if (fault === "ours") return "alert";
  if (retryable && retriesLeft > 0) return kind === "invalid-output" ? "re-ask" : "retry";
  if (hasFallback) return "fallback";
  return hasCachedAnswer ? "degrade" : "fail";
}

export interface FailureReport {
  kind: FailureKind;
  requestId: string;
  retryAfter?: number;
  /** A safe message that is more precise than the default, such as which field is wrong. */
  message?: string;
  /** Stack traces, the provider's own text, prompts: for the log only. */
  internal?: string;
}

/** What the caller gets. `internal` is never read here, so it can't leak. */
export function errorResponse({ kind, requestId, retryAfter, message }: FailureReport): ApiResponse {
  const info = TAXONOMY[kind];
  return {
    status: info.status,
    body: {
      code: info.code,
      message: message ?? info.message,
      request_id: requestId,
      ...(retryAfter === undefined ? {} : { retry_after: retryAfter }),
    },
  };
}

/** What the server keeps: everything, under the same request ID. */
export const logLine = ({ kind, requestId, internal }: FailureReport) =>
  `${requestId} ${kind} (${TAXONOMY[kind].fault})${internal ? `: ${internal}` : ""}`;

export type Outcome = "ok" | "timeout" | "provider-rate-limit" | "provider-overloaded" | "provider-error" | "provider-auth";

/** A step on the way down: a model, or an answer that needs no model. */
export type Rung =
  | { id: string; label: string; kind: "model"; outcomes: readonly Outcome[]; internal?: string }
  | { id: string; label: string; kind: "stored"; answer: string | null };

export interface ChainStep {
  rung: string;
  label: string;
  /** 1 for the first try on this rung. */
  attempt: number;
  outcome: Outcome | "hit" | "miss";
  /** Seconds since the request arrived, when this try ended. */
  at: number;
  /** What the failure led to, or `answered`. */
  next: Action | "answered";
}

export interface ChainResult {
  steps: ChainStep[];
  answeredBy: string | null;
  /** The first rung answered. */
  onFirstChoice: boolean;
  response: ApiResponse;
  log: string[];
  alerted: boolean;
}

export interface ChainOptions {
  requestId: string;
  policy: RetryPolicy;
  timeoutSeconds: number;
  /** How long a failed call takes to come back, and a good one to answer. */
  errorSeconds: number;
  answerSeconds: number;
  retryAfter?: number;
}

/** The retry module speaks in statuses. A rejected key is simply not worth trying again. */
const AS_FAILURE: Record<Exclude<Outcome, "ok">, Failure> = {
  timeout: "timeout",
  "provider-rate-limit": "429",
  "provider-overloaded": "503",
  "provider-error": "500",
  "provider-auth": "403",
};

/** Works down the rungs until one answers. */
export function runChain(rungs: readonly Rung[], options: ChainOptions): ChainResult {
  const { requestId, policy, timeoutSeconds, errorSeconds, answerSeconds, retryAfter } = options;
  const steps: ChainStep[] = [];
  const log: string[] = [];
  let at = 0;
  let alerted = false;
  let lastFailure: FailureKind = "provider-error";

  const done = (rung: Rung, index: number, reply: string): ChainResult => ({
    steps,
    answeredBy: rung.id,
    onFirstChoice: index === 0,
    response: { status: 200, body: { reply, request_id: requestId, answered_by: rung.id } },
    log,
    alerted,
  });

  for (const [index, rung] of rungs.entries()) {
    const rest = rungs.slice(index + 1);
    const later = {
      hasFallback: rest.some((r) => r.kind === "model"),
      hasCachedAnswer: rest.some((r) => r.kind === "stored" && r.answer !== null),
    };

    if (rung.kind === "stored") {
      const hit = rung.answer !== null;
      at += errorSeconds;
      steps.push({ rung: rung.id, label: rung.label, attempt: 1, outcome: hit ? "hit" : "miss", at, next: hit ? "answered" : "fail" });
      if (hit) return done(rung, index, rung.answer!);
      continue;
    }

    const failures = rung.outcomes.map((o) => (o === "ok" ? "ok" : AS_FAILURE[o]));
    const tries = callWithRetries(failures, policy, seededRandom(hashSeed(`${requestId}/${rung.id}`)), retryAfter);
    for (const [i, tried] of tries.attempts.entries()) {
      const outcome = rung.outcomes[i];
      at += outcome === "ok" ? answerSeconds : outcome === "timeout" ? timeoutSeconds : errorSeconds;
      if (outcome === "ok") {
        steps.push({ rung: rung.id, label: rung.label, attempt: i + 1, outcome, at, next: "answered" });
        return done(rung, index, `Answered by ${rung.label}.`);
      }
      lastFailure = outcome;
      const next = actionFor(outcome, { retriesLeft: tries.attempts.length - 1 - i, ...later });
      if (next === "alert") alerted = true;
      log.push(logLine({ kind: outcome, requestId, internal: rung.internal }));
      steps.push({ rung: rung.id, label: rung.label, attempt: i + 1, outcome, at, next });
      at += tried.wait ?? 0;
    }
  }

  return {
    steps,
    answeredBy: null,
    onFirstChoice: false,
    response: errorResponse({ kind: lastFailure, requestId, retryAfter }),
    log,
    alerted,
  };
}
