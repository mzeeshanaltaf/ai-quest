import { describe, expect, it } from "vitest";
import { BUDGET_TARGETS, EVAL_SET, ROUTE_CASES, ROUTE_TARGETS } from "@/data/topics/ai-app-engineering/evalSet";
import { INCIDENT_WORLD, RESPONSIBILITIES, TARGET_ANSWERED } from "@/data/topics/ai-app-engineering/incidentDay";
import { LAUNCH_WORLD, STAGES } from "@/data/topics/ai-app-engineering/launch";
import { CONTEXT, DB, DESIGN_ROUNDS, GUARD_CASES } from "@/data/topics/ai-app-engineering/tenancy";
import { applyLevers, budgetTargetsMet, judgeLevers, LEVERS, leverSets, waterfall, type LeverId } from "./cost";
import { answered, candidates, failuresBy, gatewayTargetsMet, judgeGateway, replayDay, type GatewayConfig } from "./gateway";
import { BEST_PICKS, handled, handledCount, runLaunch, STAGE_ORDER, type LaunchPicks } from "./launch";
import { ALL_LARGE, ALL_SMALL, allStrategies, answer, evaluate, judgeRoute, MODELS, providerFor, routeTargetsMet } from "./modelRouter";
import { designFor, paramsOf, run, toSql } from "./tenancy";

describe("tenancy", () => {
  it("every Tenant Guard case gives the verdict the game says", () => {
    for (const c of GUARD_CASES) expect(run(DB, c.query, CONTEXT, c.options).verdict, c.id).toBe(c.expected);
  });

  it("names whose rows leaked", () => {
    const by = run(DB, GUARD_CASES[0].query, CONTEXT, GUARD_CASES[0].options);
    expect(by.leaked.map((r) => r.id)).toEqual(["c-31"]);
    const vector = run(DB, GUARD_CASES[2].query, CONTEXT, GUARD_CASES[2].options);
    expect(vector.rows).toHaveLength(5);
    expect(vector.leaked.every((r) => r.tenant_id !== "t-acme")).toBe(true);
    expect(vector.leaked.length).toBeGreaterThan(0);
  });

  it("renders the SQL from the query object that runs, with each value's source", () => {
    const q = GUARD_CASES[0].query;
    expect(toSql(q)).toContain("FROM conversations");
    expect(toSql(q)).toContain("WHERE id = $1");
    expect(paramsOf(q, CONTEXT)).toEqual([{ placeholder: "$1", from: "url", field: "id", value: "c-31" }]);
    const body = GUARD_CASES.find((c) => c.id === "body")!.query;
    expect(paramsOf(body, CONTEXT)[0]).toMatchObject({ from: "body", value: "t-books" });
    expect(toSql(GUARD_CASES.find((c) => c.id === "vector")!.query)).toContain("ORDER BY embedding <=> $1");
    expect(toSql(GUARD_CASES.find((c) => c.id === "cache")!.query)).toBe("GET reply:{question}");
  });

  it("row-level security hides the rows, and the removed ones are reported", () => {
    const q = GUARD_CASES[0].query;
    const on = run(DB, q, CONTEXT, { rls: true });
    expect(on.rows).toEqual([]);
    expect(on.removed.map((r) => r.id)).toEqual(["c-31"]);
  });

  it("an owner bypasses row-level security unless it is forced", () => {
    const q = GUARD_CASES[0].query;
    expect(run(DB, q, CONTEXT, { rls: true, role: "owner" }).verdict).toBe("leaks");
    expect(run(DB, q, CONTEXT, { rls: true, role: "owner", forced: true }).verdict).toBe("safe");
  });

  it("a vector search that filters after the top k can come back short", () => {
    const books = { ...CONTEXT, session: { userId: "u-104", tenantId: "t-books" }, vector: [1, 0.1, 0.2] };
    const where = [{ column: "tenant_id", from: "session", field: "tenant_id" }] as const;
    const inside = run(DB, { kind: "nearest", table: "documents", where, k: 2, filter: "inside" }, books, { rls: false });
    const after = run(DB, { kind: "nearest", table: "documents", where, k: 2, filter: "after" }, books, { rls: false });
    expect(inside.rows).toHaveLength(2);
    expect(after.rows).toHaveLength(0);
    expect(inside.verdict).toBe("safe");
  });

  it("picks the cheapest design that meets the need, as the game does", () => {
    for (const round of DESIGN_ROUNDS) expect(designFor(round.need), round.id).toBe(round.answer);
    expect(designFor({ count: 3, ownDatabase: false, ownTables: true })).toBe("schema");
  });
});

