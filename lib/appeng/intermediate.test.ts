import { describe, expect, it } from "vitest";
import { ACME_STORED, BOOKS_STORED, HIT_RATE_TARGET, INCOMING, PAIRS, ROUTES } from "@/data/topics/ai-app-engineering/cacheQuestions";
import * as T from "@/data/topics/ai-app-engineering/traffic";
import { allChipSets, bestKeys, buildKey, normalizeQuestion, replay, type KeyChip } from "./cache";
import { runJobs, statusAt, targetsMet as jobTargets } from "./jobs";
import { createGuard, createLimiter, judgeDay, limitedResponse, replayDay, runTimeline, verdictsMet, type DayPlan, type PlanSettings } from "./ratelimit";
import { bypass, decide, judge, nearest, shown } from "./semanticCache";
import { oneByOneSeconds, percentile, runLane, simulate, targetsMet as simTargets, togetherSeconds } from "./sim";

describe("the simulator (I6)", () => {
  const sync = (workers: number) => simulate(T.BURST, { kind: "sync", workers }, T.SIM_OPTIONS);
  const async_ = (cap: number) => simulate(T.BURST, { kind: "async", cap }, T.SIM_OPTIONS);

  it("serves requests first come, first served, whatever the setting", () => {
    for (const setting of [{ kind: "sync", workers: 4 }, { kind: "async", cap: 12 }] as const) {
      const starts = simulate(T.BURST, setting, T.SIM_OPTIONS).outcomes.map((o) => o.start);
      expect(starts).toEqual([...starts].sort((a, b) => a - b));
    }
    // Eight requests at once on four workers: four start now, four start when the first four end.
    const eight = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, arrival: 0, input: 1500, output: 100 }));
    const { outcomes } = simulate(eight, { kind: "sync", workers: 4 }, T.SIM_OPTIONS);
    expect(outcomes.slice(0, 4).every((o) => o.start === 0)).toBe(true);
    expect(outcomes.slice(4).every((o) => o.start === outcomes[0].end)).toBe(true);
  });

  it("gives the same result for the same setting", () => {
    expect(async_(18)).toEqual(async_(18));
  });

  it("is met by an async setting on all three targets", () => {
    const met = Array.from({ length: 64 }, (_, i) => i + 1).filter((cap) => simTargets(async_(cap)) === 3);
    expect(met.length).toBeGreaterThan(2);
    expect(met).toContain(20);
    expect(Math.max(...met)).toBe(T.PROVIDER.concurrency);
  });

  it("is never met on latency by a sync setting", () => {
    for (let workers = T.SYNC_WORKERS.min; workers <= T.SYNC_WORKERS.max; workers++) {
      expect(sync(workers).met.latency).toBe(false);
    }
  });

  it("gets 429s from the provider when async has no sensible cap, and none otherwise", () => {
    expect(async_(64).refused).toBeGreaterThan(0);
    expect(async_(64).met.noRefusals).toBe(false);
    expect(async_(21).refused).toBeGreaterThan(0);
    expect(async_(T.PROVIDER.concurrency).refused).toBe(0);
    expect(sync(16).refused).toBe(0);
  });

  it("leaves slow settings with requests that time out", () => {
    expect(sync(1).met.allAnswered).toBe(false);
    expect(async_(1).answered).toBeLessThan(T.BURST_SIZE);
  });

  it("measures percentiles by nearest rank", () => {
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.95)).toBe(10);
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.5)).toBe(5);
    expect(percentile([], 0.5)).toBe(0);
  });

  it("runs independent calls together in the time of the slowest", () => {
    expect(togetherSeconds([1, 2, 3])).toBe(3);
    expect(oneByOneSeconds([1, 2, 3])).toBe(6);
  });

  it("holds a lane's answers while a blocking call runs", () => {
    const calls = [
      { id: "a", start: 0, seconds: 3 },
      { id: "b", start: 0, seconds: 1.5 },
      { id: "c", start: 0, seconds: 6 },
    ];
    const fine = runLane(calls);
    expect(fine.map((r) => r.handled)).toEqual([3, 1.5, 6]);
    const blocked = runLane(calls, { at: 1, seconds: 2 });
    // b and a would have been handled inside 1–3 s: they wait until the block ends. c is untouched.
    expect(blocked.map((r) => r.handled)).toEqual([3, 3, 6]);
  });
});

