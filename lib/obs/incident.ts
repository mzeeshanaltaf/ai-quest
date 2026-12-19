/**
 * The closing lesson (A12): six picks become a telemetry setup, and a night of six incidents is run
 * against it. What each setup would have stored is worked out from the traffic day with the other
 * modules: which traces the sampler keeps, what their spans hold, what the metrics can add up, what
 * the logs and audit log can show, and where the data ends up. Pure: the day and the material come in.
 */
import { detectPii, redact } from "../evalsec/guardrails";
import { FACTS } from "@/data/facts";
import { chainOf, verify, type AuditEntry } from "./audit";
import { percentile } from "./metrics";
import { shouldSample, storedUsd, tailKeeps, traceFacts, type TailPolicy } from "./otel";
import { passRate, type Judged } from "./outcomes";
import { rowUsd } from "./spend";
import { toLine } from "./logs";
import { queryTools, type ToolLogRecord } from "./toolLog";
import { traceOf, type Day, type DayRequest } from "./traffic";
import type { Span } from "./types";

const A = FACTS.genaiSemconv.attributes;

export interface TelemetryConfig {
  tracing: "conventional" | "request-only" | "full-prompts";
  content: "redacted" | "full" | "none";
  sampling: "tail" | "head" | "all";
  metrics: "percentiles" | "averages" | "by-user";
  logs: "complete" | "free-text" | "sampled-tools";
  export: "collector-eu" | "vendor-us" | "files";
}

export type StageId = keyof TelemetryConfig;

export type IncidentId = "slowdown" | "cost" | "reranker" | "wrong-refund" | "dispute" | "card";

export type NightOutcome = "handled" | "missed" | "cant-diagnose" | "personal-data" | "over-budget" | "outside-eu";

export const OUTCOME_LABEL: Record<NightOutcome, string> = {
  handled: "Detected and explained",
  missed: "Missed: nothing told you",
  "cant-diagnose": "Seen, but you can't tell why",
  "personal-data": "Personal data stored in your telemetry",
  "over-budget": "Explained, but the telemetry is over budget",
  "outside-eu": "EU customer data left the EU",
};

export interface NightInput {
  day: Day;
  /** The judge's verdicts on the sampled replies. */
  judged: readonly Judged[];
  toolRecords: readonly ToolLogRecord[];
  audit: { log: readonly AuditEntry[]; head: string; refundSeq: number };
  /** The request in which a customer pasted a card number, and what they wrote. */
  card: { requestId: string; message: string };
  /** The wrong refund's request and the order it should not have touched. */
  refund: { requestId: string; wrongOrder: string };
  /** The window the slowdown ran in. */
  slowdown: { from: number; to: number };
  /** Reply prompt v8 shipped at this time. */
  promptChangeAt: number;
  rerank: { from: number; to: number };
  targets: {
    /** A first token later than this is too slow. */
    ttftMs: number;
    /** What one day's stored spans may cost. */
    storedUsd: number;
    /** How many metric series the metrics store may hold. */
    series: number;
    /** End customers: what a user-ID label multiplies the series by (Illustrative). */
    endUsers: number;
    monthlyBudgetUsd: number;
  };
}

export interface IncidentReport {
  id: IncidentId;
  outcome: NightOutcome;
  /** The stage whose pick caused a bad outcome; `null` when handled. */
  stage: StageId | null;
  detail: string;
}

export const HEAD_RATIO = 0.01;
export const TAIL_POLICIES: readonly TailPolicy[] = [{ type: "status-error" }, { type: "numeric-attribute", key: "acme.ttft_ms", min: 1500 }, { type: "probabilistic", percent: 5 }];

/** How many affected traces you need to see a pattern rather than an anecdote. */
export const EXEMPLARS = 5;
const WINDOW = 15 * 60_000;
const STEP = 5 * 60_000;
/** Fewer readings than this in a window say nothing. */
const MIN_READINGS = 10;

const factsMemo = new WeakMap<Day, Map<string, ReturnType<typeof traceFacts>>>();

function factsOf(day: Day, request: DayRequest) {
  let memo = factsMemo.get(day);
  if (!memo) factsMemo.set(day, (memo = new Map()));
  let facts = memo.get(request.id);
  if (!facts) memo.set(request.id, (facts = traceFacts(traceOf(day, request))));
  return facts;
}

/** Whether a setup's sampling keeps a request's trace. */
export function keeps(day: Day, request: DayRequest, sampling: TelemetryConfig["sampling"]): boolean {
  if (sampling === "all") return true;
  if (sampling === "head") return shouldSample({ type: "trace-id-ratio", ratio: HEAD_RATIO }, request.traceId);
  return tailKeeps(TAIL_POLICIES, factsOf(day, request));
}

