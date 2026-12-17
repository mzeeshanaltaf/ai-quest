import { describe, expect, it } from "vitest";
import { ASYNC_CAP, SYNC_WORKERS } from "@/data/topics/ai-app-engineering/traffic";
import type { KeyChip } from "@/lib/appeng/cache";
import { MAX_SCORE as CACHE_MAX } from "./cache-key/max";
import { ENDPOINTS, judgeKey, runWeek, TTL_HOURS } from "./cache-key/logic";
import { MAX_SCORE as CLOSE_MAX } from "./close-enough/max";
import { pairScore, PAIRS, ROUTE_OPTIONS, ROUTES, routeFor, runThreshold, thresholdPoints } from "./close-enough/logic";
import { MAX_SCORE as CONCURRENCY_MAX } from "./concurrency-lab/max";
import { rowTimes, runServer, snippetRounds, SNIPPETS, targetsMet as serverTargets } from "./concurrency-lab/logic";
import { MAX_SCORE as JOB_MAX } from "./job-board/max";
import { featureRounds, FEATURES, runQueue, STORY_JOBS, targetsMet as queueTargets } from "./job-board/logic";
import { MAX_SCORE as LIMIT_MAX } from "./limit-setter/max";
import { FREE_RPM, FREE_TOKENS, predictionRounds, PRO_RPM, PRO_TOKENS, RESPONSES, runPlans } from "./limit-setter/logic";

describe("Concurrency Lab", () => {
  it("is worth 5 code reviews and 3 targets", () => {
    expect(CONCURRENCY_MAX).toBe(SNIPPETS.length + 3);
  });

  it("has one right answer per snippet, and every kind of mistake appears", () => {
    expect(new Set(SNIPPETS.map((s) => s.verdict))).toEqual(new Set(["fine", "blocks", "sequential", "floods"]));
    expect(SNIPPETS.filter((s) => s.verdict === "blocks")).toHaveLength(2);
    for (const round of snippetRounds) expect(round.options[round.answer].why).toBe(round.snippet.why);
  });

  it("keeps each snippet short, and names the functions from the facts", () => {
    for (const s of SNIPPETS) expect(s.code.split("\n").length).toBeLessThanOrEqual(8);
    expect(SNIPPETS.find((s) => s.id === "no-limit")!.code).toContain("asyncio.gather");
  });

  it("takes the time of the slowest when calls run together", () => {
    expect(rowTimes([1, 2, 3])).toEqual({ together: 3, oneByOne: 6 });
  });

  it("reaches full marks with an async cap, and never with sync workers", () => {
    const full = Array.from({ length: ASYNC_CAP.max }, (_, i) => i + 1).filter((cap) => serverTargets(runServer({ kind: "async", cap })) === 3);
    expect(full.length).toBeGreaterThan(0);
    for (let workers = SYNC_WORKERS.min; workers <= SYNC_WORKERS.max; workers++) {
      expect(serverTargets(runServer({ kind: "sync", workers }))).toBeLessThan(3);
    }
  });
});

describe("Job Board", () => {
  it("is worth 6 features and 3 targets", () => {
    expect(JOB_MAX).toBe(FEATURES.length + 3);
  });

  it("uses every place at least once, and the manual and the welcome email are jobs", () => {
    expect(new Set(FEATURES.map((f) => f.place))).toEqual(new Set(["request", "job", "scheduled", "batch"]));
    expect(FEATURES.find((f) => f.id === "manual")!.place).toBe("job");
    expect(featureRounds[0].options[featureRounds[0].answer].why).toBe(FEATURES[0].why);
  });

  it("can reach all three targets, and the story jobs exist", () => {
    const run = runQueue({ workers: 5, maxAttempts: 3, idempotent: true });
    expect(queueTargets(run)).toBe(3);
    for (const id of STORY_JOBS) expect(run.results.some((r) => r.id === id)).toBe(true);
  });

  it("scores a poor first setting low", () => {
    expect(queueTargets(runQueue({ workers: 2, maxAttempts: 4, idempotent: false }))).toBe(0);
  });
});