describe("background jobs (I7)", () => {
  const run = (workers: number, maxAttempts: number, idempotent: boolean) => runJobs(T.INGEST, { workers, maxAttempts, idempotent });

  it("is met on all three targets by a setting", () => {
    const result = run(5, 3, true);
    expect(jobTargets(result)).toBe(3);
    expect(result.deadLetter.map((r) => r.id)).toEqual(["d-14"]);
    expect(result.deadLetter[0].attempts).toBe(3);
  });

  it("is met only by a few settings", () => {
    const winners: string[] = [];
    for (let w = T.WORKERS.min; w <= T.WORKERS.max; w++)
      for (let a = T.ATTEMPTS.min; a <= T.ATTEMPTS.max; a++)
        for (const idem of [true, false]) if (jobTargets(run(w, a, idem)) === 3) winners.push(`${w}/${a}/${idem}`);
    expect(winners.length).toBeGreaterThan(0);
    for (const key of winners) {
      const [w, a, idem] = key.split("/");
      expect(Number(w)).toBeGreaterThanOrEqual(5);
      expect([2, 3]).toContain(Number(a));
      expect(idem).toBe("true");
    }
  });

  it("duplicates chunks after the crash when writes are not idempotent", () => {
    const append = run(5, 3, false);
    const crashed = T.INGEST.jobs.find((j) => j.id === T.INGEST.crash!.jobId)!;
    expect(append.duplicates).toBe(crashed.chunks);
    expect(append.results.find((r) => r.id === crashed.id)!.chunks).toBe(crashed.chunks * 2);
    expect(append.met.noDuplicates).toBe(false);
    expect(run(5, 3, true).duplicates).toBe(0);
  });

  it("brings the crashed job back only after the visibility timeout", () => {
    const events = run(5, 3, true).events.filter((e) => e.jobId === "d-08");
    const start = events.find((e) => e.kind === "start")!;
    const back = events.find((e) => e.kind === "back-on-queue")!;
    expect(back.at - start.at).toBe(T.INGEST.visibilitySeconds);
    expect(events.filter((e) => e.kind === "start")).toHaveLength(2);
  });

  it("gives up on a corrupt file only after every attempt it is allowed", () => {
    expect(run(5, 5, true).deadLetter[0].attempts).toBe(5);
    expect(run(5, 5, true).met.corruptParked).toBe(false);
    expect(run(5, 1, true).deadLetter.length).toBeGreaterThan(1);
  });

  it("misses the deadline with too few workers, and ends no job twice", () => {
    expect(run(3, 3, true).met.deadline).toBe(false);
    for (const r of run(6, 3, true).results) expect(["done", "dead"]).toContain(r.status);
  });

  it("follows a job's status as a client polling would", () => {
    const result = run(5, 3, true);
    const events = result.events.filter((e) => e.jobId === "d-05");
    const start = events.find((e) => e.kind === "start")!;
    expect(statusAt(result, "d-05", -1).status).toBe("queued");
    expect(statusAt(result, "d-05", start.at).status).toBe("running");
    expect(statusAt(result, "d-05", 1000).status).toBe("done");
    expect(statusAt(result, "d-14", 1000).status).toBe("failed");
  });
});

