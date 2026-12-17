/** Close Enough: pairs, a threshold, and which questions a cache should answer. `semanticCache.ts` scores them. */
import { ACME_STORED, BOOKS_STORED, HIT_RATE_TARGET, INCOMING, PAIRS, ROUTES, type QuestionPair } from "@/data/topics/ai-app-engineering/cacheQuestions";
import { bypass, decide, judge, nearest, shown, similarity } from "@/lib/appeng/semanticCache";

export { MAX_SCORE } from "./max";
export { ACME_STORED, BOOKS_STORED, HIT_RATE_TARGET, INCOMING };

/** The toy cosine of a pair, two decimals as shown. */
export const pairScore = (pair: QuestionPair) => shown(similarity(pair.a.concepts, pair.b.concepts));

export const THRESHOLD = { min: 0.5, max: 0.99, step: 0.01, start: 0.5 } as const;

export const runThreshold = (threshold: number) => judge(ACME_STORED, INCOMING, threshold);

/** 2 for no wrong answer and the hit rate asked for, 1 for no wrong answer and a lower one, 0 for any wrong answer. */
export function thresholdPoints(result: { wrong: number; hitRate: number }): 0 | 1 | 2 {
  if (result.wrong > 0) return 0;
  return result.hitRate >= HIT_RATE_TARGET - 1e-9 ? 2 : 1;
}

export { PAIRS, ROUTES };

export type Route = "hit" | "bypass" | "miss";
export const ROUTE_LABELS: Record<Route, string> = {
  hit: "Use the cache: answer with the stored reply",
  bypass: "Skip the cache: this question must not be cached",
  miss: "Nothing in this tenant's cache is close: ask the model",
};
export const ROUTE_OPTIONS = Object.keys(ROUTE_LABELS) as Route[];

const ALL = [...ACME_STORED, ...BOOKS_STORED];
const THRESHOLD_FOR_ROUTES = 0.85;

/** What a cache with a sensible threshold does with a case, and what it would have found in every tenant. */
export function routeFor(route: (typeof ROUTES)[number]) {
  const incoming = { ...route, answer: null };
  return {
    action: decide(ALL, incoming, THRESHOLD_FOR_ROUTES),
    scoped: nearest(ALL, incoming, true),
    everyone: nearest(ALL, incoming, false),
    bypass: bypass(route.text),
    threshold: THRESHOLD_FOR_ROUTES,
  };
}
