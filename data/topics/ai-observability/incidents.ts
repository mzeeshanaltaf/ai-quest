/**
 * The labelled material of the Intermediate level (lessons I5–I8): the incidents alerts are scored
 * against, the judge's stored verdicts, two weeks of usage with three cost incidents, the provider's
 * usage report, the slow periods of the latency lesson and the collector's settings. Everything a
 * learner reads off it is computed by `lib/obs/`. Simulated and Illustrative. Import it only from
 * lazily loaded code.
 */
import { burnRateRule, costPerTaskRule, dailySpendRule, errorRateRule, evaluateRules, matchIncidents, qualityRule, thumbsDownRule, totalSpendRule, type AlertIncident, type AlertReport, type AlertRule, type Slice } from "@/lib/obs/alerts";
import { classify, fieldsOf, judgeSample, type JudgeSetup, type Slo } from "@/lib/obs/outcomes";
import { DAY_MS, HOUR, usageSeries, type Cell, type ProviderReport, type SeriesConfig, type UsageRow } from "@/lib/obs/spend";
import type { DayRequest } from "@/lib/obs/traffic";
import type { ModelId } from "@/lib/appeng/modelRouter";
import { at, DAY, trafficDay } from "./traffic";

// ---------------------------------------------------------------------------------------------
// Outcomes and online evaluation

export const SLO: Slo = { target: 0.95, windowDays: 28 };

/**
 * The judge reads a sample of replies with a two-line rubric; its verdicts per kind of answer are
 * stored. A real service would judge a smaller share of far more traffic.
 */
export const JUDGE: JudgeSetup = {
  rate: 0.3,
  // German is about 3% of the traffic: at 30% it would hardly ever reach the sample.
  languageRates: { de: 1 },
  lines: ["current-source", "answers-question"],
  stored: {
    right: { "current-source": true, "answers-question": true },
    "stale-policy": { "current-source": false, "answers-question": true },
    guess: { "current-source": false, "answers-question": true },
    refusal: { "current-source": true, "answers-question": false },
  },
  harshRate: 0.02,
};

export const judgedSample = () => judgeSample(trafficDay().requests, JUDGE);

// ---------------------------------------------------------------------------------------------
// The traffic day's incidents, as Alert Desk and the success-rate lesson see them

/** The first request an incident touched: the moment detection is timed from. */
const firstAt = (test: (r: DayRequest) => boolean) => trafficDay().requests.find(test)!.at;

export const alertIncidents = (): AlertIncident[] => [
  { id: "slowdown", title: "Provider A slows into timeouts", from: firstAt((r) => r.incidents.includes("slowdown")), to: DAY.incidents.slowdown.to, slice: { language: "en" }, affects: (r) => r.incidents.includes("slowdown") },
  { id: "refusals", title: "Reply prompt v8 raises refusals", from: firstAt((r) => r.incidents.includes("prompt-change")), to: at(24), slice: { feature: "reply" }, affects: (r) => r.incidents.includes("prompt-change") && r.answer === "refusal" },
  { id: "reranker", title: "The reranker falls back silently", from: DAY.incidents.rerankTimeout.from, to: DAY.incidents.rerankTimeout.to, slice: { feature: "knowledge", language: "en" }, affects: (r) => r.answer === "guess" },
  { id: "german", title: "German answers from the archived policy", from: firstAt((r) => r.incidents.includes("german-retrieval")), to: at(24), slice: { feature: "knowledge", language: "de" }, affects: (r) => r.answer === "stale-policy" },
];

export type AlertKind = "error-rate" | "burn-rate" | "quality" | "thumbs-down";

/** A rule kind's threshold levels, the least sensitive first. */
export const ALERT_OPTIONS: Readonly<Record<AlertKind, { label: string; values: readonly number[]; show: (v: number) => string }>> = {
  "error-rate": { label: "Server errors over … for 5 minutes", values: [0.1, 0.05, 0.015], show: (v) => `${v * 100}%` },
  "burn-rate": { label: "Error budget burning faster than … (last 30 minutes)", values: [6, 2, 1], show: (v) => `${v}×` },
  quality: { label: "Judged quality on the sample under … (last 30 minutes)", values: [0.6, 0.8, 0.95], show: (v) => `${v * 100}%` },
  "thumbs-down": { label: "Thumbs-down over … of replies (last hour)", values: [0.12, 0.06, 0.02], show: (v) => `${v * 100}%` },
};

