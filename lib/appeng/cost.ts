/**
 * What a request costs and what cuts it (lesson A14). The cost of a call is its input tokens times the
 * input price plus its output tokens times the output price; the segments of the prompt are the
 * system prompt, the history, the retrieved chunks and the question. A lever changes a segment, the
 * price of part of it, which model answers, or whether the model is asked at all, and levers interact:
 * prompt caching saves less once the prompt is trimmed, and a reply cache and routing shrink the same
 * requests. Quality comes from the stored labels (routing) and from a stated penalty per lever. All
 * prices, labels and penalties are Illustrative.
 */
import {
  ALL_LARGE,
  ALL_SMALL,
  callSeconds,
  callUsd,
  evaluate,
  inputTokens,
  MODELS,
  type Evaluation,
  type EvalRequest,
  type ModelDef,
  type Segments,
  type Strategy,
} from "./modelRouter";
import { percentile } from "./sim";

export type LeverId = "trim-prompt" | "fewer-chunks" | "short-output" | "prompt-cache" | "reply-cache" | "route" | "small-all" | "batch";

export const LEVER_IDS: readonly LeverId[] = ["trim-prompt", "fewer-chunks", "short-output", "prompt-cache", "reply-cache", "route", "small-all", "batch"];

export interface Lever {
  id: LeverId;
  label: string;
  /** What it does, in a line. */
  does: string;
  /** Points of quality it costs on its own (Illustrative). Routing's loss is computed from the labels instead. */
  qualityPoints: number;
}

export const LEVERS: Record<LeverId, Lever> = {
  "trim-prompt": { id: "trim-prompt", label: "Trim the system prompt and the history", does: "Half the system prompt and half the history go.", qualityPoints: 0.5 },
  "fewer-chunks": { id: "fewer-chunks", label: "Retrieve 4 chunks instead of 8", does: "Half the retrieved text goes.", qualityPoints: 2 },
  "short-output": { id: "short-output", label: "Ask for shorter replies", does: "Replies are about 40% shorter.", qualityPoints: 0.5 },
  "prompt-cache": { id: "prompt-cache", label: "Use the provider's prompt caching", does: "The repeated start of the prompt is billed at a tenth.", qualityPoints: 0 },
  "reply-cache": { id: "reply-cache", label: "Cache replies to repeated questions", does: "A repeated question gets the stored answer: no model call.", qualityPoints: 0.5 },
  route: { id: "route", label: "Route with a cascade", does: "A small model answers first; a failed check escalates to the large one.", qualityPoints: 0 },
  "small-all": { id: "small-all", label: "Use the small model for everything", does: "Every request goes to the small model.", qualityPoints: 0 },
  batch: { id: "batch", label: "Use a batch API", does: "Half price, answered within hours. It only suits work that can wait.", qualityPoints: 0 },
};

/** Segments change by these shares. */
export const SHARES = { trimSystem: 0.5, trimHistory: 0.5, fewerChunks: 0.5, shortOutput: 0.6 } as const;
/** A cached prompt start is billed at this share of the input price (the docs say a tenth or less). */
export const CACHE_READ_SHARE = 0.1;
/** Seconds a reply-cache hit takes. */
export const CACHE_HIT_SECONDS = 0.005;
/** The prefill rate behind `timing`, used to take cached tokens out of the wait. */
const PREFILL_PER_SECOND = 5000;

export const CASCADE: Strategy = { base: "cascade", image: false, classifier: false, short: false };

const has = (levers: readonly LeverId[], id: LeverId) => levers.includes(id);

/** The segments after the levers that change them. */
export function trimmed(segments: Segments, levers: readonly LeverId[]): Segments {
  return {
    system: segments.system * (has(levers, "trim-prompt") ? SHARES.trimSystem : 1),
    history: segments.history * (has(levers, "trim-prompt") ? SHARES.trimHistory : 1),
    retrieved: segments.retrieved * (has(levers, "fewer-chunks") ? SHARES.fewerChunks : 1),
    question: segments.question,
    output: segments.output * (has(levers, "short-output") ? SHARES.shortOutput : 1),
  };
}

/** The start of the prompt that stays the same from call to call: what prompt caching can reuse. */
export const cacheable = (segments: Segments) => segments.system + segments.history;

export const strategyFor = (levers: readonly LeverId[]): Strategy => (has(levers, "small-all") ? ALL_SMALL : has(levers, "route") ? CASCADE : ALL_LARGE);

/** Dollars per segment, for one call of a model: the stacked bar of the waterfall. */
export function segmentCosts(segments: Segments, model: ModelDef, cachedShare = 0) {
  const input = (tokens: number) => (tokens * model.inputPerMillion) / 1_000_000;
  const prefix = cacheable(segments) * cachedShare;
  return {
    system: input(segments.system) * (1 - cachedShare * (1 - CACHE_READ_SHARE)),
    history: input(segments.history) * (1 - cachedShare * (1 - CACHE_READ_SHARE)),
    retrieved: input(segments.retrieved),
    question: input(segments.question),
    output: (segments.output * model.outputPerMillion) / 1_000_000,
    cachedTokens: prefix,
  };
}

