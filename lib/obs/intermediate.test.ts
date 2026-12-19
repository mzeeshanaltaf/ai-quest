import { describe, expect, it } from "vitest";
import { evaluateRules, matchIncidents, median, sameSlice, type AlertRule } from "./alerts";
import { bucketOf, estimatePercentile, histogram, mean, mergeHistograms, percentile, seriesCount, sliceScores } from "./metrics";
import { batchProcessor, collect, createTracerProvider, shouldSample, simpleProcessor, tailKeeps, toOtlp, traceFacts, traceIdPosition, type Sampler } from "./otel";
import { burnRate, classify, daysLeft, funnel, judgeSample, tally, type JudgeSetup, type OutcomeFields } from "./outcomes";
import { diagnoseSpike, reconcile, rowUsd, totals, usageSeries, type UsageRow } from "./spend";
import { createIds } from "./trace";
import type { Span } from "./types";
import type { DayRequest } from "./traffic";

describe("metrics", () => {
  const values = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

  it("takes the nearest-rank percentile", () => {
    expect(percentile(values, 0.5)).toBe(500);
    expect(percentile(values, 0.95)).toBe(1000);
    expect(percentile(values, 0.9)).toBe(900);
    expect(percentile([7], 0.99)).toBe(7);
    expect(mean(values)).toBe(550);
  });

  it("hides a slow tail in the mean", () => {
    const skewed = [...Array(95).fill(2000), ...Array(5).fill(30_000)];
    expect(mean(skewed)).toBe(3400);
    expect(percentile(skewed, 0.95)).toBe(2000);
    expect(percentile(skewed, 0.99)).toBe(30_000);
  });

  it("puts values in buckets and estimates from them", () => {
    expect(bucketOf(250, [250, 500])).toBe(0);
    expect(bucketOf(251, [250, 500])).toBe(1);
    expect(bucketOf(900, [250, 500])).toBe(2);
    const h = histogram("t", values, [500, 1000]);
    expect(h.counts).toEqual([5, 5, 0]);
    expect(h).toMatchObject({ sum: 5500, count: 10 });
    expect(estimatePercentile(h, 0.5)).toBe(500);
    expect(estimatePercentile(h, 0.95)).toBe(1000);
    // Past the last edge, all a histogram can say is "at least that".
    expect(estimatePercentile(histogram("t", [5000], [500, 1000]), 0.5)).toBe(1000);
  });

  it("merges histograms rather than averaging percentiles", () => {
    const fast = Array(90).fill(200) as number[];
    const slow = Array(10).fill(3000) as number[];
    const merged = mergeHistograms([histogram("a", fast, [500, 4000]), histogram("b", slow, [500, 4000])]);
    expect(merged.count).toBe(100);
    expect((percentile(fast, 0.95) + percentile(slow, 0.95)) / 2).toBe(1600);
    expect(percentile([...fast, ...slow], 0.95)).toBe(3000);
    expect(estimatePercentile(merged, 0.95)).toBeGreaterThan(500);
    expect(() => mergeHistograms([merged, histogram("c", [1], [10])])).toThrow();
  });

  it("counts a series per combination of attribute values", () => {
    const items = [{ route: "a", user: "1" }, { route: "a", user: "2" }, { route: "b", user: "1" }, { route: "a", user: "1" }];
    expect(seriesCount(items, [(i) => i.route])).toBe(2);
    expect(seriesCount(items, [(i) => i.route, (i) => i.user])).toBe(3);
  });

  it("scores the slice that accounts for the slowness, not just any slow one", () => {
    const item = (tenant: string, route: string, ms: number) => ({ tenant, route, ms });
    const items = [item("x", "r", 3000), item("x", "r", 3000), item("y", "r", 100), item("y", "r", 100), item("y", "s", 100)];
    const best = sliceScores(items, { tenant: (i) => i.tenant, route: (i) => i.route }, (i) => i.ms, 2000).sort((a, b) => b.explains - a.explains)[0];
    expect(best).toMatchObject({ dimension: "tenant", value: "x", slow: 2, explains: 1 });
  });
});

