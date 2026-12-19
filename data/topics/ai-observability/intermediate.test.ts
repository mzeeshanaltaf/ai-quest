/** Holds the Intermediate level's authored expectations to what `lib/obs/` computes. */
import { describe, expect, it } from "vitest";
import { judgeResults } from "@/lib/rag/pipeline";
import { questionById } from "@/data/topics/rag/questions";
import { histogram, mergeHistograms, percentile, sliceScores } from "@/lib/obs/metrics";
import { classify, fieldsOf } from "@/lib/obs/outcomes";
import { diagnoseSpike, reconcile, totals } from "@/lib/obs/spend";
import { at, DAY, trafficDay } from "./traffic";
import {
  ALERT_KINDS,
  alertIncidents,
  COST_INCIDENTS,
  dayUsage,
  judgedSample,
  LATENCY_DIMENSIONS,
  providerReport,
  runAlerts,
  runSpendAlerts,
  SLOW_PERIODS,
  SPEND_DEADLINE_MS,
  SPEND_FALSE_LIMIT,
  SPEND_KINDS,
  spikeRows,
  SPIKES,
  streamed,
  TTFT_TARGET_MS,
  UNTRACKED,
  type AlertSettings,
  type SpendSettings,
} from "./incidents";
import { dayTraces, HEAD_RATIOS, INVESTIGATED, mustKeep, PERCENTS, sample, SLOW_THRESHOLDS } from "./collector";

const LEVELS = [null, 0, 1, 2] as const;

describe("the day's Intermediate incidents", () => {
  const day = trafficDay();

  it("loses its evidence only when the reranker times out, for the authored questions", () => {
    for (const k of DAY.knowledge) {
      if (k.language === "de") continue;
      const bank = ["boot-returns", "unused-box", "guy-lines"].includes(k.id) ? null : questionById(k.id);
      const evidence = bank ? bank.evidence : [{ "boot-returns": "rp-window", "unused-box": "rp-unused", "guy-lines": "tm-guys" }[k.id]!];
      if (!evidence.length) continue;
      const question = { id: k.id, category: "policy", evidence, text: k.question, vector: [] };
      const reached = (r: typeof k.record) => judgeResults(question, r.prompt, r.prompt.length).recall === 1;
      expect(reached(k.record), `${k.id} with the reranker`).toBe(k.correct);
      expect(reached(k.timeoutRecord), `${k.id} without it`).toBe(k.timeoutCorrect);
    }
  });

  it("raises refusals with the v8 reply prompt", () => {
    const share = (version: string) => {
      const replies = day.requests.filter((r) => r.promptVersion === version && r.answer !== null);
      return replies.filter((r) => r.answer === "refusal").length / replies.length;
    };
    expect(share("reply-v7")).toBeLessThan(0.02);
    expect(share("reply-v8")).toBeGreaterThan(0.12);
  });

  it("records the wrong refund as a ledger that doesn't match", () => {
    const wrong = day.requests.find((r) => r.caseId === "wrong-refund")!;
    expect(wrong.ledgerOk).toBe(false);
    expect(classify(fieldsOf(wrong)).reason).toBe("wrong-action");
    expect(day.requests.filter((r) => r.ledgerOk === false)).toHaveLength(1);
  });

  it("caches the knowledge prefix until knowledge-v4", () => {
    for (const r of day.requests.filter((x) => x.feature === "knowledge" && x.status === 200)) {
      expect(r.cachedTokens, r.promptVersion).toBe(r.promptVersion === "knowledge-v4" ? 0 : DAY.knowledgePrefixTokens);
    }
  });
});

describe("latency", () => {
  it("misses the day's p95 target", () => {
    expect(percentile(streamed().map((r) => r.ttftMs!), 0.95)).toBeGreaterThan(TTFT_TARGET_MS);
  });

  it("crosses the target during provider A's slowdown and not before", () => {
    const p95 = (from: number, to: number) => percentile(streamed(from, to).map((r) => r.ttftMs!), 0.95);
    expect(p95(at(9, 45), at(10))).toBeLessThan(TTFT_TARGET_MS);
    expect(p95(DAY.incidents.slowdown.from, DAY.incidents.slowdown.to)).toBeGreaterThan(TTFT_TARGET_MS);
  });

  it("explains each slow spell with one slice, the slowest of its dimension", () => {
    const expected: Record<string, [string, string]> = { morning: ["tenant", "t-books"], midmorning: ["fell back", "yes"], evening: ["prompt version", "knowledge-v4"] };
    for (const period of SLOW_PERIODS) {
      const items = streamed(period.from, period.to);
      expect(percentile(items.map((r) => r.ttftMs!), 0.95), period.id).toBeGreaterThan(TTFT_TARGET_MS);
      const scores = sliceScores(items, LATENCY_DIMENSIONS, (r) => r.ttftMs!, TTFT_TARGET_MS);
      const [dimension, value] = expected[period.id];
      const answer = scores.find((s) => s.dimension === dimension && s.value === value)!;
      // Another dimension may cut out the very same requests (only the chat route runs knowledge-v4).
      expect(answer.explains, period.id).toBe(Math.max(...scores.map((s) => s.explains)));
      expect(answer.p95).toBe(Math.max(...scores.filter((s) => s.dimension === dimension).map((s) => s.p95)));
    }
  });

  it("can't be read off the average of three servers' percentiles", () => {
    const hosts = [streamed(at(10), at(10, 40)), streamed(at(11), at(12)), streamed(at(12), at(13))].map((s) => s.map((r) => r.ttftMs!));
    const averaged = hosts.reduce((sum, v) => sum + percentile(v, 0.95), 0) / hosts.length;
    const merged = percentile(hosts.flat(), 0.95);
    expect(Math.abs(averaged - merged)).toBeGreaterThan(300);
    expect(mergeHistograms(hosts.map((v) => histogram("ttft", v))).count).toBe(hosts.flat().length);
  });
});

