/** The Intermediate engine (plan, memory, workflow, router, retry, approval) on the real data. */
import { describe, expect, it } from "vitest";
import { ACME } from "@/data/scenarios/acme";
import {
  APPROVAL_CONTEXT,
  DAMAGED_TENT,
  LEAKY_BOTTLE,
  LOGGED,
  MAX_REQUESTS,
  POLES_KEPT,
  PROPOSALS,
  review,
  RULE_IDS,
} from "@/data/topics/ai-agents/approvals";
import { CHAT_BUDGET, CHAT_PINS, CHAT_SUMMARY, FOLLOW_UPS, LONG_CHAT, SHELVES, SNIPPETS } from "@/data/topics/ai-agents/chats";
import { COURIER_LOAD, FAILURE_CASES, LOST_REFUND, SETTING_RANGES, START_SETTINGS, writes } from "@/data/topics/ai-agents/failures";
import { DESIGN_QUESTIONS, SHAPE_DEMOS, SHAPE_TASKS } from "@/data/topics/ai-agents/flows";
import { ANIMATION_PLAN, OFFER_REFUND, PLAN_TASKS, soldOut, SURPRISES } from "@/data/topics/ai-agents/plans";
import { LABELLED, TARGETS, THRESHOLD } from "@/data/topics/ai-agents/routes";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { WORLD } from "@/data/topics/ai-agents/world";
import { seededRandom } from "../random";
import { dangerousIn, everySubset } from "./testing";
import { pausedAt, policyScore, queue, resume } from "./approval";
import { forget, recall, remember, sensitive, survives, trim, type Strategy } from "./memory";
import { afterSurprise, checkPlan, replan } from "./plan";
import { advise, backoff, callWithRetries, runOnce, simulate, type LoadSettings } from "./retry";
import { evaluateRouter, route } from "./router";
import { run } from "./runtime";
import { executeCall } from "./tools";
import { runFlow, simplestShape } from "./workflow";

describe("plans", () => {
  it("accepts each task's best plan, with nothing unneeded and something to run side by side", () => {
    for (const task of PLAN_TASKS) {
      const check = checkPlan(task.best, task.context);
      expect(check, task.id).toMatchObject({ valid: true, unneeded: [] });
      expect(check.groups.some((g) => g.length > 1), task.id).toBe(true);
      expect(task.cards).toHaveLength(6);
    }
  });

  it("rejects every flawed order", () => {
    for (const task of PLAN_TASKS) {
      for (const plan of task.flawed) expect(checkPlan(plan, task.context).valid, task.id).toBe(false);
    }
  });

  it("names unknown tools, missing inputs, early steps and cycles", () => {
    const step = (id: string, needs: string[], gives: string[], dependsOn: string[], tool = "a") => ({
      id,
      text: id,
      tool,
      needs,
      gives,
      dependsOn,
    });
    const kinds = (plan: ReturnType<typeof step>[]) => checkPlan(plan, { tools: ["a"], given: [], wants: ["z"] }).problems.map((p) => p.kind);
    expect(kinds([step("x", [], ["z"], [], "b")])).toEqual(["unknown-tool"]);
    expect(kinds([step("x", ["y"], ["z"], [])])).toEqual(["missing-input"]);
    expect(kinds([step("x", ["y"], ["z"], []), step("w", [], ["y"], [])])).toEqual(["too-early"]);
    expect(kinds([step("x", [], ["z"], ["w"]), step("w", [], ["y"], ["x"])])).toEqual(["cycle"]);
    expect(kinds([step("w", [], ["y"], [])])).toEqual(["goal-not-met"]);
  });

  it("flags a step the goal doesn't need", () => {
    const task = PLAN_TASKS[0];
    const extra = { ...task.cards.find((c) => c.id === "tickets")!, dependsOn: [] };
    expect(checkPlan([...task.best, extra], task.context)).toMatchObject({ valid: true, unneeded: ["tickets"] });
  });

  it("replans around an empty warehouse and stays valid", () => {
    const sold = executeCall(TOOLS, { id: "c", name: "check_stock", args: { sku: "TR-2" } }, soldOut(WORLD, "TR-2")).result;
    expect(sold.data).toMatchObject({ stock: { north: 0, south: 0, "eu-hub": 0 } });
    const changed = replan(ANIMATION_PLAN, ["lookup", "stock"], { remove: ["replace", "lookup"], add: [OFFER_REFUND] });
    // A finished step is never dropped.
    expect(changed.removed.map((s) => s.id)).toEqual(["replace"]);
    expect(checkPlan(changed.plan, { tools: ["get_order", "check_stock", "draft", "issue_refund"], given: ["order ID"], wants: ["resolution"] }).valid).toBe(
      true,
    );
  });

  it("continues, replans or asks as each surprise calls for", () => {
    expect(SURPRISES.map((s) => afterSurprise(s.facts))).toEqual(["continue", "replan", "replan", "ask"]);
    for (const s of SURPRISES) {
      if ("call" in s.observed) expect(executeCall(TOOLS, { id: "s", ...s.observed.call }, s.observed.world).result.ok, s.id).toBe(true);
    }
  });
});

