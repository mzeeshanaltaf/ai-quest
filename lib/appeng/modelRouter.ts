/**
 * Model routing (lesson A12): which model answers each request. A strategy is a default route (all
 * large, all small, or a cascade that tries the small model first and escalates when a check fails)
 * plus rules (images, a difficulty classifier, short chats). A tenant's own policy always applies,
 * whatever the strategy: an EU-only tenant may only use EU-hosted models. A provider that is down can
 * be replaced by the other one. Quality labels, difficulty predictions and prices are Illustrative; the
 * routing, the escalation and every total are computed here.
 */
import { FACTS } from "@/data/facts";
import { timing } from "../latency";
import { percentile } from "./sim";

export type ProviderId = "A" | "B";
export type Size = "small" | "large";
export type ModelId = "a-small" | "a-large" | "b-small" | "b-large";

export interface ModelDef {
  id: ModelId;
  provider: ProviderId;
  size: Size;
  label: string;
  /** Hosted in the EU. */
  eu: boolean;
  /** Can read an image. */
  images: boolean;
  /** Illustrative prices in dollars per million tokens. */
  inputPerMillion: number;
  outputPerMillion: number;
  /** How many times faster than the large model it writes. */
  speed: number;
}

const { inputPerMillion: LARGE_IN, outputPerMillion: LARGE_OUT } = FACTS.examplePrice;
/** A small model costs a tenth of a large one (Illustrative). */
const SMALL_SHARE = 0.1;

const model = (id: ModelId, label: string, eu: boolean): ModelDef => {
  const size: Size = id.endsWith("large") ? "large" : "small";
  return {
    id,
    provider: id.startsWith("a") ? "A" : "B",
    size,
    label,
    eu,
    images: size === "large",
    inputPerMillion: size === "large" ? LARGE_IN : LARGE_IN * SMALL_SHARE,
    outputPerMillion: size === "large" ? LARGE_OUT : LARGE_OUT * SMALL_SHARE,
    speed: size === "large" ? 1 : 2.5,
  };
};

export const MODELS: Record<ModelId, ModelDef> = {
  "a-small": model("a-small", "Provider A, small", false),
  "a-large": model("a-large", "Provider A, large", false),
  "b-small": model("b-small", "Provider B, small (EU)", true),
  "b-large": model("b-large", "Provider B, large (EU)", true),
};

export const modelFor = (provider: ProviderId, size: Size): ModelId => `${provider.toLowerCase()}-${size}` as ModelId;

export interface Segments {
  system: number;
  history: number;
  retrieved: number;
  question: number;
  output: number;
}

export const inputTokens = (s: Segments) => s.system + s.history + s.retrieved + s.question;

export interface EvalRequest {
  id: string;
  text: string;
  tenant: string;
  /** The tenant's contract says its data stays in the EU. */
  euOnly: boolean;
  difficulty: "easy" | "medium" | "hard";
  image: boolean;
  /** A short chat turn: "thanks, that's all!" */
  short: boolean;
  segments: Segments;
  /** Stored, Illustrative: would a reviewer accept this model's answer? */
  ok: Record<Size, boolean>;
  /** When the small model's answer is wrong, would the check (validation, citation) notice? */
  caught: boolean;
  /** What the scripted difficulty classifier says. It is right most of the time, not always. */
  predictedHard: boolean;
  /** Asked before: a reply cache would answer it. */
  repeat: boolean;
}

export interface Strategy {
  base: "large" | "small" | "cascade";
  /** Requests with an image go straight to a model that can read one. */
  image: boolean;
  /** Requests the classifier calls hard go to the large model; the rest follow `base`, and a large base is lowered to a small one. */
  classifier: boolean;
  /** Short chat turns go straight to the small model. */
  short: boolean;
}

export const ALL_LARGE: Strategy = { base: "large", image: false, classifier: false, short: false };
export const ALL_SMALL: Strategy = { base: "small", image: false, classifier: false, short: false };

export interface Conditions {
  /** Providers that are down right now. */
  down?: readonly ProviderId[];
  /** Use the other provider when the first choice is down. */
  fallback?: boolean;
}

export interface Route {
  /** The size asked for first. */
  size: Size;
  /** The small model's answer is checked, and a failed check escalates to the large one. */
  cascade: boolean;
  /** Why, in words for the learner. */
  reason: string;
}

/** The size a strategy picks first, before the tenant's policy chooses the provider. */
export function choose(request: EvalRequest, strategy: Strategy): Route {
  if (strategy.image && request.image) return { size: "large", cascade: false, reason: "has an image: rule sends it to a model that can read one" };
  if (strategy.short && request.short) return { size: "small", cascade: false, reason: "a short chat turn: rule sends it to the small model" };
  if (strategy.classifier) {
    if (request.predictedHard) return { size: "large", cascade: false, reason: "the classifier says hard: large model" };
    return { size: "small", cascade: strategy.base === "cascade", reason: "the classifier says easy: small model" };
  }
  if (strategy.base === "cascade") return { size: "small", cascade: true, reason: "cascade: small model first, checked" };
  return { size: strategy.base, cascade: false, reason: strategy.base === "large" ? "default route: large model" : "default route: small model" };
}