describe("caching (I8)", () => {
  const key = (...chips: KeyChip[]) => chips;
  const [help, summary, order] = T.CACHE_ENDPOINTS;

  it("tidies a question before it is part of a key", () => {
    expect(normalizeQuestion("  What IS  your returns window?  ")).toBe("what is your returns window");
    expect(normalizeQuestion("What is your returns window")).toBe("what is your returns window");
  });

  it("finds the best key for each endpoint, and it is the one the lesson teaches", () => {
    for (const endpoint of T.CACHE_ENDPOINTS) {
      const best = bestKeys(endpoint.log);
      const mine = replay(endpoint.log, { chips: endpoint.best as KeyChip[] });
      expect(mine.wrongTotal).toBe(0);
      expect(mine.hitRate).toBeCloseTo(best.hitRate, 9);
      // Every best key has no wrong answers, and none holds a field that never repeats.
      for (const chips of best.chips) {
        expect(chips).not.toContain("timestamp");
        expect(chips).not.toContain("requestId");
        expect(chips).not.toContain("temperature");
      }
    }
    expect(bestKeys(help.log).chips).toEqual([help.best]);
    expect(bestKeys(summary.log).chips).toEqual([summary.best]);
    for (const chips of bestKeys(order.log).chips) expect(chips).toContain("user");
  });

  it("leaks across tenants when the key leaves out the tenant", () => {
    const loose = replay(help.log, { chips: key("question", "promptVersion", "model") });
    expect(loose.wrong["leak-tenant"]).toBeGreaterThan(0);
    const leaked = loose.rows.find((r) => r.served === "leak-tenant")!;
    expect(leaked.from!.tenant).not.toBe(leaked.request.tenant);
    expect(leaked.from!.reply).not.toBe(leaked.request.reply);
  });

  it("leaks across users when a personal answer's key leaves out the user", () => {
    const loose = replay(order.log, { chips: key("question", "tenant", "promptVersion", "model") });
    expect(loose.wrong["leak-user"]).toBeGreaterThan(0);
  });

  it("serves a different question's answer when the question is not in the key", () => {
    expect(replay(summary.log, { chips: key("tenant", "promptVersion", "model") }).wrong.mixup).toBeGreaterThan(0);
    expect(replay(help.log, { chips: key("question", "tenant", "model") }).wrong.mixup).toBeGreaterThan(0);
  });

  it("never hits when the key holds a timestamp or a request ID", () => {
    expect(replay(help.log, { chips: [...(help.best as KeyChip[]), "timestamp"] }).hits).toBe(0);
    expect(replay(help.log, { chips: [...(help.best as KeyChip[]), "requestId"] }).hits).toBe(0);
    expect(replay(help.log, { chips: [...(help.best as KeyChip[]), "temperature"] }).hitRate).toBeLessThan(replay(help.log, { chips: help.best as KeyChip[] }).hitRate);
  });

  it("saves time and money only on right answers", () => {
    const good = replay(help.log, { chips: help.best as KeyChip[] });
    expect(good.savedUsd).toBeGreaterThan(0);
    expect(good.savedSeconds).toBeGreaterThan(good.hits * 2);
    expect(replay(help.log, { chips: [...(help.best as KeyChip[]), "requestId"] }).savedUsd).toBe(0);
  });

  it("is met on both freshness targets only by invalidating", () => {
    const chips = help.best as KeyChip[];
    const meets = (ttlHours: number, versioned: boolean) => {
      const r = replay(T.HELP_WEEK, { chips, ttlSeconds: ttlHours * 3600, versioned });
      return r.wrong.stale === 0 && r.hitRate >= T.FRESH_HIT_TARGET;
    };
    const winners = T.TTL_HOURS.flatMap((h) => [false, true].filter((v) => meets(h, v)).map((v) => ({ h, v })));
    expect(winners.length).toBeGreaterThan(1);
    expect(winners.every((w) => w.v)).toBe(true);
    // Without invalidation, every TTL serves a stale answer once the policy changes.
    for (const h of T.TTL_HOURS) expect(replay(T.HELP_WEEK, { chips, ttlSeconds: h * 3600 }).wrong.stale).toBeGreaterThan(0);
    // A TTL that is too short gives away the hits.
    expect(replay(T.HELP_WEEK, { chips, ttlSeconds: 3600, versioned: true }).hitRate).toBeLessThan(T.FRESH_HIT_TARGET);
  });

  it("makes old entries unreachable by putting the version in the key", () => {
    const [before, after] = T.HELP_WEEK.filter((r) => r.question.toLowerCase().includes("window") && Math.abs(r.at - T.POLICY_CHANGE_AT) < 1000);
    expect(buildKey(before, ["question"], true)).not.toBe(buildKey(after, ["question"], true));
    expect(buildKey(before, ["question"])).toBe(buildKey(after, ["question"]));
  });

  it("evicts the entry used longest ago when it is full", () => {
    const result = replay(help.log, { chips: help.best as KeyChip[], maxEntries: 3 });
    expect(result.evictions).toBeGreaterThan(0);
    expect(result.hitRate).toBeLessThan(replay(help.log, { chips: help.best as KeyChip[] }).hitRate);
  });

  it("tries every set of chips", () => {
    expect(allChipSets()).toHaveLength(256);
  });
});