/** The spans a setup records for one request: only the server span when that is all it instruments. */
export function spansOf(day: Day, request: DayRequest, config: Pick<TelemetryConfig, "tracing">): Span[] {
  const spans = traceOf(day, request);
  return config.tracing === "request-only" ? spans.filter((s) => s.parentSpanId === null) : spans;
}

export const spansStored = (day: Day, config: Pick<TelemetryConfig, "tracing" | "sampling">) =>
  day.requests.reduce((sum, r) => sum + (keeps(day, r, config.sampling) ? (config.tracing === "request-only" ? 1 : factsOf(day, r).spans) : 0), 0);

/** The affected traces that survived sampling and have the span that explains them. */
function exemplarsFor(day: Day, config: TelemetryConfig, affected: readonly DayRequest[], explains: (span: Span) => boolean) {
  let found = 0;
  for (const r of affected) {
    if (found >= EXEMPLARS) break;
    if (keeps(day, r, config.sampling) && spansOf(day, r, config).some(explains)) found += 1;
  }
  return found;
}

const readingsAt = (requests: readonly DayRequest[], time: number) => requests.filter((r) => r.at >= time - WINDOW && r.at < time);

/** Whether a latency alert, built the way the setup's metrics allow, fires during a window. */
export function latencyAlarm(day: Day, config: Pick<TelemetryConfig, "metrics">, target: number, window: { from: number; to: number }): boolean {
  const timed = day.requests.filter((r) => r.ttftMs !== null);
  for (let time = window.from + STEP; time <= window.to; time += STEP) {
    const readings = readingsAt(timed, time);
    // With a label per user, each series only ever sees that one user's requests.
    const series = config.metrics === "by-user" ? [...new Set(readings.map((r) => r.user))].map((u) => readings.filter((r) => r.user === u)) : [readings];
    for (const one of series) {
      if (one.length < MIN_READINGS) continue;
      const values = one.map((r) => r.ttftMs!);
      const read = config.metrics === "averages" ? values.reduce((s, v) => s + v, 0) / values.length : percentile(values, 0.95);
      if (read > target) return true;
    }
  }
  return false;
}

/** How long before and after a change its cost is compared over. */
const COST_WINDOW = 3 * 3_600_000;

/** The reply feature's cost per request, just before and after the prompt changed, from token counts. */
export function replyCostRatio(day: Day, config: Pick<TelemetryConfig, "content">, changeAt: number): number | null {
  if (config.content === "none") return null;
  const perRequest = (rows: readonly DayRequest[]) =>
    rows.reduce((s, r) => s + rowUsd({ model: r.model as Parameters<typeof rowUsd>[0]["model"], input: r.inputTokens, cached: r.cachedTokens, output: r.outputTokens }), 0) / rows.length;
  const replies = day.requests.filter((r) => r.feature === "reply" && r.status === 200);
  const between = (from: number, to: number) => replies.filter((r) => r.at >= from && r.at < to);
  return perRequest(between(changeAt, changeAt + COST_WINDOW)) / perRequest(between(changeAt - COST_WINDOW, changeAt));
}

export const COST_RATIO_ALARM = 1.2;

/** Whether a quality alert, built the way the setup's metrics allow, fires for a window. */
export function qualityAlarm(judged: readonly Judged[], config: Pick<TelemetryConfig, "metrics">, window: { from: number; to: number }): boolean {
  // Averages, server errors and a bill hold no measure of whether an answer was right.
  if (config.metrics === "averages") return false;
  const series = config.metrics === "by-user" ? [...new Set(judged.map((j) => j.request.user))].map((u) => judged.filter((j) => j.request.user === u)) : [judged];
  return series.some((one) => {
    const rate = qualityIn(one, window);
    return rate !== null && rate < QUALITY_ALARM;
  });
}

/** The judged pass rate of the English knowledge replies in a window, or `null` when too few were read. */
export function qualityIn(judged: readonly Judged[], window: { from: number; to: number }): number | null {
  const mine = judged.filter((j) => j.request.feature === "knowledge" && j.request.language === "en" && j.request.at >= window.from && j.request.at < window.to);
  return mine.length < MIN_READINGS ? null : passRate(mine);
}

export const QUALITY_ALARM = 0.8;