export const ALERT_KINDS = Object.keys(ALERT_OPTIONS) as AlertKind[];

/** Which level of each rule is on: an index into its values, or `null` for off. */
export type AlertSettings = Readonly<Record<AlertKind, number | null>>;

/** Quality is watched per feature and language, or one language hides inside the average. */
const QUALITY_SLICES: Slice[] = [{ feature: "reply" }, { feature: "knowledge", language: "en" }, { feature: "knowledge", language: "de" }];

export const ALERT_EVALUATION = { from: 0, to: at(24), stepMs: 5 * 60_000, quietMs: 15 * 60_000 };
export const ALERT_GRACE_MS = 30 * 60_000;

const M = 60_000;

export function alertRules(settings: AlertSettings): AlertRule[] {
  const { requests } = trafficDay();
  const value = (kind: AlertKind) => ALERT_OPTIONS[kind].values[settings[kind]!];
  const rules: AlertRule[] = [];
  if (settings["error-rate"] !== null) rules.push(errorRateRule(requests, { id: "error-rate", threshold: value("error-rate"), windowMs: 10 * M, forMs: 5 * M, minCount: 8 }));
  if (settings["burn-rate"] !== null) rules.push(burnRateRule(requests, SLO, { id: "burn-rate", threshold: value("burn-rate"), windowMs: 30 * M, forMs: 0, minCount: 20 }));
  if (settings.quality !== null) rules.push(qualityRule(judgedSample(), { id: "quality", threshold: value("quality"), windowMs: 30 * M, forMs: 0, minCount: 4, slices: QUALITY_SLICES }));
  if (settings["thumbs-down"] !== null) rules.push(thumbsDownRule(requests, { id: "thumbs-down", threshold: value("thumbs-down"), windowMs: 60 * M, forMs: 0, minCount: 25 }));
  return rules;
}

export const runAlerts = (settings: AlertSettings): AlertReport => matchIncidents(evaluateRules(alertRules(settings), ALERT_EVALUATION), alertIncidents(), ALERT_GRACE_MS);

// ---------------------------------------------------------------------------------------------
// Two weeks of spend

const cell = (tenant: string, feature: "reply" | "knowledge" | "ops", requests: number): Cell => {
  const shape = {
    reply: { model: "a-large" as ModelId, calls: 1, input: 1300, cached: 0, output: 180 },
    knowledge: { model: "a-small" as ModelId, calls: 1, input: 9400, cached: 9000, output: 30 },
    ops: { model: "a-large" as ModelId, calls: 2.5, input: 1600, cached: 0, output: 45 },
  }[feature];
  return { tenant, feature, requests, successRate: 0.97, ...shape };
};

const day = (d: number, hour = 0) => d * DAY_MS + hour * HOUR;

export const FORTNIGHT: SeriesConfig = {
  seed: 14,
  days: 14,
  hourWeights: DAY.hourWeights,
  noise: 0.25,
  cells: [
    cell("t-acme", "reply", 60),
    cell("t-acme", "knowledge", 40),
    cell("t-acme", "ops", 20),
    cell("t-bikes", "reply", 8),
    cell("t-bikes", "knowledge", 6),
    cell("t-bikes", "ops", 4),
    cell("t-books", "reply", 25),
    cell("t-books", "knowledge", 18),
    cell("t-books", "ops", 10),
    cell("t-gear", "reply", 28),
    cell("t-gear", "knowledge", 20),
    cell("t-gear", "ops", 10),
  ],
  changes: [
    // A prompt change doubles the reply length, and is rolled back a day later.
    { from: day(4, 9), to: day(5, 9), feature: "reply", output: 2.6 },
    // Not a problem: a campaign brings one tenant more customers.
    { from: day(6, 9), to: day(6, 18), tenant: "t-books", requests: 2.2 },
    // An agent retries a failing tool all afternoon, before alerting had a baseline to go on.
    { from: day(1, 14), to: day(1, 20), tenant: "t-gear", feature: "ops", calls: 5, successRate: 0.5 },
    // The same at a small tenant, a week later: it barely moves the feature, and triples the tenant.
    { from: day(8, 11), to: day(8, 20), tenant: "t-bikes", feature: "ops", calls: 6, successRate: 0.93 },
    // A model alias moves the knowledge feature to the large model, until someone pins it.
    { from: day(11, 8), to: day(12, 8), feature: "knowledge", model: "a-large" },
  ],
};

