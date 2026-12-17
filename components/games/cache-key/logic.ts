/** Cache Key: build a key for three endpoints, then keep a cache fresh. `lib/appeng/cache.ts` replays the logs. */
import { CACHE_ENDPOINTS, FRESH_HIT_TARGET, HELP_WEEK, TTL_HOURS, type Endpoint3 } from "@/data/topics/ai-app-engineering/traffic";
import { bestKeys, replay, type KeyChip, type ReplayResult, type ReplayRow, type Served } from "@/lib/appeng/cache";

export { MAX_SCORE } from "./max";
export { FRESH_HIT_TARGET, TTL_HOURS };

export const ENDPOINTS: readonly Endpoint3[] = CACHE_ENDPOINTS;

const best = new Map<string, ReturnType<typeof bestKeys>>();
/** The best hit rate any safe key reaches on this endpoint's log. */
export function bestFor(endpoint: Endpoint3) {
  if (!best.has(endpoint.id)) best.set(endpoint.id, bestKeys(endpoint.log));
  return best.get(endpoint.id)!;
}

export interface KeyVerdict {
  /** 2 for the best hit rate with no wrong answer, 1 for a safe key that hits less, 0 for any wrong answer. */
  points: 0 | 1 | 2;
  result: ReplayResult | null;
  best: ReturnType<typeof bestKeys>;
  /** The first answer that went to the wrong person or place. */
  firstWrong: ReplayRow | null;
}

/** `null` chips means "don't cache this": no wrong answer, and no hits. */
export function judgeKey(endpoint: Endpoint3, chips: readonly KeyChip[] | null): KeyVerdict {
  const top = bestFor(endpoint);
  if (chips === null) return { points: 1, result: null, best: top, firstWrong: null };
  const result = replay(endpoint.log, { chips });
  const firstWrong = result.rows.find((r) => r.served !== "hit" && r.served !== "miss") ?? null;
  const points = result.wrongTotal > 0 ? 0 : result.hitRate >= top.hitRate - 1e-9 ? 2 : 1;
  return { points, result, best: top, firstWrong };
}

export const WRONG_LABELS: Record<Exclude<Served, "hit" | "miss">, string> = {
  "leak-tenant": "went to another tenant",
  "leak-user": "went to another person",
  stale: "was out of date",
  mixup: "answered a different question, prompt or model",
};

export const TEST_RUNS = 3;

export interface FreshResult {
  result: ReplayResult;
  noStale: boolean;
  hitRateMet: boolean;
  met: number;
}

export function runWeek(ttlHours: number, invalidate: boolean): FreshResult {
  const chips: KeyChip[] = ["question", "tenant", "promptVersion", "model"];
  const result = replay(HELP_WEEK, { chips, ttlSeconds: ttlHours * 3600, versioned: invalidate });
  const noStale = result.wrong.stale === 0;
  const hitRateMet = result.hitRate >= FRESH_HIT_TARGET;
  return { result, noStale, hitRateMet, met: Number(noStale) + Number(hitRateMet) };
}

export const firstStale = (result: ReplayResult) => result.rows.find((r) => r.served === "stale") ?? null;