export interface LeverRow {
  request: EvalRequest;
  models: string[];
  /** From the reply cache: no model call. */
  cached: boolean;
  acceptable: boolean;
  usd: number;
  seconds: number;
}

export interface LeverResult {
  levers: LeverId[];
  rows: LeverRow[];
  /** Dollars per 1,000 conversations. */
  per1000: number;
  /** Quality as a share of requests answered well, minus the levers' own penalties. */
  qualityPercent: number;
  p95: number;
  evaluation: Evaluation;
}

export function applyLevers(set: readonly EvalRequest[], levers: readonly LeverId[]): LeverResult {
  const changed = set.map((r) => ({ ...r, segments: trimmed(r.segments, levers) }));
  const evaluation = evaluate(changed, strategyFor(levers));
  const caching = has(levers, "prompt-cache");
  const rows = evaluation.answers.map((a, i): LeverRow => {
    if (has(levers, "reply-cache") && set[i].repeat) return { request: set[i], models: [], cached: true, acceptable: set[i].ok.large, usd: 0, seconds: CACHE_HIT_SECONDS };
    let usd = a.usd;
    let seconds = a.seconds;
    if (caching) {
      const tokens = cacheable(a.request.segments);
      for (const id of a.models) {
        const model = MODELS[id];
        usd -= (tokens * model.inputPerMillion * (1 - CACHE_READ_SHARE)) / 1_000_000;
        seconds -= tokens / PREFILL_PER_SECOND / model.speed;
      }
    }
    return { request: set[i], models: a.models, cached: false, acceptable: a.acceptable, usd, seconds };
  });
  const penalty = levers.reduce((sum, id) => sum + LEVERS[id].qualityPoints, 0);
  const total = rows.reduce((sum, r) => sum + r.usd, 0);
  return {
    levers: [...levers],
    rows,
    per1000: rows.length === 0 ? 0 : (total / rows.length) * 1000,
    qualityPercent: (rows.filter((r) => r.acceptable).length / Math.max(1, rows.length)) * 100 - penalty,
    p95: percentile(rows.map((r) => r.seconds), 0.95),
    evaluation,
  };
}

export interface BudgetTargets {
  /** The cost must fall by at least this share. */
  cutShare: number;
  /** Quality may fall by at most this many points. */
  qualityPoints: number;
}

export interface BudgetVerdict {
  cost: boolean;
  quality: boolean;
  latency: boolean;
  cutShare: number;
  qualityLost: number;
}

export function judgeLevers(result: LeverResult, baseline: LeverResult, targets: BudgetTargets): BudgetVerdict {
  const cutShare = baseline.per1000 === 0 ? 0 : 1 - result.per1000 / baseline.per1000;
  const qualityLost = baseline.qualityPercent - result.qualityPercent;
  return {
    cost: cutShare >= targets.cutShare - 1e-9,
    quality: qualityLost <= targets.qualityPoints + 1e-9,
    latency: result.p95 <= baseline.p95 + 1e-9,
    cutShare,
    qualityLost,
  };
}

export const budgetTargetsMet = (v: BudgetVerdict) => Number(v.cost) + Number(v.quality) + Number(v.latency);

/** One call, one lever at a time, for the waterfall: the cost after each step. */
export function waterfall(request: EvalRequest, order: readonly LeverId[]) {
  const steps: { lever: LeverId | null; usd: number; segments: ReturnType<typeof segmentCosts>; model: ModelDef }[] = [];
  const applied: LeverId[] = [];
  const at = (lever: LeverId | null) => {
    const segs = trimmed(request.segments, applied);
    const model = has(applied, "small-all") ? MODELS["a-small"] : has(applied, "route") && request.ok.small && !request.image ? MODELS["a-small"] : MODELS["a-large"];
    const costs = segmentCosts(segs, model, has(applied, "prompt-cache") ? 1 : 0);
    steps.push({ lever, usd: costs.system + costs.history + costs.retrieved + costs.question + costs.output, segments: costs, model });
  };
  at(null);
  for (const lever of order) {
    applied.push(lever);
    at(lever);
  }
  return steps;
}

/** One call's cost in dollars, for the first-lever round's cost profiles. */
export const requestUsd = (segments: Segments, model: ModelDef) => callUsd(model, inputTokens(segments), segments.output);
export const requestSeconds = (segments: Segments, model: ModelDef) => callSeconds(model, inputTokens(segments), segments.output);

/** Money in, money out: the cost of a tenant's month beside what its plan pays. */
export interface Account {
  tenant: string;
  plan: string;
  revenueUsd: number;
  costUsd: number;
}

export const marginOf = ({ revenueUsd, costUsd }: Account) => revenueUsd - costUsd;
export const losingMoney = (accounts: readonly Account[]) => accounts.filter((a) => marginOf(a) < 0);

/** Every set of at most `size` levers, for the tests and for finding what passes. */
export function leverSets(size: number): LeverId[][] {
  const out: LeverId[][] = [];
  const walk = (start: number, chosen: LeverId[]) => {
    out.push([...chosen]);
    if (chosen.length === size) return;
    for (let i = start; i < LEVER_IDS.length; i++) walk(i + 1, [...chosen, LEVER_IDS[i]]);
  };
  walk(0, []);
  return out;
}