/** Which provider serves the call, after the tenant's policy and any outage. `null`: nobody can. */
export function providerFor(request: Pick<EvalRequest, "euOnly">, conditions: Conditions = {}): ProviderId | null {
  const down = conditions.down ?? [];
  const allowed: ProviderId[] = request.euOnly ? ["B"] : ["A", "B"];
  const first = allowed[0];
  if (!down.includes(first)) return first;
  if (!conditions.fallback) return null;
  return allowed.find((p) => !down.includes(p)) ?? null;
}

export const callSeconds = (model: ModelDef, input: number, output: number) => timing({ input, output }).total / model.speed;
export const callUsd = (model: ModelDef, input: number, output: number) => (input * model.inputPerMillion + output * model.outputPerMillion) / 1_000_000;

export interface Answer {
  request: EvalRequest;
  route: Route;
  /** The models called, in order: one, or two when the cascade escalated. */
  models: ModelId[];
  escalated: boolean;
  acceptable: boolean;
  /** `null` unless no model could be reached. */
  failed: "outage" | null;
  usd: number;
  seconds: number;
}

export function answer(request: EvalRequest, strategy: Strategy, conditions: Conditions = {}): Answer {
  const route = choose(request, strategy);
  const provider = providerFor(request, conditions);
  const input = inputTokens(request.segments);
  const output = request.segments.output;
  if (provider === null) return { request, route, models: [], escalated: false, acceptable: false, failed: "outage", usd: 0, seconds: 0 };

  const first = MODELS[modelFor(provider, route.size)];
  let usd = callUsd(first, input, output);
  let seconds = callSeconds(first, input, output);
  const models: ModelId[] = [first.id];
  // A small model can't read an image, whatever the label says.
  let acceptable = request.ok[route.size] && (!request.image || first.images);
  let escalated = false;
  if (route.cascade && !acceptable && request.caught) {
    const large = MODELS[modelFor(provider, "large")];
    usd += callUsd(large, input, output);
    seconds += callSeconds(large, input, output);
    models.push(large.id);
    acceptable = request.ok.large;
    escalated = true;
  }
  return { request, route, models, escalated, acceptable, failed: null, usd, seconds };
}

export interface Evaluation {
  answers: Answer[];
  /** Share of requests answered acceptably. */
  quality: number;
  usd: number;
  p50: number;
  p95: number;
  escalated: number;
}

export function evaluate(set: readonly EvalRequest[], strategy: Strategy, conditions: Conditions = {}): Evaluation {
  const answers = set.map((request) => answer(request, strategy, conditions));
  const seconds = answers.map((a) => a.seconds);
  return {
    answers,
    quality: answers.length === 0 ? 0 : answers.filter((a) => a.acceptable).length / answers.length,
    usd: answers.reduce((sum, a) => sum + a.usd, 0),
    p50: percentile(seconds, 0.5),
    p95: percentile(seconds, 0.95),
    escalated: answers.filter((a) => a.escalated).length,
  };
}

/** Round 2's three targets, against the all-large baseline. */
export interface RouteTargets {
  qualityShare: number;
  costShare: number;
  latencySeconds: number;
}

export interface RouteVerdict {
  quality: boolean;
  cost: boolean;
  latency: boolean;
  /** The numbers behind them, for display. */
  qualityOfBaseline: number;
  costOfBaseline: number;
}

export function judgeRoute(result: Evaluation, baseline: Evaluation, targets: RouteTargets): RouteVerdict {
  const qualityOfBaseline = baseline.quality === 0 ? 0 : result.quality / baseline.quality;
  const costOfBaseline = baseline.usd === 0 ? 0 : result.usd / baseline.usd;
  return {
    quality: qualityOfBaseline >= targets.qualityShare - 1e-9,
    cost: costOfBaseline <= targets.costShare + 1e-9,
    latency: result.p95 <= targets.latencySeconds + 1e-9,
    qualityOfBaseline,
    costOfBaseline,
  };
}

export const routeTargetsMet = (v: RouteVerdict) => Number(v.quality) + Number(v.cost) + Number(v.latency);

/** Every strategy a learner can build, for tests and for finding the ones that pass. */
export function allStrategies(): Strategy[] {
  const out: Strategy[] = [];
  for (const base of ["large", "small", "cascade"] as const)
    for (const image of [false, true])
      for (const classifier of [false, true])
        for (const short of [false, true]) out.push({ base, image, classifier, short });
  return out;
}