describe("Cache Key", () => {
  it("is worth 3 keys at 2 points and 2 freshness targets", () => {
    expect(CACHE_MAX).toBe(ENDPOINTS.length * 2 + 2);
  });

  it("scores each endpoint's best key 2, a leak 0, and no cache 1", () => {
    for (const endpoint of ENDPOINTS) {
      expect(judgeKey(endpoint, endpoint.best as KeyChip[]).points).toBe(2);
      expect(judgeKey(endpoint, null).points).toBe(1);
      // A key that is safe but splits requests that could share an entry.
      expect(judgeKey(endpoint, [...(endpoint.best as KeyChip[]), "temperature"]).points).toBe(1);
      expect(judgeKey(endpoint, ["timestamp"]).points).toBe(1);
    }
    expect(judgeKey(ENDPOINTS[0], ["question", "promptVersion", "model"]).points).toBe(0);
    expect(judgeKey(ENDPOINTS[2], ["question", "tenant", "promptVersion", "model"]).points).toBe(0);
    expect(judgeKey(ENDPOINTS[0], ["question", "promptVersion", "model"]).firstWrong?.served).toBe("leak-tenant");
  });

  it("scores both freshness targets only with invalidation", () => {
    const scores = TTL_HOURS.flatMap((h) => [false, true].map((v) => ({ h, v, met: runWeek(h, v).met })));
    expect(scores.filter((s) => s.met === 2).every((s) => s.v)).toBe(true);
    expect(scores.some((s) => s.met === 2)).toBe(true);
    expect(scores.filter((s) => !s.v).every((s) => s.met < 2)).toBe(true);
  });
});

describe("Close Enough", () => {
  it("is worth 6 pairs, 2 for the threshold and 3 routes", () => {
    expect(CLOSE_MAX).toBe(PAIRS.length + 2 + ROUTES.length);
  });

  it("shows a high score for the pairs that need different answers", () => {
    const different = PAIRS.filter((p) => !p.same).map(pairScore);
    const same = PAIRS.filter((p) => p.same).map(pairScore);
    expect(Math.min(...different)).toBeGreaterThanOrEqual(0.8);
    expect(Math.min(...same)).toBeGreaterThanOrEqual(0.9);
    // The wrong pairs are as close as the right ones, or closer: score alone can't tell them apart.
    expect(Math.max(...different)).toBeGreaterThanOrEqual(Math.min(...same));
  });

  it("scores the threshold 2 inside the window, 0 too low and 1 too high", () => {
    expect(thresholdPoints(runThreshold(0.85))).toBe(2);
    expect(thresholdPoints(runThreshold(0.5))).toBe(0);
    expect(thresholdPoints(runThreshold(0.99))).toBe(1);
  });

  it("answers each routing case as the lesson says, and asks about all three", () => {
    expect(new Set(ROUTES.map((r) => r.answer))).toEqual(new Set(ROUTE_OPTIONS));
    for (const route of ROUTES) expect(routeFor(route).action).toBe(route.answer);
    const books = routeFor(ROUTES.find((r) => r.tenant === "t-books")!);
    expect(books.everyone!.entry.tenant).toBe("t-acme");
    expect(books.scoped!.entry.tenant).toBe("t-books");
  });
});

describe("Limit Setter", () => {
  it("is worth 5 predictions, 3 targets and 1 response", () => {
    expect(LIMIT_MAX).toBe(5 + 3 + 1);
  });

  it("asks about five requests, with both outcomes among them", () => {
    const rounds = predictionRounds();
    expect(rounds).toHaveLength(5);
    expect(new Set(rounds.map((r) => r.row.allowed))).toEqual(new Set([true, false]));
  });

  it("has exactly one right response", () => {
    expect(RESPONSES.filter((r) => r.right)).toHaveLength(1);
  });

  it("scores full marks for a good setting, and fewer for no token limits", () => {
    const good = runPlans({ free: { rpm: 15, tokens: 250_000 }, pro: { rpm: 90, tokens: 1_500_000 } });
    expect(good.met).toBe(3);
    const open = runPlans({ free: { rpm: FREE_RPM[FREE_RPM.length - 1], tokens: FREE_TOKENS[FREE_TOKENS.length - 1] }, pro: { rpm: PRO_RPM[PRO_RPM.length - 1], tokens: PRO_TOKENS[PRO_TOKENS.length - 1] } });
    expect(open.met).toBe(1);
    expect(open.verdict.noOrdinaryTurnedAway).toBe(true);
  });
});