/** What the card-number message looks like once it has been through the setup: every place it is stored. */
export function cardCopies(input: NightInput, config: TelemetryConfig): string[] {
  const request = input.day.byId.get(input.card.requestId)!;
  const copies: string[] = [];
  const modelSpan = config.tracing !== "request-only";
  if (modelSpan && keeps(input.day, request, config.sampling)) {
    // "Full prompts on every span" records the text whatever the content setting says.
    if (config.tracing === "full-prompts" || config.content === "full") copies.push(input.card.message);
    else if (config.content === "redacted") copies.push(redact(input.card.message));
  }
  const record = { time: request.at, level: "info" as const, message: `customer wrote: ${input.card.message}`, fields: { tenant: request.tenant } };
  // Logs aren't sampled. A free-text print goes straight to the file; a structured logger redacts.
  copies.push(config.logs === "free-text" ? toLine(record) : redact(record.message));
  return copies;
}

const holdsCard = (text: string) => detectPii(text).some((p) => p.kind === "card");

const report = (id: IncidentId, outcome: NightOutcome, stage: StageId | null, detail: string): IncidentReport => ({ id, outcome, stage, detail });
const handled = (id: IncidentId, detail: string) => report(id, "handled", null, detail);

const share = (n: number) => `${Math.round(n * 100)}%`;

function slowdown(config: TelemetryConfig, input: NightInput): IncidentReport {
  const { day, targets } = input;
  if (config.export === "files") return report("slowdown", "missed", "export", "Every server has its own files. Nothing adds them up, so no chart or alert ever saw provider A slow down.");
  if (!latencyAlarm(day, config, targets.ttftMs, input.slowdown)) {
    return report(
      "slowdown",
      "missed",
      "metrics",
      config.metrics === "by-user"
        ? "A series per user never has enough requests in 15 minutes to say anything, so nothing fired."
        : "The average time to first token never crossed the target: the slow tail disappeared into the fast requests.",
    );
  }
  const affected = day.requests.filter((r) => r.incidents.includes("slowdown") && (r.status >= 500 || r.fellBack || (r.ttftMs ?? 0) > targets.ttftMs));
  const found = exemplarsFor(day, config, affected, (s) => s.attributes[A.provider] !== undefined);
  if (found < EXEMPLARS) {
    return report(
      "slowdown",
      "cant-diagnose",
      config.tracing === "request-only" ? "tracing" : "sampling",
      config.tracing === "request-only"
        ? "The p95 alert fired, but a trace holds only the HTTP request: nothing says which provider was slow."
        : `The p95 alert fired, but sampling kept ${found} of the slow traces. The one you need was thrown away.`,
    );
  }
  const usd = storedUsd(spansStored(day, config));
  if (usd > targets.storedUsd) return report("slowdown", "over-budget", "sampling", `You find provider A in the traces, but keeping every span costs $${usd.toFixed(3)} a day against a budget of $${targets.storedUsd.toFixed(3)}.`);
  return handled("slowdown", "The p95 alert fired, and the kept slow traces name provider A in their model spans. The gateway's timeout and fallback are doing their job.");
}

function cost(config: TelemetryConfig, input: NightInput): IncidentReport {
  const { day, targets } = input;
  if (config.export === "files") return report("cost", "missed", "export", "Token counts are scattered in files on each server, so nobody added them into a cost.");
  if (config.metrics === "averages") {
    const bill = day.requests.reduce((s, r) => s + rowUsd({ model: r.model as Parameters<typeof rowUsd>[0]["model"], input: r.inputTokens, cached: r.cachedTokens, output: r.outputTokens }), 0);
    return report("cost", "missed", "metrics", `The monthly total is the only cost figure, and today's $${bill.toFixed(2)} is nowhere near the $${targets.monthlyBudgetUsd} budget. You find out at the invoice.`);
  }
  const ratio = replyCostRatio(day, config, input.promptChangeAt);
  if (ratio === null || ratio <= COST_RATIO_ALARM) return report("cost", "missed", "content", "Without token counts there is no cost per request, so the doubled replies are invisible.");
  if (config.tracing === "request-only") return report("cost", "cant-diagnose", "tracing", "Cost per reply jumped, but no model span records the prompt version, so you can't tell what changed.");
  const series = config.metrics === "by-user" ? targets.endUsers * 3 : 0;
  if (series > targets.series) {
    return report("cost", "over-budget", "metrics", `You see it, but a user-ID label makes about ${series.toLocaleString("en-US")} series (Illustrative), far over the ${targets.series.toLocaleString("en-US")} your metrics store is paid for.`);
  }
  return handled("cost", `Cost per reply rose ${ratio.toFixed(1)} times, and the model spans show one prompt version behind it: v8, from 13:00.`);
}