describe("model routing", () => {
  const base = evaluate(EVAL_SET, ALL_LARGE);
  const verdict = (strategy: Parameters<typeof evaluate>[1]) => judgeRoute(evaluate(EVAL_SET, strategy), base, ROUTE_TARGETS);

  it("has the 40 requests and an imperfect large model", () => {
    expect(EVAL_SET).toHaveLength(40);
    expect(base.quality * 40).toBe(39);
  });

  it("all-large fails cost and all-small fails quality", () => {
    expect(verdict(ALL_LARGE).cost).toBe(false);
    expect(verdict(ALL_SMALL).quality).toBe(false);
    expect(verdict(ALL_SMALL).cost).toBe(true);
  });

  it("exactly the cascades with the classifier meet all three", () => {
    const passing = allStrategies().filter((s) => routeTargetsMet(verdict(s)) === 3);
    expect(passing.length).toBeGreaterThan(0);
    for (const s of passing) {
      expect(s.base).toBe("cascade");
      expect(s.classifier).toBe(true);
    }
  });

  it("a plain cascade is cheap and good but slow: escalation adds the small call's time", () => {
    const v = verdict({ base: "cascade", image: false, classifier: false, short: false });
    expect(v.quality && v.cost).toBe(true);
    expect(v.latency).toBe(false);
  });

  it("the classifier on its own gives up quality", () => {
    expect(verdict({ base: "large", image: false, classifier: true, short: false }).quality).toBe(false);
  });

  it("an EU-only tenant never reaches Provider A, whatever the strategy", () => {
    for (const s of allStrategies())
      for (const a of evaluate(EVAL_SET, s).answers.filter((x) => x.request.euOnly)) for (const m of a.models) expect(MODELS[m].eu, `${s.base} ${a.request.id}`).toBe(true);
  });

  it("a small model can't read an image, so images are answered badly unless escalated or routed", () => {
    const photo = EVAL_SET.find((r) => r.image && r.difficulty === "medium")!;
    expect(answer(photo, ALL_SMALL).acceptable).toBe(false);
    expect(answer(photo, { ...ALL_SMALL, image: true }).acceptable).toBe(true);
    expect(answer(photo, { base: "cascade", image: false, classifier: false, short: false }).escalated).toBe(true);
  });

  it("Route Planner's round 1 cases come out right", () => {
    const photo = EVAL_SET.find((r) => r.image)!;
    expect(answer(photo, { ...ALL_SMALL, image: true }).models[0]).toMatch(/large/);
    const gear = EVAL_SET.find((r) => r.euOnly)!;
    expect(providerFor(gear)).toBe("B");
    expect(providerFor(EVAL_SET[0], { down: ["A"], fallback: true })).toBe("B");
    expect(providerFor(EVAL_SET[0], { down: ["A"], fallback: false })).toBeNull();
    expect(answer(EVAL_SET[0], ALL_LARGE, { down: ["A"], fallback: false }).failed).toBe("outage");
    const thanks = EVAL_SET.find((r) => r.short)!;
    expect(answer(thanks, { ...ALL_LARGE, short: true }).models[0]).toMatch(/small/);
    expect(ROUTE_CASES).toHaveLength(5);
  });
});