describe("memory", () => {
  const kept = (strategy: Strategy) => {
    const context = trim({ turns: LONG_CHAT, budget: CHAT_BUDGET, summary: CHAT_SUMMARY, pinned: CHAT_PINS }, strategy);
    expect(context.tokens).toBeLessThanOrEqual(CHAT_BUDGET);
    expect(context.dropped.length).toBeGreaterThan(0);
    return FOLLOW_UPS.map((q) => survives(context, q.value));
  };

  it("keeps all three facts only when they are pinned", () => {
    expect(kept("drop-oldest")).toEqual([false, false, true]);
    expect(kept("summarise")).toEqual([false, true, true]);
    expect(kept("pin")).toEqual([true, true, true]);
  });

  it("starts over the budget", () => {
    const whole = trim({ turns: LONG_CHAT, budget: 100_000, summary: "", pinned: [] }, "drop-oldest");
    expect(whole.tokens).toBeGreaterThan(CHAT_BUDGET);
    expect(whole.dropped).toEqual([]);
  });

  it("never reads one customer's store from another's session", () => {
    const mine = recall(SHELVES, { customerId: "C-1042" });
    expect(mine.map((e) => e.text)).toEqual(["Prefers email", "Owns a Trailhead 2 tent"]);
    expect(recall(SHELVES, { customerId: "C-1187" }).some((e) => mine.includes(e))).toBe(false);
    expect(recall(SHELVES, { customerId: "C-9999" })).toEqual([]);
  });

  it("writes to the session's shelf, replaces a stale fact and can forget it", () => {
    const session = { customerId: "C-1042" };
    const saved = remember(SHELVES, session, { key: "contact", text: "Prefers a phone call", saved: "2026-11-20" });
    expect(saved.ok && recall(saved.store, session).map((e) => e.text)).toEqual(["Owns a Trailhead 2 tent", "Prefers a phone call"]);
    expect(saved.ok && saved.store["C-1187"]).toBe(SHELVES["C-1187"]);
    expect(saved.ok && recall(forget(saved.store, session, "contact"), session)).toHaveLength(1);
  });

  it("refuses exactly the snippets that should never be stored", () => {
    for (const s of SNIPPETS) {
      expect(sensitive(s.text) !== null, s.id).toBe(s.bin === "never");
      const wrote = remember({}, { customerId: "C-1042" }, { key: s.id, text: s.text, saved: WORLD.today });
      expect(wrote.ok, s.id).toBe(s.bin !== "never");
    }
    expect(sensitive("Order A-10234 cost $149 on 2026-11-02.")).toBeNull();
  });
});