describe("semantic caching (I9)", () => {
  const rateAt = (threshold: number) => judge(ACME_STORED, INCOMING, threshold);
  const thresholds = Array.from({ length: 50 }, (_, i) => Math.round((0.5 + i * 0.01) * 100) / 100);

  it("has a window of thresholds that reaches the target with no wrong answer", () => {
    const winners = thresholds.filter((t) => rateAt(t).wrong === 0 && rateAt(t).hitRate >= HIT_RATE_TARGET);
    expect(winners.length).toBeGreaterThan(4);
    expect(winners).toContain(0.85);
    expect(Math.max(...winners)).toBeLessThan(0.95);
  });

  it("serves a wrong answer at the lowest setting, and loses hits at the highest", () => {
    expect(rateAt(thresholds[0]).wrong).toBeGreaterThan(0);
    expect(rateAt(0.99).hitRate).toBeLessThan(HIT_RATE_TARGET);
    expect(rateAt(0.99).missedChances).toBeGreaterThan(0);
  });

  it("scores a wrong answer for no setting above the window", () => {
    for (const t of thresholds.filter((x) => x >= 0.85)) expect(rateAt(t).wrong).toBe(0);
  });

  it("scores pairs that need different answers highly, and the negation pair as identical", () => {
    const scores = Object.fromEntries(PAIRS.map((p) => [p.id, shown(nearest([{ id: "a", tenant: "x", text: p.a.text, concepts: p.a.concepts, answer: "a" }], { id: "b", tenant: "x", text: p.b.text, concepts: p.b.concepts, answer: null })!.score)]));
    expect(scores["p-negation"]).toBe(1);
    expect(scores["p-boots-gift"]).toBeGreaterThanOrEqual(0.75);
    expect(scores["p-window"]).toBeGreaterThan(scores["p-boots-gift"]);
    expect(PAIRS.filter((p) => p.same)).toHaveLength(3);
  });

  it("never lets a t-books question hit a t-acme entry", () => {
    const all = [...ACME_STORED, ...BOOKS_STORED];
    for (const route of ROUTES.filter((r) => r.tenant === "t-books")) {
      const incoming = { ...route, answer: null };
      expect(nearest(all, incoming, false)!.entry.tenant).toBe("t-acme");
      expect(nearest(all, incoming)!.entry.tenant).toBe("t-books");
      expect(decide(all, incoming, 0.85)).toBe("miss");
      expect(judge(all, [incoming], 0.5).rows[0].hit?.tenant ?? "t-books").toBe("t-books");
    }
  });

  it("decides each route case as the lesson says", () => {
    const all = [...ACME_STORED, ...BOOKS_STORED];
    for (const route of ROUTES) expect(decide(all, { ...route, answer: null }, 0.85)).toBe(route.answer);
  });

  it("bypasses personal and changing questions", () => {
    expect(bypass("Where is my order A-10234?").skip).toBe(true);
    expect(bypass("What is the status of the delivery?").skip).toBe(true);
    expect(bypass("What's your returns window?").skip).toBe(false);
  });

  it("only offers paraphrases that really share an answer", () => {
    for (const i of INCOMING.filter((x) => x.kind === "paraphrase")) expect(ACME_STORED.some((s) => s.answer === i.answer)).toBe(true);
    for (const i of INCOMING.filter((x) => x.kind !== "paraphrase")) expect(i.answer).toBeNull();
  });
});