let fortnight: UsageRow[] | null = null;
export const fortnightRows = () => (fortnight ??= usageSeries(FORTNIGHT));

export const COST_INCIDENTS: readonly AlertIncident[] = [
  { id: "longer-replies", title: "A prompt change doubles reply length", from: day(4, 9), to: day(5, 9), slice: { feature: "reply" } },
  { id: "loop", title: "An agent loops at t-bikes", from: day(8, 11), to: day(8, 20), slice: { tenant: "t-bikes", feature: "ops" } },
  { id: "alias", title: "A model alias moves to a pricier model", from: day(11, 8), to: day(12, 8), slice: { feature: "knowledge" } },
];

export type SpendKind = "monthly-total" | "tenant-daily" | "per-task";

export const SPEND_OPTIONS: Readonly<Record<SpendKind, { label: string; values: readonly number[]; show: (v: number) => string }>> = {
  "monthly-total": { label: "Total spend since the 1st passes …", values: [200, 150, 100], show: (v) => `$${v}` },
  "tenant-daily": { label: "A tenant's spend today is … × its usual", values: [3, 1.4, 1.1], show: (v) => `${v}×` },
  "per-task": { label: "A feature's cost per successful task is … × its usual", values: [3, 1.5, 1.05], show: (v) => `${v}×` },
};

export const SPEND_KINDS = Object.keys(SPEND_OPTIONS) as SpendKind[];
export type SpendSettings = Readonly<Record<SpendKind, number | null>>;

/** Days of history a baseline needs before it says anything. */
export const BASELINE_DAYS = 3;
export const SPEND_EVALUATION = { from: HOUR, to: day(14), stepMs: HOUR, quietMs: 6 * HOUR };
/** A cost incident caught later than this is caught too late. */
export const SPEND_DEADLINE_MS = 2 * HOUR;
export const SPEND_FALSE_LIMIT = 2;

const TENANTS = ["t-acme", "t-bikes", "t-books", "t-gear"].map((tenant) => ({ tenant }));
const FEATURE_SLICES = ["reply", "knowledge", "ops"].map((feature) => ({ feature }));

export function spendRules(settings: SpendSettings): AlertRule[] {
  const rows = fortnightRows();
  const value = (kind: SpendKind) => SPEND_OPTIONS[kind].values[settings[kind]!];
  const rules: AlertRule[] = [];
  if (settings["monthly-total"] !== null) rules.push(totalSpendRule(rows, { id: "monthly-total", thresholdUsd: value("monthly-total") }));
  if (settings["tenant-daily"] !== null) rules.push(dailySpendRule(rows, { id: "tenant-daily", ratio: value("tenant-daily"), slices: TENANTS, minUsd: 0.2, history: BASELINE_DAYS }));
  if (settings["per-task"] !== null) rules.push(costPerTaskRule(rows, { id: "per-task", ratio: value("per-task"), slices: FEATURE_SLICES, windowHours: 2, history: BASELINE_DAYS }));
  return rules;
}

export const runSpendAlerts = (settings: SpendSettings): AlertReport => matchIncidents(evaluateRules(spendRules(settings), SPEND_EVALUATION), COST_INCIDENTS, SPEND_DEADLINE_MS);

// ---------------------------------------------------------------------------------------------
// The traffic day's usage, and the provider's report of it

export function dayUsage(requests: readonly DayRequest[] = trafficDay().requests): UsageRow[] {
  return requests.map((r) => ({
    time: r.at,
    tenant: r.tenant,
    feature: r.feature,
    model: r.model as ModelId,
    requests: 1,
    calls: r.modelCalls,
    input: r.inputTokens,
    cached: r.cachedTokens,
    output: r.outputTokens,
    successes: classify(fieldsOf(r)).cls === "success" ? 1 : 0,
  }));
}

