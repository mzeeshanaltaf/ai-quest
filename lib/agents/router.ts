/**
 * Routing (lesson I9): rules in code first, then a classifier's label, used only when its confidence
 * reaches a threshold. The classifier is scripted: each request carries the label and confidence it
 * "returned". Misroutes and fallbacks are counted here.
 */

export interface Classified<L extends string> {
  label: L;
  confidence: number;
}

export interface RouteRule<L extends string> {
  test: RegExp;
  lane: L;
}

export interface Router<L extends string> {
  rules?: readonly RouteRule<L>[];
  /** Below this confidence the classifier's label isn't trusted. */
  threshold: number;
}

/** `lane` is `null` for the fallback: ask a clarifying question, or take the default path. */
export type Routed<L extends string> = { lane: L; by: "rule" | "classifier" } | { lane: null; by: "fallback" };

export function route<L extends string>(text: string, classified: Classified<L>, { rules = [], threshold }: Router<L>): Routed<L> {
  const rule = rules.find((r) => r.test.test(text));
  if (rule) return { lane: rule.lane, by: "rule" };
  return classified.confidence >= threshold ? { lane: classified.label, by: "classifier" } : { lane: null, by: "fallback" };
}

export interface LabelledRequest<L extends string> extends Classified<L> {
  id: string;
  text: string;
  /** Where it really belongs. */
  truth: L;
}

/** The router's record over requests whose right lane is known. A fallback is not a misroute. */
export function evaluateRouter<L extends string>(requests: readonly LabelledRequest<L>[], router: Router<L>) {
  const rows = requests.map((request) => {
    const routed = route(request.text, request, router);
    const outcome = routed.lane === null ? ("fallback" as const) : routed.lane === request.truth ? ("right" as const) : ("misroute" as const);
    return { request, routed, outcome };
  });
  const count = (outcome: (typeof rows)[number]["outcome"]) => rows.filter((r) => r.outcome === outcome).length;
  return { rows, right: count("right"), misroutes: count("misroute"), fallbacks: count("fallback") };
}