describe("gateway", () => {
  const BEST: GatewayConfig = { primary: "a-large", fallback: "b-large", retries: 2, budgets: true, cache: false };
  const verdict = (config: GatewayConfig) => judgeGateway(replayDay(INCIDENT_WORLD, config), INCIDENT_WORLD, { answeredShare: TARGET_ANSWERED });

  it("a good configuration meets all three targets", () => {
    expect(gatewayTargetsMet(verdict(BEST))).toBe(3);
    expect(gatewayTargetsMet(verdict({ ...BEST, cache: true }))).toBe(3);
    expect(gatewayTargetsMet(verdict({ ...BEST, fallback: "b-small", retries: 0 }))).toBe(3);
  });

  it("no fallback fails the answered share, and so does a fallback on the same provider", () => {
    expect(verdict({ ...BEST, fallback: null }).replies).toBe(false);
    expect(verdict({ ...BEST, fallback: "a-small" }).replies).toBe(false);
    expect(verdict({ ...BEST, fallback: null, retries: 3 }).replies).toBe(false);
  });

  it("an EU-only tenant gets no answer when no EU model is configured", () => {
    const run = replayDay(INCIDENT_WORLD, { ...BEST, fallback: null });
    expect(failuresBy(run).policy).toBeGreaterThan(0);
    expect(candidates({ primary: "a-large", fallback: "b-large" }, { euOnly: true })).toEqual(["b-large"]);
  });

  it("no budget lets the loop run up the bill and use the shared quota", () => {
    const v = verdict({ ...BEST, budgets: false });
    expect(v.loopStopped).toBe(false);
    expect(v.neighboursOk).toBe(false);
    expect(v.neighbours.length).toBeGreaterThan(0);
  });

  it("a budget stops the loop at the cap, and nobody else is turned away", () => {
    const run = replayDay(INCIDENT_WORLD, BEST);
    expect(run.spent["t-bikes"]).toBeLessThanOrEqual(5);
    expect(run.rows.filter((r) => !r.request.ordinary && r.outcome === "budget").length).toBeGreaterThan(1000);
    expect(run.rows.filter((r) => r.request.ordinary && !answered(r))).toEqual([]);
  });

  it("the loop's messages change every time, so a cache never helps against it", () => {
    const run = replayDay(INCIDENT_WORLD, { ...BEST, budgets: false, cache: true });
    expect(run.rows.filter((r) => !r.request.ordinary && r.outcome === "cache")).toEqual([]);
  });

  it("a cache answers a repeated question, even in an outage", () => {
    const run = replayDay(INCIDENT_WORLD, { ...BEST, fallback: null, cache: true });
    expect(run.rows.some((r) => r.outcome === "cache" && r.request.at >= 36_000 && r.request.at < 43_200)).toBe(true);
  });

  it("is the same every time", () => {
    expect(replayDay(INCIDENT_WORLD, BEST).spent).toEqual(replayDay(INCIDENT_WORLD, BEST).spent);
  });

  it("Gateway Config's round 1 has 5 gateway jobs and 3 app jobs", () => {
    expect(RESPONSIBILITIES.filter((r) => r.bin === "gateway")).toHaveLength(5);
    expect(RESPONSIBILITIES.filter((r) => r.bin === "app")).toHaveLength(3);
  });
});