describe("spend", () => {
  const row = (over: Partial<UsageRow>): UsageRow => ({ time: 0, tenant: "t", feature: "f", model: "a-large", requests: 10, calls: 10, input: 10_000, cached: 0, output: 1000, successes: 10, ...over });

  it("prices fresh input, cached input and output", () => {
    // $3 and $15 a million, cached reads at a tenth.
    expect(rowUsd(row({ input: 1_000_000, cached: 0, output: 0 }))).toBeCloseTo(3);
    expect(rowUsd(row({ input: 1_000_000, cached: 1_000_000, output: 0 }))).toBeCloseTo(0.3);
    expect(rowUsd(row({ input: 0, output: 1_000_000 }))).toBeCloseTo(15);
    expect(rowUsd(row({ model: "a-small", input: 1_000_000, output: 0 }))).toBeCloseTo(0.3);
  });

  it("works out the breakdown", () => {
    const t = totals([row({}), row({ calls: 30, successes: 5 })]);
    expect(t).toMatchObject({ requests: 20, calls: 40, successes: 15, callsPerRequest: 2, freshPerCall: 500, outputPerCall: 50, cachedShare: 0 });
    expect(t.priceLevel).toBeCloseTo(10);
  });

  it("names the cause of a spike", () => {
    const before = totals([row({})]);
    const cause = (over: Partial<UsageRow>, base = before) => diagnoseSpike(base, totals([row(over)]));
    expect(cause({ output: 4000 })).toBe("longer-replies");
    expect(cause({ calls: 40, input: 40_000, output: 4000 })).toBe("more-calls");
    expect(cause({ model: "a-large" }, totals([row({ model: "a-small" })]))).toBe("pricier-model");
    expect(cause({ requests: 30, calls: 30, input: 30_000, output: 3000, successes: 30 })).toBe("more-traffic");
    expect(cause({}, totals([row({ cached: 9000 })]))).toBe("cache-broke");
    expect(cause({})).toBeNull();
  });

  it("finds what the provider billed and we never saw", () => {
    const gaps = reconcile([row({})], [{ model: "a-large", calls: 14, input: 12_000, output: 1000 }]);
    expect(gaps).toEqual([{ model: "a-large", calls: 4, input: 2000, output: 0 }]);
  });

  it("gives the same series for the same config", () => {
    const config = { seed: 1, days: 2, hourWeights: Array(24).fill(1) as number[], noise: 0.2, cells: [{ tenant: "t", feature: "f", model: "a-large" as const, requests: 10, calls: 1, input: 100, cached: 0, output: 10, successRate: 1 }], changes: [{ from: 0, to: 3_600_000, requests: 10 }] };
    const rows = usageSeries(config);
    expect(rows).toHaveLength(48);
    expect(rows).toEqual(usageSeries(config));
    expect(rows[0].requests).toBeGreaterThan(rows[1].requests * 5);
  });
});

describe("outcomes", () => {
  const ok: OutcomeFields = { feature: "reply", status: 200 };

  it("names what went wrong first", () => {
    expect(classify(ok)).toEqual({ cls: "success", reason: null });
    expect(classify({ ...ok, status: 503, errorType: "provider_timeout" })).toEqual({ cls: "hard", reason: "timeout" });
    expect(classify({ ...ok, status: 429 })).toEqual({ cls: "hard", reason: "rate-limited" });
    expect(classify({ ...ok, refused: true, feedback: "down" })).toEqual({ cls: "soft", reason: "refused" });
    expect(classify({ ...ok, fellBack: true }).reason).toBe("fallback");
    expect(classify({ feature: "knowledge", status: 200, emptyRetrieval: true }).reason).toBe("empty-retrieval");
    expect(classify({ feature: "ops", status: 200, stopReason: "max-steps" }).reason).toBe("step-limit");
    expect(classify({ feature: "ops", status: 200, stopReason: "final-answer", ledgerOk: false }).reason).toBe("wrong-action");
    expect(classify({ feature: "ops", status: 200, stopReason: "final-answer", ledgerOk: true }).cls).toBe("success");
  });

  it("tallies and funnels", () => {
    const list = [ok, ok, { ...ok, status: 500 }, { ...ok, refused: true }];
    expect(tally(list)).toMatchObject({ total: 4, success: 2, hard: 1, soft: 1, rate: 0.5 });
    expect(funnel(list)).toEqual([{ reason: "server-error", count: 1 }, { reason: "refused", count: 1 }]);
  });

  it("turns a bad share into a burn rate", () => {
    const slo = { target: 0.95, windowDays: 28 };
    expect(burnRate(0.05, slo)).toBeCloseTo(1);
    expect(burnRate(0.5, slo)).toBeCloseTo(10);
    expect(daysLeft(10, slo)).toBeCloseTo(2.8);
    expect(daysLeft(0, slo)).toBe(Infinity);
  });

  it("samples by request ID and judges with the stored verdicts", () => {
    const requests = Array.from({ length: 200 }, (_, i) => ({ id: `req_${i}`, language: "en", answer: i % 2 ? "right" : "refusal" }) as DayRequest);
    const setup: JudgeSetup = { rate: 0.5, lines: ["a"], harshRate: 0, stored: { right: { a: true }, refusal: { a: false }, guess: { a: false }, "stale-policy": { a: false } } };
    const judged = judgeSample(requests, setup);
    expect(judged.length).toBeGreaterThan(70);
    expect(judged.length).toBeLessThan(130);
    expect(judged).toEqual(judgeSample(requests, setup));
    for (const j of judged) expect(j.pass).toBe(j.request.answer === "right");
    expect(judgeSample(requests, { ...setup, rate: 0, languageRates: { en: 1 } })).toHaveLength(200);
  });
});

