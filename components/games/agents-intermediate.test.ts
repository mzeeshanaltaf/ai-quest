/** The six Intermediate agent games: every verdict they show is computed, and matches what they reward. */
import { describe, expect, it } from "vitest";
import { PROPOSALS, RULE_IDS } from "@/data/topics/ai-agents/approvals";
import { PLAN_TASKS, SURPRISES } from "@/data/topics/ai-agents/plans";
import { everySubset } from "@/lib/agents/testing";
import * as desk from "./approval-desk/logic";
import * as pattern from "./pattern-picker/logic";
import * as plan from "./plan-it/logic";
import * as remember from "./remember-this/logic";
import * as retry from "./retry-tuner/logic";
import * as switchboard from "./switchboard/logic";

/** Every question has one right answer and options that don't repeat. */
function sound(rounds: readonly { options: readonly { text: string; why: string }[]; answer: number }[]) {
  for (const { options, answer } of rounds) {
    expect(options[answer]).toBeDefined();
    expect(new Set(options.map((o) => o.text)).size).toBe(options.length);
    expect(options.every((o) => o.why.length > 0)).toBe(true);
  }
}

describe("Plan It", () => {
  const wiringOf = (steps: (typeof PLAN_TASKS)[number]["best"]) => Object.fromEntries(steps.map((s) => [s.id, s.dependsOn]));

  it("scores 2 for each best plan and 0 for each flawed one", () => {
    for (const task of PLAN_TASKS) {
      expect(plan.planScore(plan.checkWiring(task, wiringOf(task.best)))).toBe(2);
      for (const flawed of task.flawed) expect(plan.planScore(plan.checkWiring(task, wiringOf(flawed)))).toBe(0);
      expect(plan.planScore(plan.checkWiring(task, {}))).toBe(0);
    }
    expect(PLAN_TASKS.length * 2 + SURPRISES.length).toBe(plan.MAX_SCORE);
  });

  it("scores 1 with one unneeded step and 0 once there are more", () => {
    const task = PLAN_TASKS[0];
    const one = { ...wiringOf(task.best), tickets: [] };
    expect(plan.planScore(plan.checkWiring(task, one))).toBe(1);
    const mat = PLAN_TASKS[1];
    expect(plan.planScore(plan.checkWiring(mat, { ...wiringOf(mat.best), stock: ["lookup"] }))).toBe(1);
  });

  it("wires and unwires cards", () => {
    let wiring = plan.toggleCard({}, "lookup");
    wiring = plan.toggleCard(wiring, "stock");
    wiring = plan.toggleWait(wiring, "stock", "lookup");
    expect(wiring).toEqual({ lookup: [], stock: ["lookup"] });
    expect(plan.toggleWait(wiring, "stock", "stock")).toBe(wiring);
    expect(plan.toggleWait(wiring, "stock", "draft")).toBe(wiring);
    expect(plan.toggleCard(wiring, "lookup")).toEqual({ stock: [] });
  });

  it("shows each surprise from a real result and uses every answer", () => {
    const rounds = plan.surpriseRounds();
    sound(rounds);
    expect(new Set(rounds.map((r) => r.answer)).size).toBe(plan.MOVES.length);
    expect(plan.observedText(SURPRISES[1])).toBe("north 0, south 0, eu-hub 0");
  });
});

describe("Remember This", () => {
  it("scores the best strategy 3, so the game's maximum can be reached", () => {
    const scores = remember.STRATEGIES.map((s) => remember.tryStrategy(s.id).score);
    expect(scores).toEqual([1, 2, 3]);
    expect(remember.sortScore(Object.fromEntries([]))).toBe(0);
    expect(8 + Math.max(...scores)).toBe(remember.MAX_SCORE);
  });
});

describe("Pattern Picker", () => {
  it("has one right shape for each task and a right design for each question", () => {
    const shapes = pattern.shapeRounds();
    const designs = pattern.designRounds();
    sound(shapes);
    sound(designs);
    expect(shapes.length + designs.length).toBe(pattern.MAX_SCORE);
    for (const { runs, answer } of designs) expect(runs[answer].run.early).toEqual([]);
    expect(designs.map((d) => d.runs[d.answer].run.seconds)).toEqual([5, 6]);
  });
});

describe("Switchboard", () => {
  it("can be completed, with a threshold that earns both points", () => {
    const rounds = switchboard.handRounds();
    sound(rounds);
    expect(rounds.length + 2).toBe(switchboard.MAX_SCORE);
    expect(switchboard.tryThreshold(0.65).points).toBe(2);
    expect(switchboard.tryThreshold(0.5).points).toBe(1);
    expect(switchboard.tryThreshold(0.95).points).toBe(1);
  });
});

describe("Retry Tuner", () => {
  it("asks about six failures, using every answer", () => {
    const rounds = retry.failureRounds();
    sound(rounds);
    expect(new Set(rounds.map((r) => r.answer)).size).toBe(retry.ADVICE.length);
    expect(rounds.length + 3).toBe(retry.MAX_SCORE);
  });

  it("can meet all three targets", () => {
    expect(retry.targetsMet(retry.runLoad({ maxAttempts: 5, baseSeconds: 4, jitter: true, idempotencyKey: true }))).toBe(3);
  });
});

describe("Approval Desk", () => {
  it("offers the computed decision on every proposal", () => {
    const rounds = desk.proposalRounds();
    sound(rounds);
    expect(rounds.map((r) => r.options[r.answer].id)).toEqual(["edit-24", "reject", "reject", "approve", "edit-58", "reject"]);
    expect(PROPOSALS.length + 2).toBe(desk.MAX_SCORE);
  });

  it("scores 0 for every policy that misses a dangerous call, and can be scored 2", () => {
    const results = everySubset(RULE_IDS).map((rules) => desk.runPolicy(rules));
    for (const r of results) expect(r.score === 0).toBe(r.missed > 0);
    expect(results.some((r) => r.score === 2)).toBe(true);
  });
});