describe("cost", () => {
  const base = applyLevers(EVAL_SET, []);
  const verdict = (levers: LeverId[]) => judgeLevers(applyLevers(EVAL_SET, levers), base, BUDGET_TARGETS);
  const per1000 = (levers: LeverId[]) => applyLevers(EVAL_SET, levers).per1000;

  it("some set of at most four levers meets all three targets", () => {
    const passing = leverSets(4).filter((s) => budgetTargetsMet(verdict(s)) === 3);
    expect(passing.length).toBeGreaterThan(0);
    expect(budgetTargetsMet(verdict(["short-output", "prompt-cache"]))).toBe(3);
    // No single lever does it.
    for (const id of Object.keys(LEVERS) as LeverId[]) expect(budgetTargetsMet(verdict([id])), id).toBeLessThan(3);
  });

  it("the small model for everything fails quality", () => {
    expect(verdict(["small-all"]).quality).toBe(false);
    expect(verdict(["small-all"]).cost).toBe(true);
  });

  it("a cascade alone cuts cost but is slower at the 95th percentile", () => {
    const v = verdict(["route"]);
    expect(v.cost && v.quality).toBe(true);
    expect(v.latency).toBe(false);
    expect(verdict(["route", "short-output"]).latency).toBe(true);
  });

  it("prompt caching saves less after the prompt is trimmed", () => {
    const alone = per1000([]) - per1000(["prompt-cache"]);
    const after = per1000(["trim-prompt"]) - per1000(["trim-prompt", "prompt-cache"]);
    expect(after).toBeLessThan(alone);
  });

  it("a reply cache and routing shrink the same requests, so their savings don't add up", () => {
    const saved = (levers: LeverId[]) => per1000([]) - per1000(levers);
    expect(saved(["route", "reply-cache"])).toBeLessThan(saved(["route"]) + saved(["reply-cache"]));
  });

  it("a batch API changes nothing for live conversations", () => {
    expect(per1000(["batch"])).toBe(per1000([]));
  });

  it("the waterfall's last bar is what applying the levers gives", () => {
    const request = EVAL_SET.find((r) => r.difficulty === "medium" && r.ok.small)!;
    const steps = waterfall(request, ["trim-prompt", "prompt-cache", "fewer-chunks", "route"]);
    expect(steps).toHaveLength(5);
    for (let i = 1; i < steps.length; i++) expect(steps[i].usd).toBeLessThanOrEqual(steps[i - 1].usd + 1e-12);
    expect(steps[4].usd).toBeLessThan(steps[0].usd * 0.2);
  });
});

describe("launch day", () => {
  const withPick = (stage: keyof LaunchPicks, pick: string): LaunchPicks => ({ ...BEST_PICKS, [stage]: pick }) as LaunchPicks;

  it("the best picks handle every incident", () => {
    const incidents = runLaunch(BEST_PICKS, LAUNCH_WORLD);
    expect(incidents).toHaveLength(6);
    expect(incidents.every(handled), incidents.map((i) => `${i.id} ${i.outcome}`).join(", ")).toBe(true);
    expect(handledCount(incidents)).toBe(6);
  });

  it("each stage lists the best pick first and every other pick breaks the incident of that stage", () => {
    expect(STAGES.map((s) => s.id)).toEqual(STAGE_ORDER);
    for (const stage of STAGES) {
      expect(stage.options[0].id).toBe(BEST_PICKS[stage.id]);
      for (const option of stage.options.slice(1)) {
        const incidents = runLaunch(withPick(stage.id, option.id), LAUNCH_WORLD);
        const broken = incidents.filter((i) => !handled(i));
        expect(broken.length, `${stage.id}/${option.id}`).toBeGreaterThan(0);
        expect(broken.every((i) => i.stage === stage.id), `${stage.id}/${option.id} breaks only its own stage`).toBe(true);
      }
    }
  });

  it("gives the outcome a learner is told about", () => {
    const outcome = (stage: keyof LaunchPicks, pick: string) => runLaunch(withPick(stage, pick), LAUNCH_WORLD).find((i) => i.stage === stage)!.outcome;
    expect(outcome("front", "none")).toBe("bill");
    expect(outcome("front", "per-server")).toBe("bill");
    expect(outcome("model", "hardcoded")).toBe("outage");
    expect(outcome("model", "keys")).toBe("outage");
    expect(outcome("documents", "append")).toBe("duplicates");
    expect(outcome("documents", "inline")).toBe("outage");
    expect(outcome("retrieval", "global-cache")).toBe("leak");
    expect(outcome("retrieval", "post-filter")).toBe("starved");
    expect(outcome("identity", "header")).toBe("leak");
    expect(outcome("identity", "body")).toBe("leak");
    expect(outcome("reply", "wait")).toBe("wasted");
    expect(outcome("reply", "raw-errors")).toBe("leak");
  });

  it("the worst picks break all six", () => {
    const worst: LaunchPicks = { identity: "body", front: "none", documents: "inline", retrieval: "global-cache", model: "hardcoded", reply: "wait" };
    expect(handledCount(runLaunch(worst, LAUNCH_WORLD))).toBe(0);
  });
});