describe("alerts", () => {
  const rule = (over: Partial<AlertRule> = {}): AlertRule => ({ id: "r", slices: [{}], read: (t) => (t >= 10 && t < 20 ? 1 : t >= 24 && t < 26 ? 1 : 0), breaches: (v) => v > 0, forMs: 2, ...over });
  const run = (r: AlertRule, quietMs = 0) => evaluateRules([r], { from: 0, to: 40, stepMs: 1, quietMs });

  it("fires only after a breach has lasted, once per stretch", () => {
    expect(run(rule()).map((a) => a.at)).toEqual([12]);
    expect(run(rule({ forMs: 0 })).map((a) => a.at)).toEqual([10, 24]);
    expect(run(rule({ forMs: 0 }), 10).map((a) => a.at)).toEqual([10]);
  });

  it("scores alarms against incidents", () => {
    const incidents = [
      { id: "one", title: "", from: 9, to: 20, slice: {} },
      { id: "two", title: "", from: 30, to: 35, slice: {} },
    ];
    const report = matchIncidents(run(rule({ forMs: 0 })), incidents, 0);
    expect(report.caught).toBe(1);
    expect(report.medianDelayMs).toBe(1);
    expect(report.falsePages.map((a) => a.at)).toEqual([24]);
  });

  it("doesn't count an alarm as catching an incident its bad requests aren't from", () => {
    const request = (id: string) => ({ id }) as DayRequest;
    const incidents = [{ id: "bug", title: "", from: 0, to: 40, slice: {}, affects: (r: DayRequest) => r.id === "mine" }];
    const report = (ids: string[]) => matchIncidents(run(rule({ evidence: () => ids.map(request) })), incidents, 0);
    expect(report(["other", "other", "other", "mine"]).caught).toBe(0);
    expect(report(["other", "other", "other", "mine"]).falsePages).toHaveLength(1);
    expect(report(["other", "mine"]).caught).toBe(1);
  });

  it("agrees slices where both speak", () => {
    expect(sameSlice({}, { tenant: "a" })).toBe(true);
    expect(sameSlice({ tenant: "a" }, { feature: "x" })).toBe(true);
    expect(sameSlice({ tenant: "a" }, { tenant: "b" })).toBe(false);
    expect(median([])).toBeNull();
    expect(median([5, 1, 3])).toBe(3);
    expect(median([1, 3, 5, 100])).toBe(4);
  });
});

