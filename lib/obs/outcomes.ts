/**
 * Outcomes (lesson I7): whether each request ended well, by a rule code can check on every one, and
 * how good the answers were on a small judged sample, which is the only way to see a quiet failure.
 * Then success rates, service level objectives, error budgets and burn rate. The judge model isn't
 * run: its rubric verdicts are stored per kind of answer and combined by `lib/evalsec/judge.ts`.
 */
import { rubricVerdicts, type LineVerdicts } from "../evalsec/judge";
import { hashSeed, seededRandom } from "../random";
import type { AnswerKind, DayRequest, Feature } from "./traffic";

export type OutcomeClass = "success" | "hard" | "soft";

export type OutcomeReason =
  | "server-error"
  | "timeout"
  | "rate-limited"
  | "client-error"
  | "refused"
  | "fallback"
  | "validation-retry"
  | "empty-retrieval"
  | "step-limit"
  | "wrong-action"
  | "escalated"
  | "thumbs-down";

export const REASON_LABEL: Record<OutcomeReason, string> = {
  "server-error": "Server or provider error",
  timeout: "Timeout",
  "rate-limited": "Refused by a rate limit (429)",
  "client-error": "Client error (4xx)",
  refused: "200, but a refusal",
  fallback: "Answered by the fallback model",
  "validation-retry": "Failed validation, retried",
  "empty-retrieval": "Nothing retrieved",
  "step-limit": "Agent hit a limit",
  "wrong-action": "Ledger doesn't match the request",
  escalated: "Handed to a person",
  "thumbs-down": "Thumbs-down",
};

/** The fields the rules read. */
export interface OutcomeFields {
  feature: Feature;
  status: number;
  errorType?: string | null;
  refused?: boolean;
  fellBack?: boolean;
  validationRetry?: boolean;
  emptyRetrieval?: boolean;
  /** An agent run's stop reason. */
  stopReason?: string | null;
  ledgerOk?: boolean | null;
  escalated?: boolean;
  feedback?: "up" | "down" | null;
}

export const fieldsOf = (r: DayRequest): OutcomeFields => ({ ...r, refused: r.answer === "refusal" });

export interface Outcome {
  cls: OutcomeClass;
  /** `null` for a success. */
  reason: OutcomeReason | null;
}

/** The success rule of the request's feature, checked in order: the first thing wrong is the reason. */
export function classify(r: OutcomeFields): Outcome {
  if (r.status >= 400) {
    const reason: OutcomeReason = r.errorType === "provider_timeout" ? "timeout" : r.status === 429 ? "rate-limited" : r.status >= 500 ? "server-error" : "client-error";
    return { cls: "hard", reason };
  }
  const soft = (reason: OutcomeReason): Outcome => ({ cls: "soft", reason });
  if (r.feature === "ops") {
    // Done, and the ledger says what the customer asked for.
    if (r.stopReason && r.stopReason !== "final-answer") return soft("step-limit");
    if (r.ledgerOk === false) return soft("wrong-action");
  } else {
    if (r.refused) return soft("refused");
    if (r.fellBack) return soft("fallback");
    if (r.validationRetry) return soft("validation-retry");
    if (r.feature === "knowledge" && r.emptyRetrieval) return soft("empty-retrieval");
  }
  if (r.escalated) return soft("escalated");
  if (r.feedback === "down") return soft("thumbs-down");
  return { cls: "success", reason: null };
}

export interface Tally {
  total: number;
  success: number;
  hard: number;
  soft: number;
  /** Share that ended well. */
  rate: number;
}

export function tally(requests: readonly OutcomeFields[]): Tally {
  const counts = { success: 0, hard: 0, soft: 0 };
  for (const r of requests) counts[classify(r).cls] += 1;
  return { total: requests.length, ...counts, rate: requests.length ? counts.success / requests.length : 1 };
}

/** How many dropped out at each reason, in the order the reasons are labelled. */
export function funnel(requests: readonly OutcomeFields[]): { reason: OutcomeReason; count: number }[] {
  const counts = new Map<OutcomeReason, number>();
  for (const r of requests) {
    const { reason } = classify(r);
    if (reason) counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  return (Object.keys(REASON_LABEL) as OutcomeReason[]).filter((k) => counts.has(k)).map((reason) => ({ reason, count: counts.get(reason)! }));
}

// ---------------------------------------------------------------------------------------------
// Online evaluation

export interface JudgeSetup {
  /** Share of replies judged. */
  rate: number;
  /** A small slice is judged more heavily, or it never shows up in the sample. */
  languageRates?: Readonly<Partial<Record<"en" | "de", number>>>;
  lines: readonly string[];
  /** The judge's stored verdict on each rubric line, per kind of answer. */
  stored: Readonly<Record<AnswerKind, Readonly<Record<string, boolean>>>>;
  /** Share of right answers the judge marks down anyway. */
  harshRate: number;
}

export interface Judged {
  request: DayRequest;
  pass: boolean;
}

/** Which replies are sampled is fixed by their request IDs, so the same day gives the same sample. */
export function judgeSample(requests: readonly DayRequest[], setup: JudgeSetup): Judged[] {
  return requests.flatMap((request) => {
    if (request.answer === null) return [];
    const rng = seededRandom(hashSeed(`${request.id}:judge`));
    if (rng() >= (setup.languageRates?.[request.language] ?? setup.rate)) return [];
    const kind = request.answer;
    const stored: LineVerdicts = Object.fromEntries(setup.lines.map((line) => [line, [setup.stored[kind][line]]]));
    const pass = rubricVerdicts(setup.lines, stored, 1)[0] && !(kind === "right" && rng() < setup.harshRate);
    return [{ request, pass }];
  });
}

export const passRate = (judged: readonly Judged[]) => (judged.length ? judged.filter((j) => j.pass).length / judged.length : 1);

// ---------------------------------------------------------------------------------------------
// Objectives

export interface Slo {
  /** The share that must succeed, such as 0.95. */
  target: number;
  windowDays: number;
}

/** The share of requests allowed to fail. */
export const budgetShare = (slo: Slo) => 1 - slo.target;

/** How fast the budget is being used: 1 spends exactly the budget over the window. */
export const burnRate = (badShare: number, slo: Slo) => badShare / budgetShare(slo);

/** How much of the whole window's budget these failures used. */
export function budgetUsed(bad: number, expectedInWindow: number, slo: Slo): number {
  return bad / (expectedInWindow * budgetShare(slo));
}

/** Days until the budget is gone if the current burn rate holds. */
export const daysLeft = (rate: number, slo: Slo) => (rate <= 0 ? Infinity : slo.windowDays / rate);

/**
 * Whether a request counts against our objective at all. A tenant that hits its own plan's rate limit
 * was refused on purpose: the service did its job.
 */
export const countsAgainstSlo = (r: OutcomeFields) => !(r.status === 429);
