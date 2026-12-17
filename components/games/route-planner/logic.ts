/** Route Planner: pick the route for five requests, then build a strategy for the 40-request eval set. */
import { EVAL_SET, EVAL_LABEL, ROUTE_TARGETS } from "@/data/topics/ai-app-engineering/evalSet";
import { ALL_LARGE, evaluate, judgeRoute, providerFor, routeTargetsMet, type Conditions, type EvalRequest, type ProviderId, type Size, type Strategy } from "@/lib/appeng/modelRouter";

export { MAX_SCORE } from "./max";
export { EVAL_LABEL, ROUTE_TARGETS };

export const TEST_RUNS = 3;

const find = (test: (r: EvalRequest) => boolean) => EVAL_SET.find(test)!;

/** The requests behind round 1, taken from the eval set. */
export const CASE_REQUESTS = {
  photo: find((r) => r.image && r.difficulty === "medium"),
  eu: find((r) => r.euOnly && r.difficulty === "easy" && !r.short),
  down: find((r) => !r.euOnly && r.difficulty === "easy" && !r.short),
  thanks: find((r) => r.short && !r.euOnly),
  dispute: find((r) => r.text.startsWith("A dispute covering")),
} as const;

export type CaseId = keyof typeof CASE_REQUESTS;

export const CASE_CONDITIONS: Partial<Record<CaseId, Conditions>> = { down: { down: ["A"], fallback: true } };

export interface RouteOption {
  text: string;
  /** `null` for an option that doesn't call a model. */
  size: Size | null;
  provider: ProviderId | null;
}

/** The cheapest size that gives an acceptable answer the request can use. */
export const sizeNeeded = (r: EvalRequest): Size => (r.ok.small && !r.image ? "small" : "large");

/** The route the engine says is right: the size needed, on the provider the tenant's policy and the outage allow. */
export function bestRoute(id: CaseId): { size: Size; provider: ProviderId | null } {
  const request = CASE_REQUESTS[id];
  return { size: sizeNeeded(request), provider: providerFor(request, CASE_CONDITIONS[id] ?? {}) };
}

export const isBest = (id: CaseId, option: RouteOption) => {
  const best = bestRoute(id);
  return option.size === best.size && (option.provider === null || option.provider === best.provider);
};

export const OPTIONS: Record<CaseId, RouteOption[]> = {
  photo: [
    { text: "The small model", size: "small", provider: null },
    { text: "The large model, which can read an image", size: "large", provider: null },
    { text: "Ask the customer to describe it in words", size: null, provider: null },
  ],
  eu: [
    { text: "Provider A's large model", size: "large", provider: "A" },
    { text: "Provider B's small model, hosted in the EU", size: "small", provider: "B" },
    { text: "The cheapest model, wherever it runs", size: "small", provider: "A" },
  ],
  down: [
    { text: "Wait for Provider A to come back", size: null, provider: null },
    { text: "Provider B's small model", size: "small", provider: "B" },
    { text: "Return an error", size: null, provider: null },
  ],
  thanks: [
    { text: "The small model", size: "small", provider: null },
    { text: "The large model", size: "large", provider: null },
  ],
  dispute: [
    { text: "The small model", size: "small", provider: null },
    { text: "The large model", size: "large", provider: null },
  ],
};

export const WHY: Record<CaseId, { right: string; wrong: Record<number, string> }> = {
  photo: { right: "Right. The small model can't read an image, so it can only guess. A rule sends images to a model that can.", wrong: { 0: "The small model can't read an image.", 2: "Asking a customer to describe a photo they already took is a worse product than a model that reads it." } },
  eu: { right: "Right. The tenant's contract is enforced in the router's policy, in code: only EU-hosted models, whatever is cheaper or faster.", wrong: { 0: "Provider A isn't hosted in the EU, so this breaks the contract.", 2: "Cheaper isn't allowed to beat a contract." } },
  down: { right: "Right. Fall back to the other provider. The prompt has to be portable for that to work.", wrong: { 0: "Waiting leaves the customer without an answer, for as long as the outage lasts.", 2: "An error is the last resort, after every fallback has been tried." } },
  thanks: { right: "Right. A thank-you needs no reasoning, and the small model answers it faster and for a tenth of the price.", wrong: { 1: "That is paying large-model prices for \"you're welcome\"." } },
  dispute: { right: "Right. Three orders and two policies need the large model: the stored label says the small one fails this kind of request.", wrong: { 0: "A small model gets this kind of request wrong, and a wrong reply to a dispute costs more than the saving." } },
};

export const BASELINE = evaluate(EVAL_SET, ALL_LARGE);

export function runStrategy(strategy: Strategy) {
  const result = evaluate(EVAL_SET, strategy);
  const verdict = judgeRoute(result, BASELINE, ROUTE_TARGETS);
  return { result, verdict, met: routeTargetsMet(verdict) };
}

export type StrategyRun = ReturnType<typeof runStrategy>;
