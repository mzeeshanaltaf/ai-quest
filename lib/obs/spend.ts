/**
 * Spend (lesson I6): tokens turned into money, attributed and compared. A usage row is what a span or
 * the gateway's log says about some calls: who, which feature and model, and the input, cached and
 * output tokens. Costs use the model prices of `lib/appeng/modelRouter.ts` (the large model is
 * `FACTS.examplePrice`) and the cached-read share of `lib/appeng/cost.ts`. Prices are Illustrative.
 *
 * `input` includes the cached tokens, as OpenAI and Google report it. A provider that reports them
 * separately (Anthropic) has to be added back first.
 */
import { CACHE_READ_SHARE } from "../appeng/cost";
import { MODELS, type ModelId } from "../appeng/modelRouter";
import { hashSeed, seededRandom } from "../random";
import { groupItems } from "./metrics";

export interface UsageRow {
  /** Ms since the start of the data: the traffic day's midnight, or day 0 of a longer series. */
  time: number;
  tenant: string;
  feature: string;
  model: ModelId;
  requests: number;
  calls: number;
  /** All input tokens, cached ones included. */
  input: number;
  cached: number;
  output: number;
  /** Requests that ended well. */
  successes: number;
}

export function rowUsd(row: Pick<UsageRow, "model" | "input" | "cached" | "output">): number {
  const price = MODELS[row.model];
  const fresh = row.input - row.cached;
  return (fresh * price.inputPerMillion + row.cached * price.inputPerMillion * CACHE_READ_SHARE + row.output * price.outputPerMillion) / 1_000_000;
}

export interface Totals {
  requests: number;
  calls: number;
  input: number;
  cached: number;
  output: number;
  successes: number;
  usd: number;
  perRequest: number;
  perSuccess: number;
  callsPerRequest: number;
  freshPerCall: number;
  outputPerCall: number;
  cachedShare: number;
  /** What these tokens cost, against the same tokens on the cheapest model: 1 is all cheap. */
  priceLevel: number;
}

const CHEAPEST: ModelId = "a-small";

export function totals(rows: readonly UsageRow[]): Totals {
  const sum = { requests: 0, calls: 0, input: 0, cached: 0, output: 0, successes: 0, usd: 0, cheap: 0 };
  for (const r of rows) {
    sum.requests += r.requests;
    sum.calls += r.calls;
    sum.input += r.input;
    sum.cached += r.cached;
    sum.output += r.output;
    sum.successes += r.successes;
    sum.usd += rowUsd(r);
    sum.cheap += rowUsd({ ...r, model: CHEAPEST });
  }
  const { cheap, ...t } = sum;
  const div = (a: number, b: number) => (b === 0 ? 0 : a / b);
  return {
    ...t,
    perRequest: div(t.usd, t.requests),
    perSuccess: div(t.usd, t.successes),
    callsPerRequest: div(t.calls, t.requests),
    freshPerCall: div(t.input - t.cached, t.calls),
    outputPerCall: div(t.output, t.calls),
    cachedShare: div(t.cached, t.input),
    priceLevel: cheap === 0 ? 1 : t.usd / cheap,
  };
}

export type SpendKey = "tenant" | "feature" | "model";

/** Totals per value of one attribute, most expensive first. */
export function spendBy(rows: readonly UsageRow[], key: SpendKey): { key: string; totals: Totals }[] {
  return groupItems(rows, (r) => r[key])
    .map((g) => ({ key: g.key, totals: totals(g.items) }))
    .sort((a, b) => b.totals.usd - a.totals.usd);
}

export type SpikeCause = "longer-replies" | "more-calls" | "pricier-model" | "more-traffic" | "cache-broke";

export const SPIKE_LABEL: Record<SpikeCause, string> = {
  "longer-replies": "Replies got longer",
  "more-calls": "More model calls per request",
  "pricier-model": "A shift to a pricier model",
  "more-traffic": "More traffic",
  "cache-broke": "Fewer cached tokens",
};

/**
 * Why a window cost more than its baseline, read from the breakdown. Traffic is checked first: if a
 * request costs what it did, more requests is the whole story (and no problem).
 */