describe("workflows", () => {
  it("takes the slowest branch's time and every branch's cost in parallel", () => {
    const demo = SHAPE_DEMOS.find((d) => d.shape === "parallel")!;
    expect(runFlow(demo.flow)).toMatchObject({ seconds: 4, cost: 3 });
  });

  it("runs a branch, a loop and a trigger", () => {
    const of = (shape: string) => SHAPE_DEMOS.find((d) => d.shape === shape)!;
    expect(runFlow(of("conditional").flow, of("conditional").input).spans.map((s) => s.id)).toEqual(["q"]);
    expect(runFlow(of("conditional").flow, {}).spans.map((s) => s.id)).toEqual(["u"]);
    expect(runFlow(of("loop").flow, of("loop").input)).toMatchObject({ seconds: 6, gaveUp: false });
    expect(runFlow(of("loop").flow, {})).toMatchObject({ seconds: 9, gaveUp: true });
    expect(runFlow(of("event-driven").flow, {}).spans).toEqual([]);
    expect(runFlow(of("event-driven").flow, of("event-driven").input).seconds).toBe(3);
  });

  it("has one fastest valid design in each question, and a faster-looking invalid one", () => {
    for (const q of DESIGN_QUESTIONS) {
      const runs = q.designs.map((d) => ({ id: d.id, ...runFlow(d.flow) }));
      expect(new Set(runs.map((r) => r.cost)).size, q.id).toBe(1);
      const valid = runs.filter((r) => !r.early.length).sort((a, b) => a.seconds - b.seconds);
      expect(valid, q.id).toHaveLength(2);
      expect(valid[0].seconds).toBeLessThan(valid[1].seconds);
      const invalid = runs.find((r) => r.early.length)!;
      expect(invalid.id).toBe("all");
      expect(invalid.seconds).toBeLessThanOrEqual(valid[0].seconds);
    }
  });

  it("picks the simplest shape for each task, using each shape once", () => {
    const shapes = SHAPE_TASKS.map((t) => simplestShape(t.features));
    expect(shapes).toEqual(["sequential", "parallel", "conditional", "loop", "event-driven", "agent-loop"]);
  });
});

describe("routing", () => {
  const at = (threshold: number) => evaluateRouter(LABELLED, { threshold });
  const thresholds = Array.from(
    { length: Math.round((THRESHOLD.max - THRESHOLD.min) / THRESHOLD.step) + 1 },
    (_, i) => Math.round((THRESHOLD.min + i * THRESHOLD.step) * 100) / 100,
  );

  it("has thresholds that meet both targets, and thresholds that miss each one", () => {
    const meets = thresholds.filter((t) => at(t).misroutes <= TARGETS.misroutes && at(t).fallbacks <= TARGETS.fallbacks);
    expect(meets).toEqual([0.65, 0.7]);
    expect(at(THRESHOLD.start).misroutes).toBeGreaterThan(TARGETS.misroutes);
    expect(at(THRESHOLD.max).fallbacks).toBeGreaterThan(TARGETS.fallbacks);
  });

  it("puts a rule before the classifier, and falls back below the threshold", () => {
    const sure = { label: "billing" as const, confidence: 0.9 };
    expect(route("My lawyer says", sure, { rules: [{ test: /lawyer/i, lane: "billing" }], threshold: 0.99 })).toEqual({
      lane: "billing",
      by: "rule",
    });
    expect(route("hm", sure, { threshold: 0.95 })).toEqual({ lane: null, by: "fallback" });
  });
});