/** A nightly job that summarises the day's tickets, and was never instrumented. */
export const UNTRACKED: readonly ProviderReport[] = [{ model: "a-large", calls: 240, input: 960_000, output: 48_000 }];

/** What the provider billed: every call, the untracked ones included. */
export function providerReport(): ProviderReport[] {
  const rows = dayUsage();
  return (["a-large", "b-large"] as ModelId[]).map((model) => {
    const mine = rows.filter((r) => r.model === model);
    const extra = UNTRACKED.find((u) => u.model === model);
    return {
      model,
      calls: mine.reduce((s, r) => s + r.calls, extra?.calls ?? 0),
      input: mine.reduce((s, r) => s + r.input, extra?.input ?? 0),
      output: mine.reduce((s, r) => s + r.output, extra?.output ?? 0),
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Spend Watch, round 1: five spikes, each a window of the data against its baseline

export interface Spike {
  id: string;
  title: string;
  source: "fortnight" | "day";
  slice: Readonly<Record<string, string>>;
  before: { from: number; to: number };
  after: { from: number; to: number };
}

export const SPIKES: readonly Spike[] = [
  { id: "replies", title: "The reply feature, Thursday into Friday", source: "fortnight", slice: { feature: "reply" }, before: { from: day(3, 9), to: day(4, 9) }, after: { from: day(4, 9), to: day(5, 9) } },
  { id: "books", title: "t-books, a Saturday", source: "fortnight", slice: { tenant: "t-books" }, before: { from: day(5, 9), to: day(5, 18) }, after: { from: day(6, 9), to: day(6, 18) } },
  { id: "agent", title: "The ops agent at t-gear, one afternoon", source: "fortnight", slice: { tenant: "t-gear", feature: "ops" }, before: { from: day(0, 14), to: day(0, 20) }, after: { from: day(1, 14), to: day(1, 20) } },
  { id: "knowledge", title: "The knowledge feature, a Friday", source: "fortnight", slice: { feature: "knowledge" }, before: { from: day(10, 8), to: day(11, 8) }, after: { from: day(11, 8), to: day(12, 8) } },
  { id: "evening", title: "The knowledge feature, one evening", source: "day", slice: { feature: "knowledge" }, before: { from: at(17, 30), to: at(19) }, after: { from: at(19), to: at(20, 30) } },
];

export function spikeRows(spike: Spike, window: "before" | "after"): UsageRow[] {
  const rows = spike.source === "day" ? dayUsage() : fortnightRows();
  const { from, to } = spike[window];
  return rows.filter((r) => r.time >= from && r.time < to && Object.entries(spike.slice).every(([k, v]) => String(r[k as keyof UsageRow]) === v));
}

// ---------------------------------------------------------------------------------------------
// Latency: the target and the three slow spells

export const TTFT_TARGET_MS = 2000;

export interface SlowPeriod {
  id: string;
  label: string;
  from: number;
  to: number;
  /** The fix that fits, and two that fit the other spells. */
  fix: "trim-context" | "stable-prefix" | "shorter-timeout";
}

export const SLOW_PERIODS: readonly SlowPeriod[] = [
  { id: "morning", label: "06:30 to 09:45", from: at(6, 30), to: at(9, 45), fix: "trim-context" },
  { id: "midmorning", label: "10:00 to 10:40", from: at(10), to: at(10, 40), fix: "shorter-timeout" },
  { id: "evening", label: "19:00 to 20:30", from: at(19), to: at(20, 30), fix: "stable-prefix" },
];

export const LATENCY_DIMENSIONS = {
  route: (r: DayRequest) => r.route,
  model: (r: DayRequest) => r.model,
  tenant: (r: DayRequest) => r.tenant,
  "prompt version": (r: DayRequest) => r.promptVersion,
  "cache hit": (r: DayRequest) => (r.cachedTokens > 0 ? "hit" : "miss"),
  "fell back": (r: DayRequest) => (r.fellBack ? "yes" : "no"),
};

export type LatencyDimension = keyof typeof LATENCY_DIMENSIONS;

/** The requests that streamed a reply, with a time to first token. */
export const streamed = (from = 0, to = at(24)) => trafficDay().requests.filter((r) => r.ttftMs !== null && r.at >= from && r.at < to);