function reranker(config: TelemetryConfig, input: NightInput): IncidentReport {
  const { day, judged, rerank } = input;
  if (config.export === "files") return report("reranker", "missed", "export", "No service sends anything on, so no judge reads a sample and no quality figure exists.");
  if (!qualityAlarm(judged, config, rerank)) {
    return report(
      "reranker",
      "missed",
      "metrics",
      config.metrics === "by-user"
        ? "Judged quality split by user has a handful of replies in each series: nothing to alert on."
        : "Nothing errored and the average barely moved. No metric counts answers that are wrong with a 200.",
    );
  }
  const before = qualityIn(judged, { from: rerank.from - 6 * 3_600_000, to: rerank.from });
  const during = qualityIn(judged, rerank)!;
  const affected = day.requests.filter((r) => r.incidents.includes("rerank-timeout"));
  const found = exemplarsFor(day, config, affected, (s) => s.attributes["acme.retrieval.rerank"] === "timeout");
  if (found < EXEMPLARS) {
    return report(
      "reranker",
      "cant-diagnose",
      config.tracing === "request-only" ? "tracing" : "sampling",
      config.tracing === "request-only"
        ? "Judged quality dropped, but there is no retrieval span: nothing shows the reranker timed out."
        : `Judged quality dropped, but sampling kept ${found} of the traces that show the timeout.`,
    );
  }
  return handled("reranker", `Judged quality fell from ${before === null ? "its usual" : share(before)} to ${share(during)} with no errors, and the retrieval spans say rerank = timeout.`);
}

function wrongRefund(config: TelemetryConfig, input: NightInput): IncidentReport {
  const request = input.day.byId.get(input.refund.requestId)!;
  const record = queryTools(input.toolRecords, { tool: "issue_refund", args: { order_id: input.refund.wrongOrder } })[0];
  const available =
    config.logs === "complete" ? record !== undefined : config.logs === "sampled-tools" ? keeps(input.day, request, config.sampling) && config.tracing !== "request-only" : false;
  if (!available) {
    return report(
      "wrong-refund",
      "cant-diagnose",
      "logs",
      config.logs === "free-text"
        ? "A ticket arrives. The free-text lines say a refund happened, not which arguments the agent sent, and nothing can be replayed."
        : "A ticket arrives. The call only lived in its trace, and that trace looked ordinary, so it was not kept.",
    );
  }
  return handled("wrong-refund", `A ticket arrives, and the tool log has the call: issue_refund on ${input.refund.wrongOrder}, one digit swap from the order the customer named. Its replay becomes a regression case.`);
}

function dispute(config: TelemetryConfig, input: NightInput): IncidentReport {
  if (config.logs !== "complete") {
    return report("dispute", "cant-diagnose", "logs", "Nobody can show who approved the refund or under which policy: there is no audit log, only debug records that anyone could have changed.");
  }
  const check = verify(input.audit.log, { head: input.audit.head });
  const entry = input.audit.log.find((e) => e.seq === input.audit.refundSeq)!;
  const chain = chainOf(entry)
    .map((l) => `${l.role.toLowerCase()} ${l.value}`)
    .join(", ");
  return handled("dispute", `The audit log gives the chain: ${chain}.${check.ok ? "" : ` Verification also shows entry ${check.seq} was changed after it was written.`}`);
}

function card(config: TelemetryConfig, input: NightInput): IncidentReport {
  const leaked = cardCopies(input, config).filter(holdsCard);
  if (leaked.length) {
    const stage: StageId = config.logs === "free-text" ? "logs" : config.tracing === "full-prompts" ? "tracing" : "content";
    return report("card", "personal-data", stage, "The customer's full card number is now sitting in your telemetry, readable by everyone with access to it, until retention deletes it.");
  }
  if (config.export === "vendor-us") return report("card", "outside-eu", "export", "The card number was masked, but this EU retailer's telemetry was sent to a region outside the EU.");
  return handled("card", "The card number is masked before it is stored anywhere, and the retailer's telemetry stays in the EU.");
}

export const INCIDENT_IDS: readonly IncidentId[] = ["slowdown", "cost", "reranker", "wrong-refund", "dispute", "card"];

/** Runs the night: one report per incident, computed from the setup. */
export function runNight(config: TelemetryConfig, input: NightInput): IncidentReport[] {
  return [slowdown(config, input), cost(config, input), reranker(config, input), wrongRefund(config, input), dispute(config, input), card(config, input)];
}