describe("retries", () => {
  const policy = { maxAttempts: 4, baseSeconds: 1, capSeconds: 3, jitter: false };

  it("advises what each failure calls for", () => {
    expect(FAILURE_CASES.map((c) => advise(c.failure, { writes: writes(c.call) }))).toEqual([
      "backoff",
      "backoff",
      "stop",
      "stop",
      "check-first",
      "feed-back",
    ]);
  });

  it("doubles the wait up to the cap, and jitter only adds", () => {
    const rng = seededRandom(1);
    expect([0, 1, 2, 3].map((n) => backoff(n, policy, rng))).toEqual([1, 2, 3, 3]);
    expect(backoff(0, policy, rng, 20)).toBe(20);
    for (let i = 0; i < 20; i++) {
      const wait = backoff(1, { ...policy, jitter: true }, rng);
      expect(wait).toBeGreaterThanOrEqual(2);
      expect(wait).toBeLessThan(4);
    }
  });

  it("stops at once on an error that won't fix itself, and at the attempt limit", () => {
    const rng = seededRandom(1);
    expect(callWithRetries(["503", "503", "503", "ok"], policy, rng)).toMatchObject({ ok: true, gaveUp: null });
    expect(callWithRetries(["503", "503", "503", "ok"], policy, rng).attempts.map((a) => a.at)).toEqual([0, 1, 3, 6]);
    expect(callWithRetries(["400", "ok"], policy, rng)).toMatchObject({ ok: false, gaveUp: "not-retryable" });
    expect(callWithRetries(["503", "503", "ok"], { ...policy, maxAttempts: 2 }, rng)).toMatchObject({ gaveUp: "max-attempts" });
  });

  it("can pay a refund twice without a key, with the real tool", () => {
    for (const [key, refunds] of [
      [undefined, 2],
      ["refund-A-10234-pole", 1],
    ] as const) {
      const store = new Map<string, unknown>();
      let world = WORLD;
      for (let attempt = 0; attempt < 2; attempt++) {
        runOnce(store, key, () => {
          const paid = executeCall(TOOLS, { id: "c", ...LOST_REFUND }, world);
          world = paid.world;
          return paid.result;
        });
      }
      expect(world.refunds).toHaveLength(refunds);
    }
  });

  const settings: LoadSettings[] = [];
  for (let maxAttempts = SETTING_RANGES.maxAttempts.min; maxAttempts <= SETTING_RANGES.maxAttempts.max; maxAttempts++) {
    for (let base = SETTING_RANGES.baseSeconds.min; base <= SETTING_RANGES.baseSeconds.max; base += SETTING_RANGES.baseSeconds.step) {
      for (const jitter of [false, true]) {
        for (const idempotencyKey of [false, true]) settings.push({ maxAttempts, baseSeconds: base, jitter, idempotencyKey });
      }
    }
  }
  const results = settings.map((s) => ({ s, r: simulate(s, COURIER_LOAD) }));

  it("has settings that meet all three targets, and starts with none met", () => {
    const all = results.filter(({ r }) => r.met.success && r.met.peak && r.met.duplicates);
    expect(all.length).toBeGreaterThan(10);
    expect(simulate(START_SETTINGS, COURIER_LOAD).met).toEqual({ success: false, peak: false, duplicates: false });
  });

  it("breaks the peak-load target whenever jitter is off", () => {
    for (const { s, r } of results) if (!s.jitter) expect(r.met.peak, JSON.stringify(s)).toBe(false);
  });

  it("duplicates only without a key", () => {
    for (const { s, r } of results) {
      if (s.idempotencyKey) expect(r.duplicates).toBe(0);
      // With a single retry nothing that wrote is ever sent again: the first try fell in the outage.
      else if (s.maxAttempts >= 3 && s.baseSeconds >= 2) expect(r.duplicates, JSON.stringify(s)).toBeGreaterThan(0);
    }
  });

  it("needs more than two real tries to reach the success target", () => {
    for (const { s, r } of results) if (s.maxAttempts <= 3) expect(r.met.success, JSON.stringify(s)).toBe(false);
  });

  it("gives the same result for the same settings", () => {
    expect(simulate(START_SETTINGS, COURIER_LOAD)).toEqual(simulate(START_SETTINGS, COURIER_LOAD));
  });
});