describe("spend", () => {
  it("gives each spike its own cause", () => {
    const causes = Object.fromEntries(SPIKES.map((s) => [s.id, diagnoseSpike(totals(spikeRows(s, "before")), totals(spikeRows(s, "after")))]));
    expect(causes).toEqual({ replies: "longer-replies", books: "more-traffic", agent: "more-calls", knowledge: "pricier-model", evening: "cache-broke" });
  });

  it("finds the untracked calls by reconciling", () => {
    const [a, b] = reconcile(dayUsage(), providerReport());
    expect(a).toEqual(UNTRACKED[0]);
    expect(b).toEqual({ model: "b-large", calls: 0, input: 0, output: 0 });
  });

  const run = (s: SpendSettings) => {
    const r = runSpendAlerts(s);
    return {
      r,
      met: { caught: r.caught === COST_INCIDENTS.length, quick: r.caught === COST_INCIDENTS.length && r.incidents.every((i) => i.delayMs! <= SPEND_DEADLINE_MS), quiet: r.falsePages.length <= SPEND_FALSE_LIMIT },
    };
  };
  const all: SpendSettings[] = LEVELS.flatMap((m) => LEVELS.flatMap((t) => LEVELS.map((p) => ({ "monthly-total": m, "tenant-daily": t, "per-task": p }))));

  it("has rule sets that meet all three targets", () => {
    const winners = all.filter((s) => Object.values(run(s).met).every(Boolean));
    expect(winners.length).toBeGreaterThan(0);
    // Both kinds of baseline are needed: a change at one tenant and a change in one feature.
    for (const w of winners) expect([w["tenant-daily"], w["per-task"]].every((v) => v !== null)).toBe(true);
  });

  it("never catches an incident in time with the monthly total alone", () => {
    for (const level of [0, 1, 2]) {
      const { r } = run({ "monthly-total": level, "tenant-daily": null, "per-task": null });
      expect(r.incidents.filter((i) => i.delayMs !== null && i.delayMs <= SPEND_DEADLINE_MS)).toHaveLength(0);
    }
  });

  it("pages for nothing when every rule is at its most sensitive", () => {
    expect(run(Object.fromEntries(SPEND_KINDS.map((k) => [k, 2])) as SpendSettings).met.quiet).toBe(false);
  });
});

describe("alerting on the traffic day", () => {
  const run = (s: AlertSettings) => {
    const r = runAlerts(s);
    return { r, met: { caught: r.caught === 4, quiet: r.falsePages.length <= 2, quick: r.medianDelayMs !== null && r.medianDelayMs <= 15 * 60_000 } };
  };
  const only = (over: Partial<AlertSettings>): AlertSettings => ({ "error-rate": null, "burn-rate": null, quality: null, "thumbs-down": null, ...over });

  it("times each incident from its first affected request", () => {
    const [slow, refusals, , german] = alertIncidents();
    expect(slow.from).toBeGreaterThanOrEqual(at(10));
    expect(refusals.from).toBeGreaterThanOrEqual(at(13));
    expect(trafficDay().requests.find((r) => r.at === german.from)!.language).toBe("de");
  });

  it("samples German far more heavily than the rest", () => {
    const sample = judgedSample();
    const german = trafficDay().requests.filter((r) => r.answer !== null && r.language === "de");
    expect(sample.filter((j) => j.request.language === "de")).toHaveLength(german.length);
    expect(sample.filter((j) => j.request.language === "de").every((j) => !j.pass)).toBe(true);
  });

  it("has a rule set that meets all three targets", () => {
    const winners = LEVELS.flatMap((e) => LEVELS.flatMap((b) => LEVELS.flatMap((q) => LEVELS.map((t) => ({ "error-rate": e, "burn-rate": b, quality: q, "thumbs-down": t }))))).filter((s) => Object.values(run(s).met).every(Boolean));
    expect(winners.length).toBeGreaterThan(0);
    for (const w of winners) expect(w.quality).not.toBeNull();
  });

  it("can't see the silent fallback or the refusals with error rates alone", () => {
    for (const level of [0, 1, 2]) {
      const caught = run(only({ "error-rate": level })).r.incidents.filter((i) => i.alarm).map((i) => i.incident.id);
      expect(caught).not.toContain("reranker");
      expect(caught).not.toContain("refusals");
    }
  });

  it("fails the false-page target at the most sensitive thresholds", () => {
    expect(run(Object.fromEntries(ALERT_KINDS.map((k) => [k, 2])) as AlertSettings).met.quiet).toBe(false);
  });
});

describe("the sampling budget", () => {
  const settings = HEAD_RATIOS.flatMap((head) => [true, false].flatMap((keepErrors) => SLOW_THRESHOLDS.flatMap((slowMs) => PERCENTS.flatMap((percent) => INVESTIGATED.map((tenant) => ({ head, keepErrors, slowMs, percent, tenant }))))));

  it("has incident traces to lose", () => {
    expect(dayTraces().filter(mustKeep).length).toBeGreaterThan(100);
  });

  it("has a setting that meets all three targets", () => {
    expect(settings.some((s) => Object.values(sample(s).met).every(Boolean))).toBe(true);
  });

  it("loses incident traces with 10% head sampling", () => {
    expect(sample({ head: 0.1, keepErrors: true, slowMs: 1500, percent: 100, tenant: null }).met.incidents).toBe(false);
  });

  it("breaks the budget by keeping everything", () => {
    const all = sample({ head: 1, keepErrors: false, slowMs: null, percent: 100, tenant: null });
    expect(all.met).toEqual({ incidents: true, budget: false, baseline: true });
  });
});
