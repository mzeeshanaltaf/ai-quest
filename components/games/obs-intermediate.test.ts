/** The Intermediate observability games: each one's answers are computed, and a full score exists. */
import { describe, expect, it } from "vitest";
import { classify } from "@/lib/obs/outcomes";
import { countRight } from "./kit/sorting";
import { MAX_SCORE as ALERT_MAX } from "./alert-desk/max";
import { REQUESTS, RULES as ALERT_RULES, runTuner as runAlertTuner } from "./alert-desk/logic";
import { BINS, CARDS, runSampling, START } from "./collector-config/logic";
import { MAX_SCORE as COLLECTOR_MAX } from "./collector-config/max";
import { bestSlice, FIXES, isSlice, panels, periodViews, serverFigures } from "./p95-hunter/logic";
import { MAX_SCORE as P95_MAX } from "./p95-hunter/max";
import { CAUSES, RULES as SPEND_RULES, runTuner as runSpendTuner, spikeViews } from "./spend-watch/logic";
import { MAX_SCORE as SPEND_MAX } from "./spend-watch/max";

describe("P95 Hunter", () => {
  it("has four panels with one right answer each", () => {
    const list = panels();
    expect(list).toHaveLength(4);
    for (const p of list) expect(p.options[p.answer]).toBeDefined();
    expect(list.length + periodViews().length * 2).toBe(P95_MAX);
  });

  it("shows a merged p95 that is not the average of the servers'", () => {
    const s = serverFigures();
    expect(Math.abs(s.average - s.merged)).toBeGreaterThan(500);
  });

  it("accepts the best slice of each spell and rejects the rest of its dimension", () => {
    for (const view of periodViews()) {
      const best = bestSlice(view);
      expect(isSlice(view, best.dimension, best.value)).toBe(true);
      for (const other of view.scores.filter((s) => s.dimension === best.dimension && s.value !== best.value)) expect(isSlice(view, other.dimension, other.value)).toBe(false);
      expect(FIXES[view.period.fix]).toBeDefined();
    }
  });
});

describe("Spend Watch", () => {
  it("has a different computed cause for each spike", () => {
    const views = spikeViews();
    expect(new Set(views.map((v) => v.cause))).toEqual(new Set(CAUSES));
    expect(views.length + 3).toBe(SPEND_MAX);
  });

  it("scores a full round with a tenant baseline and a cost-per-task rule", () => {
    expect(SPEND_RULES).toHaveLength(3);
    const outcome = runSpendTuner({ "monthly-total": null, "tenant-daily": 1, "per-task": 1 });
    expect(outcome.targets.map((t) => t.met)).toEqual([true, true, true]);
    expect(runSpendTuner({ "monthly-total": 1, "tenant-daily": null, "per-task": null }).targets[1].met).toBe(false);
  });
});

describe("Alert Desk", () => {
  it("classifies the six requests two of each way", () => {
    const classes = REQUESTS.map((r) => classify(r.fields).cls);
    for (const cls of ["success", "hard", "soft"]) expect(classes.filter((c) => c === cls)).toHaveLength(2);
    expect(REQUESTS.length + 3).toBe(ALERT_MAX);
  });

  it("scores a full round with quality and thumbs-down beside the burn rate", () => {
    expect(ALERT_RULES).toHaveLength(4);
    const outcome = runAlertTuner({ "error-rate": null, "burn-rate": 1, quality: 1, "thumbs-down": 2 });
    expect(outcome.targets.map((t) => t.met)).toEqual([true, true, true]);
    expect(outcome.incidents.every((i) => i.caught)).toBe(true);
  });
});

describe("Collector Config", () => {
  it("sorts eight jobs, four each way", () => {
    for (const bin of BINS) expect(CARDS.filter((c) => c.bin === bin.id)).toHaveLength(4);
    expect(countRight(CARDS, Object.fromEntries(CARDS.map((c) => [c.id, c.bin])))).toBe(8);
    expect(CARDS.length + 3).toBe(COLLECTOR_MAX);
  });

  it("starts over budget and can meet all three targets", () => {
    expect(runSampling(START).met).toBeLessThan(3);
    expect(runSampling({ head: 1, keepErrors: true, slowMs: 1500, percent: 25, tenant: null }).met).toBe(3);
  });
});
