/** Fail Gracefully: the right action comes from the error taxonomy, the good error bodies from `errorResponse`. */
import { ACTION_LABELS, actionFor, errorResponse, TAXONOMY, type Action, type FailureKind, type Situation } from "@/lib/appeng/errors";
import type { ApiResponse } from "@/lib/appeng/types";

export { MAX_SCORE } from "./max";

/** `fail` isn't a choice here: every case has something better. */
export const CHOICES: readonly Action[] = ["retry", "fallback", "re-ask", "reject", "degrade", "alert"];

export interface FailureCase {
  id: string;
  text: string;
  kind: FailureKind;
  situation: Situation;
  why: string;
}

export const CASES: readonly FailureCase[] = [
  {
    id: "timeout",
    text: "The first call to Provider A timed out. One retry is allowed, and Provider B is configured.",
    kind: "timeout",
    situation: { retriesLeft: 1, hasFallback: true, hasCachedAnswer: false },
    why: "A timeout may well succeed next time. Retry, after a short wait.",
  },
  {
    id: "overloaded",
    text: "Provider A has returned 503 three times and the retries are used up. Provider B is configured.",
    kind: "provider-overloaded",
    situation: { retriesLeft: 0, hasFallback: true, hasCachedAnswer: false },
    why: "More retries on a provider that is down only add waiting. Step down to the fallback.",
  },
  {
    id: "invalid",
    text: "The model's JSON is missing a required field.",
    kind: "invalid-output",
    situation: { retriesLeft: 1, hasFallback: true, hasCachedAnswer: false },
    why: "Send the validation error back and ask again. The model can usually fix it.",
  },
  {
    id: "empty",
    text: "The user sent an empty message.",
    kind: "invalid-input",
    situation: { retriesLeft: 1, hasFallback: true, hasCachedAnswer: false },
    why: "It is their request that is wrong, so say so, and don't spend a model call on it.",
  },
  {
    id: "key",
    text: "The provider answers that our API key is invalid.",
    kind: "provider-auth",
    situation: { retriesLeft: 1, hasFallback: true, hasCachedAnswer: false },
    why: "Retrying can't fix a bad key. It is our fault, so alert someone, and give the user a 503, never a 401.",
  },
  {
    id: "all-down",
    text: "Every model is down, and the question matches a help-centre article.",
    kind: "provider-overloaded",
    situation: { retriesLeft: 0, hasFallback: false, hasCachedAnswer: true },
    why: "The product does less, but still helps. That is graceful degradation.",
  },
];

export const verdictFor = (c: FailureCase): Action => actionFor(c.kind, c.situation);

export const labelOf = (action: Action) => ACTION_LABELS[action];

export const faultOf = (kind: FailureKind) => TAXONOMY[kind].fault;

export const statusOf = (kind: FailureKind) => TAXONOMY[kind].status;

// Round 2: which error body goes to the caller.

export interface BodyCase {
  id: string;
  text: string;
  good: ApiResponse;
  /** Bad examples, written by hand. */
  leaky: Record<string, unknown>;
  vague: Record<string, unknown>;
  why: string;
}

export const BODY_CASES: readonly BodyCase[] = [
  {
    id: "down",
    text: "Both providers are overloaded and no article fits. You can suggest trying again in 30 seconds.",
    good: errorResponse({ kind: "provider-overloaded", requestId: "req_7f3a", retryAfter: 30 }),
    leaky: {
      error: "ProviderError: 'Overloaded' (HTTP 529)",
      trace: 'File "/app/llm.py", line 42, in call_model',
      prompt: "You are Acme's support assistant. Never offer…",
    },
    vague: { error: "Error" },
    why: "A safe message, a request ID that finds the full story in the log, and when to come back.",
  },
  {
    id: "limit",
    text: "A shop's script has sent more requests than its plan allows. It may try again in 20 seconds.",
    good: errorResponse({ kind: "over-limit", requestId: "req_2c11", retryAfter: 20 }),
    leaky: { error: "RateLimitExceeded at redis://10.0.3.7:6379 for tenant t-bikes, key ratelimit:t-bikes:2026-11-20T10:00" },
    vague: { error: "Something went wrong" },
    why: "A code a program can act on, the wait, and the request ID. Nothing about your servers.",
  },
  {
    id: "key",
    text: "The provider rejected your API key.",
    good: errorResponse({ kind: "provider-auth", requestId: "req_c04e" }),
    leaky: { status: 401, error: "Incorrect API key provided: sk-proj-9a…", hint: "rotate OPENAI_API_KEY" },
    vague: { error: "Unknown" },
    why: "The caller only needs to know it isn't their fault and isn't working. Your key is not their business.",
  },
];