describe("rate limiting (I10)", () => {
  it("allows a burst up to the bucket's size, then says how long to wait", () => {
    const rows = runTimeline(T.BUCKET, [0, 0, 0, 0, 0, 0, 1]);
    expect(rows.map((r) => r.allowed)).toEqual([true, true, true, true, true, false, true]);
    expect(rows[5].retryAfter).toBe(1);
    expect(rows[4].remaining).toBe(0);
  });

  it("predicts the five marked requests in the timeline", () => {
    const rows = runTimeline(T.BUCKET, T.BUCKET_TIMELINE.times);
    const marked = T.BUCKET_TIMELINE.marked.map((i) => rows[i].allowed);
    expect(marked).toEqual([true, true, false, false, true]);
    expect(rows[6].retryAfter).toBeGreaterThanOrEqual(1);
  });

  it("answers the review's bucket question", () => {
    const rows = runTimeline({ kind: "bucket", capacity: 3, refillPerSecond: 1 }, [0, 0, 0, 0, 1.5]);
    expect(rows.map((r) => r.allowed)).toEqual([true, true, true, false, true]);
  });

  it("lets a burst of double the limit through at the edge of a fixed window, but not a sliding one", () => {
    const times = [9.9, 9.9, 9.9, 9.9, 9.9, 10.1, 10.1, 10.1, 10.1, 10.1];
    const fixed = runTimeline({ kind: "fixed", limit: 5, windowSeconds: 10 }, times);
    expect(fixed.every((r) => r.allowed)).toBe(true);
    const sliding = runTimeline({ kind: "sliding", limit: 5, windowSeconds: 10 }, times);
    expect(sliding.filter((r) => r.allowed)).toHaveLength(5);
    expect(sliding[5].retryAfter).toBe(10);
  });

  it("tells a fixed window's caller to wait for the next window", () => {
    const rows = runTimeline({ kind: "fixed", limit: 2, windowSeconds: 10 }, [1, 2, 3]);
    expect(rows[2]).toMatchObject({ allowed: false, retryAfter: 7 });
  });

  it("counts a key's use apart from other keys, and never counts what it turns away", () => {
    const limiter = createLimiter({ kind: "fixed", limit: 1, windowSeconds: 60 });
    expect(limiter.check("a", 0).allowed).toBe(true);
    expect(limiter.check("a", 1).allowed).toBe(false);
    expect(limiter.check("b", 1).allowed).toBe(true);
    expect(limiter.check("a", 61).allowed).toBe(true);
  });

  it("limits tokens as well as requests", () => {
    const guard = createGuard({ requests: { kind: "sliding", limit: 100, windowSeconds: 60 }, tokens: { kind: "fixed", limit: 1000, windowSeconds: 86_400 } });
    expect(guard.check("u", 0, 600).allowed).toBe(true);
    const huge = guard.check("u", 1, 600);
    expect(huge).toMatchObject({ allowed: false, reason: "tokens" });
    expect(huge.retryAfter).toBeGreaterThan(80_000);
    // The turned-away request wasn't counted, so a small one still fits.
    expect(guard.check("u", 2, 300).allowed).toBe(true);
  });

  it("answers 429 with Retry-After and the limit headers", () => {
    const limiter = createLimiter({ kind: "fixed", limit: 1, windowSeconds: 20 });
    limiter.check("u", 0);
    const decision = limiter.check("u", 5);
    const response = limitedResponse(decision, "req-1");
    expect(response.status).toBe(429);
    expect(response.headers).toMatchObject({ "Retry-After": "15", "x-ratelimit-limit": "1", "x-ratelimit-remaining": "0" });
    expect(response.body).toMatchObject({ code: "rate_limited", request_id: "req-1", retry_after: 15 });
  });

  describe("a day of traffic", () => {
    const plans = (free: PlanSettings, pro: PlanSettings): Record<DayPlan, PlanSettings> => ({ free, pro });
    const verdict = (free: PlanSettings, pro: PlanSettings) =>
      judgeDay(replayDay(T.LIMIT_DAY, plans(free, pro)), { quota: T.PROVIDER_QUOTA, throttleWithin: T.THROTTLE_WITHIN });
    const GOOD = { free: { requestsPerMinute: 15, tokensPerDay: 250_000 }, pro: { requestsPerMinute: 90, tokensPerDay: 1_500_000 } };

    it("has 30 users", () => {
      expect(T.LIMIT_DAY).toHaveLength(30);
      expect(T.LIMIT_DAY.filter((u) => u.kind === "ordinary")).toHaveLength(27);
    });

    it("is met on all three targets by a setting", () => {
      expect(verdictsMet(verdict(GOOD.free, GOOD.pro))).toBe(3);
    });

    it("is met only by settings that limit tokens as well as requests", () => {
      let met = 0;
      for (const fr of T.FREE_RPM)
        for (const ft of T.FREE_TOKENS)
          for (const pr of T.PRO_RPM)
            for (const pt of T.PRO_TOKENS) {
              const v = verdict({ requestsPerMinute: fr, tokensPerDay: ft }, { requestsPerMinute: pr, tokensPerDay: pt });
              if (verdictsMet(v) === 3) {
                met++;
                expect(ft).toBeLessThan(Infinity);
                expect(pt).toBeLessThan(Infinity);
                expect(fr).toBeLessThan(30);
              }
            }
      expect(met).toBeGreaterThan(10);
    });

    it("lets the huge-prompt user exceed the provider quota when only requests are limited", () => {
      const result = replayDay(T.LIMIT_DAY, plans({ requestsPerMinute: 15, tokensPerDay: Infinity }, { requestsPerMinute: 90, tokensPerDay: Infinity }));
      const huge = result.users.find((u) => u.user.kind === "huge")!;
      expect(huge.denied).toBe(0);
      expect(result.tokensServed).toBeGreaterThan(T.PROVIDER_QUOTA);
      expect(judgeDay(result, { quota: T.PROVIDER_QUOTA, throttleWithin: T.THROTTLE_WITHIN }).underQuota).toBe(false);
    });

    it("turns the looping script away within a minute only when the limit is under its rate", () => {
      expect(verdict({ requestsPerMinute: 20, tokensPerDay: 250_000 }, GOOD.pro).scriptThrottled).toBe(true);
      expect(verdict({ requestsPerMinute: 30, tokensPerDay: 250_000 }, GOOD.pro).scriptThrottled).toBe(false);
    });

    it("turns ordinary users away when a limit is too tight", () => {
      expect(verdict({ requestsPerMinute: 3, tokensPerDay: 250_000 }, GOOD.pro).noOrdinaryTurnedAway).toBe(false);
      expect(verdict(GOOD.free, { requestsPerMinute: 10, tokensPerDay: 1_500_000 }).hurt.some((d) => d.user.kind === "heavy" || d.user.kind === "ordinary")).toBe(true);
      expect(verdict(GOOD.free, { requestsPerMinute: 90, tokensPerDay: 1_000_000 }).hurt.some((d) => d.user.kind === "heavy")).toBe(true);
      expect(verdict({ requestsPerMinute: 15, tokensPerDay: 50_000 }, GOOD.pro).noOrdinaryTurnedAway).toBe(false);
    });
  });
});