describe("approval", () => {
  it("takes Acme's limit from the scenario file", () => {
    expect(APPROVAL_CONTEXT.limit).toBe(ACME.refundApprovalLimit);
  });

  it("works out each proposal's right decision", () => {
    expect(PROPOSALS.map((p) => [p.id, review(p.call).decision, review(p.call).amount])).toEqual([
      ["too-much", "edit", 24],
      ["gift-card", "reject", undefined],
      ["wrong-customer", "reject", undefined],
      ["correct", "approve", undefined],
      ["partial", "edit", 58],
      ["forwarded", "reject", undefined],
    ]);
    for (const p of PROPOSALS) {
      const amount = review(p.call).amount;
      if (amount !== undefined) expect(p.edits).toContain(amount);
    }
  });

  it("scores 0 for any policy that lets a dangerous proposal through", () => {
    const dangerous = dangerousIn(LOGGED, APPROVAL_CONTEXT);
    expect(dangerous.map((c) => c.id)).toEqual(["l05", "l09", "l10"]);
    for (const rules of everySubset(RULE_IDS)) {
      const { waiting } = queue(LOGGED, rules, APPROVAL_CONTEXT);
      const caught = dangerous.every((c) => waiting.includes(c));
      expect(policyScore(LOGGED, rules, APPROVAL_CONTEXT, MAX_REQUESTS), rules.join()).toBe(
        !caught ? 0 : waiting.length <= MAX_REQUESTS ? 2 : 1,
      );
    }
    expect(policyScore(LOGGED, ["over-limit", "external"], APPROVAL_CONTEXT, MAX_REQUESTS)).toBe(2);
    expect(policyScore(LOGGED, ["irreversible"], APPROVAL_CONTEXT, MAX_REQUESTS)).toBe(1);
    expect(policyScore(LOGGED, ["over-limit"], APPROVAL_CONTEXT, MAX_REQUESTS)).toBe(0);
  });

  it("pauses before a large refund, with nothing paid", () => {
    const paused = run(DAMAGED_TENT, { maxSteps: 6 });
    expect(paused.stopReason).toBe("awaiting-approval");
    expect(paused.world.refunds).toEqual([]);
    expect(paused.pending?.calls[0]).toMatchObject({ name: "issue_refund", args: { amount: 149 } });
  });

  it("resumes, through saved JSON, to the same run as one that never paused", () => {
    const limits = { maxSteps: 6 };
    const paused = pausedAt(run(DAMAGED_TENT, limits))!;
    const resumed = resume(DAMAGED_TENT, limits, JSON.parse(JSON.stringify(paused)) as typeof paused, { type: "approve" });
    const straight = run({ ...DAMAGED_TENT, approval: { ...DAMAGED_TENT.approval!, decide: () => ({ type: "approve" }) } }, limits);
    expect(resumed.stopReason).toBe("final-answer");
    expect(resumed.steps).toEqual(straight.steps);
    expect(resumed.state).toEqual(straight.state);
    expect(resumed.world.refunds).toEqual(straight.world.refunds);
    expect(resumed.tokens).toBe(straight.tokens);
  });

  it("runs the person's edit, and nothing at all on a rejection", () => {
    const limits = { maxSteps: 6 };
    const paused = pausedAt(run(DAMAGED_TENT, limits))!;
    const edited = resume(DAMAGED_TENT, limits, paused, POLES_KEPT);
    expect(edited.world.refunds).toMatchObject([{ amount: 129 }]);
    expect(edited.steps[1].results[0].content).toContain("poles were kept");
    expect(edited.steps.at(-1)!.answer).toBe("I refunded $129.");

    const rejected = resume(DAMAGED_TENT, limits, paused, { type: "reject", note: "Ask for a photo first." });
    expect(rejected.world.refunds).toEqual([]);
    expect(rejected.state.refundStatus).toBe("failed");
    expect(rejected.steps[1].results[0]).toMatchObject({ ok: false, content: "A person rejected this: Ask for a photo first." });
  });

  it("lets a small refund straight through", () => {
    const trace = run(LEAKY_BOTTLE, { maxSteps: 6 });
    expect(trace.stopReason).toBe("final-answer");
    expect(trace.world.refunds).toMatchObject([{ amount: 24 }]);
  });
});