export function diagnoseSpike(before: Totals, after: Totals): SpikeCause | null {
  const up = (a: number, b: number) => (b === 0 ? 1 : a / b);
  if (up(after.perRequest, before.perRequest) < 1.15) return up(after.requests, before.requests) > 1.4 ? "more-traffic" : null;
  if (up(after.callsPerRequest, before.callsPerRequest) > 1.3) return "more-calls";
  if (up(after.priceLevel, before.priceLevel) > 1.3) return "pricier-model";
  if (before.cachedShare - after.cachedShare > 0.3) return "cache-broke";
  if (up(after.outputPerCall, before.outputPerCall) > 1.3) return "longer-replies";
  return null;
}

export interface ProviderReport {
  model: ModelId;
  calls: number;
  input: number;
  output: number;
}

export interface Gap {
  model: ModelId;
  calls: number;
  input: number;
  output: number;
}

/** Our totals against the provider's usage report: what it billed that no span of ours covers. */
export function reconcile(rows: readonly UsageRow[], report: readonly ProviderReport[]): Gap[] {
  return report.map((r) => {
    const ours = totals(rows.filter((row) => row.model === r.model));
    return { model: r.model, calls: r.calls - ours.calls, input: r.input - ours.input, output: r.output - ours.output };
  });
}

// ---------------------------------------------------------------------------------------------
// A longer series: hourly usage over some days, for alert rules that need a baseline.

export const HOUR = 3_600_000;
export const DAY_MS = 24 * HOUR;

export interface Cell {
  tenant: string;
  feature: string;
  model: ModelId;
  /** Requests in an average busy hour. */
  requests: number;
  calls: number;
  /** Per call. */
  input: number;
  cached: number;
  output: number;
  successRate: number;
}

/** A change from the usual, over a stretch of hours. */
export interface Change {
  from: number;
  to: number;
  tenant?: string;
  feature?: string;
  requests?: number;
  calls?: number;
  output?: number;
  input?: number;
  model?: ModelId;
  successRate?: number;
}

export interface SeriesConfig {
  seed: number;
  days: number;
  cells: readonly Cell[];
  /** Relative traffic in each hour of the day. */
  hourWeights: readonly number[];
  /** Traffic varies by up to this share from hour to hour. */
  noise: number;
  changes: readonly Change[];
}

/** One row per cell and hour. Deterministic for a config. */
export function usageSeries(config: SeriesConfig): UsageRow[] {
  const busiest = Math.max(...config.hourWeights);
  const rows: UsageRow[] = [];
  for (let day = 0; day < config.days; day++) {
    for (let hour = 0; hour < 24; hour++) {
      const time = day * DAY_MS + hour * HOUR;
      for (const cell of config.cells) {
        const rng = seededRandom(hashSeed(`${config.seed}:${day}:${hour}:${cell.tenant}:${cell.feature}`));
        const applied = config.changes.filter((c) => time >= c.from && time < c.to && (c.tenant === undefined || c.tenant === cell.tenant) && (c.feature === undefined || c.feature === cell.feature));
        const factor = (key: "requests" | "calls" | "input" | "output") => applied.reduce((f, c) => f * (c[key] ?? 1), 1);
        const wobble = () => 1 + (rng() * 2 - 1) * config.noise;
        const requests = Math.max(1, Math.round(cell.requests * (config.hourWeights[hour] / busiest) * wobble() * factor("requests")));
        const calls = Math.round(requests * cell.calls * factor("calls"));
        const input = Math.round(calls * cell.input * factor("input") * (1 + (rng() * 2 - 1) * 0.05));
        const output = Math.round(calls * cell.output * factor("output") * (1 + (rng() * 2 - 1) * 0.08));
        const rate = applied.reduce((r, c) => c.successRate ?? r, cell.successRate);
        const model = applied.reduce((m, c) => c.model ?? m, cell.model);
        rows.push({ time, tenant: cell.tenant, feature: cell.feature, model, requests, calls, input, cached: Math.min(input, calls * cell.cached), output, successes: Math.round(requests * rate) });
      }
    }
  }
  return rows;
}
