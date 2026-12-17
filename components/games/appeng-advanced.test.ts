import { describe, expect, it } from "vitest";
import { MAX_SCORE as BUDGET_MAX } from "./budget-cutter/max";
import { BASELINE as BUDGET_BASELINE, PROFILES, runLevers } from "./budget-cutter/logic";
import { BINS, CARDS, runDay } from "./gateway-config/logic";
import { MAX_SCORE as GATEWAY_MAX } from "./gateway-config/max";
import { isBest, MAX_SCORE as LAUNCH_MAX, runAll, score } from "./launch-day/logic";
import { STAGES } from "./launch-day/logic";
import { bestRoute, CASE_REQUESTS, isBest as isBestRoute, OPTIONS, runStrategy, type CaseId } from "./route-planner/logic";
import { MAX_SCORE as ROUTE_MAX } from "./route-planner/max";
import { DESIGN_ROUNDS, GUARD_CASES, MAX_SCORE as TENANT_MAX, runCase } from "./tenant-guard/logic";
import { BEST_PICKS } from "@/lib/appeng/launch";
import type { LeverId } from "@/lib/appeng/cost";

describe("Tenant Guard", () => {
  it("has 6 code paths and 3 customers, and every case's answer comes from running it", () => {
    expect(GUARD_CASES.length + DESIGN_ROUNDS.length).toBe(TENANT_MAX);
    expect(GUARD_CASES.filter((c) => runCase(c).verdict === "leaks").map((c) => c.id)).toEqual(["by-id", "vector", "body", "cache"]);
  });
});

describe("Route Planner", () => {
  it("has 5 cases with exactly one right option each, decided by the engine", () => {
    for (const id of Object.keys(OPTIONS) as CaseId[]) expect(OPTIONS[id].filter((o) => isBestRoute(id, o)), id).toHaveLength(1);
    expect(Object.keys(OPTIONS)).toHaveLength(5);
    expect(5 + 3).toBe(ROUTE_MAX);
  });

  it("sends the photo to the large model, the EU question to Provider B and the outage to Provider B", () => {
    expect(bestRoute("photo").size).toBe("large");
    expect(bestRoute("eu").provider).toBe("B");
    expect(bestRoute("down").provider).toBe("B");
    expect(bestRoute("thanks").size).toBe("small");
    expect(bestRoute("dispute").size).toBe("large");
    expect(CASE_REQUESTS.eu.euOnly).toBe(true);
  });

  it("a cascade with the classifier earns all three targets", () => {
    expect(runStrategy({ base: "cascade", image: false, classifier: true, short: false }).met).toBe(3);
    expect(runStrategy({ base: "large", image: false, classifier: false, short: false }).met).toBe(2);
  });
});

describe("Gateway Config", () => {
  it("sorts eight responsibilities, five in the gateway", () => {
    expect(CARDS).toHaveLength(8);
    expect(CARDS.filter((c) => c.bin === "gateway")).toHaveLength(5);
    expect(BINS.map((b) => b.id)).toEqual(["gateway", "app"]);
    expect(8 + 3).toBe(GATEWAY_MAX);
  });

  it("a good setup earns all three targets and the default earns none", () => {
    expect(runDay({ primary: "a-large", fallback: "b-large", retries: 2, budgets: true, cache: false }).met).toBe(3);
    expect(runDay({ primary: "a-large", fallback: "none", retries: 0, budgets: false, cache: false }).met).toBe(0);
  });
});

describe("Budget Cutter", () => {
  it("has 5 profiles whose first option is the lever that fits", () => {
    expect(PROFILES.map((p) => p.options[0].lever)).toEqual(["prompt-cache", "batch", "reply-cache", "short-output", "route"]);
    expect(5 + 3).toBe(BUDGET_MAX);
  });

  it("two levers can meet all three targets, and the small model for everything can't", () => {
    expect(runLevers(["short-output", "prompt-cache"]).met).toBe(3);
    expect(runLevers(["small-all"] as LeverId[]).verdict.quality).toBe(false);
    expect(BUDGET_BASELINE.per1000).toBeGreaterThan(10);
  });

  it("shows what a lever brings alone and in the set", () => {
    const run = runLevers(["trim-prompt", "prompt-cache"]);
    const cache = run.contributions.find((c) => c.lever === "prompt-cache")!;
    expect(cache.inSet).toBeLessThan(cache.alone);
  });
});

describe("Launch Day", () => {
  it("scores 12 with the best picks and each wrong pick loses its point and its incident", () => {
    expect(score(BEST_PICKS)).toBe(LAUNCH_MAX);
    for (const stage of STAGES)
      for (const option of stage.options.filter((o) => !isBest(stage.id, o.id))) {
        const picks = { ...BEST_PICKS, [stage.id]: option.id } as typeof BEST_PICKS;
        expect(score(picks), `${stage.id}/${option.id}`).toBe(LAUNCH_MAX - 2);
        expect(runAll(picks).filter((i) => i.outcome !== "handled").map((i) => i.stage)).toEqual([stage.id]);
      }
  });
});