describe("OpenTelemetry pipeline", () => {
  const ids = createIds(7);
  const traceIds = Array.from({ length: 2000 }, () => ids.traceId());
  const tenth: Sampler = { type: "trace-id-ratio", ratio: 0.1 };

  it("decides by trace ID, the same in every service", () => {
    const kept = traceIds.filter((id) => shouldSample(tenth, id));
    expect(kept.length).toBeGreaterThan(150);
    expect(kept.length).toBeLessThan(250);
    for (const id of traceIds.slice(0, 50)) expect(shouldSample(tenth, id)).toBe(traceIdPosition(id) < 0.1);
  });

  it("keeps a trace whole with parent-based sampling", () => {
    const sampler: Sampler = { type: "parent-based", root: tenth };
    for (const id of traceIds.slice(0, 200)) {
      const root = shouldSample(sampler, id);
      // A child service with a different ratio of its own still follows the caller.
      expect(shouldSample(sampler, id, root)).toBe(root);
    }
    expect(shouldSample(sampler, traceIds[0], true)).toBe(true);
    expect(shouldSample(sampler, traceIds[0], false)).toBe(false);
  });

  const resource = { "service.name": "api", "service.version": "1", "deployment.environment.name": "prod" };

  it("records sampled spans and exports them in OTLP's shape", () => {
    const got: Span[] = [];
    const tracer = createTracerProvider({ resource, host: "h", sampler: { type: "always-on" }, processor: simpleProcessor({ export: (s) => got.push(...s) }), ids: createIds(1) });
    const root = tracer.startSpan("POST /v1/chat", 0, { kind: "server" });
    const child = tracer.startSpan("chat a-large", 5, { parent: root, attributes: { "gen_ai.usage.input_tokens": 12 } });
    child.setStatus("error", "boom");
    child.end(20);
    root.end(25);
    expect(got.map((s) => [s.name, s.parentSpanId === null])).toEqual([["chat a-large", false], ["POST /v1/chat", true]]);
    expect(new Set(got.map((s) => s.traceId)).size).toBe(1);
    const otlp = toOtlp(got, resource).resourceSpans[0];
    expect(otlp.resource.attributes[0]).toEqual({ key: "service.name", value: { stringValue: "api" } });
    expect(otlp.scopeSpans[0].spans[0]).toMatchObject({ endTimeUnixNano: "20000000", status: { code: 2, message: "boom" } });
    expect(otlp.scopeSpans[0].spans[0].attributes[0]).toEqual({ key: "gen_ai.usage.input_tokens", value: { intValue: "12" } });
  });

  it("drops and counts what a full queue can't take", () => {
    const got: Span[] = [];
    const processor = batchProcessor({ export: (s) => got.push(...s) }, { maxQueue: 2, maxBatch: 10 });
    const tracer = createTracerProvider({ resource, host: "h", sampler: { type: "always-on" }, processor, ids: createIds(2) });
    for (let i = 0; i < 5; i++) tracer.startSpan("s", i).end(i + 1);
    expect(got).toHaveLength(0);
    processor.flush();
    expect(got).toHaveLength(2);
    expect(processor.dropped).toBe(3);
  });

  const span = (name: string, over: Partial<Span> = {}): Span => ({ traceId: "a".repeat(32), spanId: "b".repeat(16), parentSpanId: null, name, kind: "internal", start: 0, end: 100, status: "unset", attributes: {}, events: [], links: [], resource: { service: "s", host: "h" }, ...over });

  it("redacts, filters and tail samples in the Collector", () => {
    const traces = [[span("POST /v1/chat", { attributes: { "user.email": "sam@mail.example", note: "write to sam@mail.example" } })], [span("GET /health")]];
    const out = collect(traces, { deleteKeys: ["user.email"], redactKeys: ["note"], dropNames: ["GET /health"], tail: null });
    expect(out.spans).toHaveLength(1);
    expect(out.spans[0].attributes).toEqual({ note: "write to [email]" });
    expect(out).toMatchObject({ filtered: 1, unsampled: 0, redacted: 2 });
    expect(collect(traces.slice(0, 1), { deleteKeys: [], redactKeys: [], dropNames: [], tail: [{ type: "status-error" }] })).toMatchObject({ unsampled: 1, spans: [] });
  });

  it("keeps a trace when any tail policy says so", () => {
    const facts = traceFacts([span("root", { attributes: { "acme.tenant": "t-acme", "acme.ttft_ms": 1800 } }), span("child", { parentSpanId: "b".repeat(16), status: "error", end: 4000 })]);
    expect(facts).toMatchObject({ spans: 2, durationMs: 4000, hasError: true });
    expect(tailKeeps([], facts)).toBe(false);
    expect(tailKeeps([{ type: "status-error" }], facts)).toBe(true);
    expect(tailKeeps([{ type: "latency", thresholdMs: 5000 }], facts)).toBe(false);
    expect(tailKeeps([{ type: "numeric-attribute", key: "acme.ttft_ms", min: 1500 }], facts)).toBe(true);
    expect(tailKeeps([{ type: "latency", thresholdMs: 5000 }, { type: "attribute", key: "acme.tenant", values: ["t-acme"] }], facts)).toBe(true);
  });
});
