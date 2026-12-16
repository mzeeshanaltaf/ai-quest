/** The five Beginner agent games: every verdict they show is computed, and matches what they reward. */
import { describe, expect, it } from "vitest";
import { runTask } from "@/data/topics/ai-agents/tasks";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { sameCall } from "@/lib/agents/runtime";
import { checkCall } from "@/lib/agents/tools";
import { resultText } from "../agents/describe";
import * as call from "./call-builder/logic";
import * as loop from "./loop-runner/logic";
import * as move from "./next-move/logic";
import * as keeper from "./state-keeper/logic";
import * as talk from "./tool-or-talk/logic";

describe("Tool or Talk", () => {
  const request = (id: string) => talk.REQUESTS.find((r) => r.id === id)!;

  it("scores 8 requests and 3 pairs", () => {
    expect(talk.REQUESTS.length + talk.PAIRS.length).toBe(talk.MAX_SCORE);
  });

  it("runs the right call successfully for every request that needs a tool", () => {
    for (const r of talk.REQUESTS) {
      if (r.answer === "answer" || r.answer === "none") continue;
      const outcome = talk.runPick(r, r.answer);
      expect(outcome.kind === "tool" && outcome.result.ok, r.id).toBe(true);
    }
  });

  it("really runs a wrong pick", () => {
    const wrong = talk.runPick(request("stock"), "get_order");
    expect(wrong.kind === "tool" && wrong.result.content).toContain('No order "Trailhead 2"');
    const sent = talk.runPick(request("rephrase"), "send_email");
    expect(sent.kind === "tool" && sent.sent).toBe(true);
    expect(talk.runPick(request("where"), "answer")).toMatchObject({ kind: "talk", unchecked: true });
  });

  it("computes the figures the requests are about", () => {
    const value = (id: string) => {
      const r = request(id);
      const outcome = talk.runPick(r, r.answer);
      return outcome.kind === "tool" ? resultText(outcome.result) : "";
    };
    expect(value("stock")).toBe("eu-hub 12");
    expect(value("percent")).toBe("40.8");
    expect(value("where")).toContain("delivered 2026-11-08");
    expect(value("window")).toContain("30 days");
  });

  it("makes the better description's calls all work, and the worse one fail somewhere", () => {
    for (const pair of talk.PAIRS) {
      expect(pair.options[pair.answer].calls.map((c) => talk.runCall(c).ok), pair.id).toEqual([true, true]);
      const worse = pair.options[1 - pair.answer].calls;
      expect(worse.some((c, i) => !talk.runCall(c).ok || c.name !== pair.options[pair.answer].calls[i].name), pair.id).toBe(true);
    }
  });
});

describe("Call Builder", () => {
  it("computes a different verdict for each case", () => {
    expect(call.CASES.map((c) => call.verdictFor(c))).toEqual(["run", "invalid", "run-all", "unknown-tool", "ask-user"]);
  });

  it("sends back a result or an error for every call it runs", () => {
    const back = Object.fromEntries(call.CASES.map((c) => [c.id, call.sentBack(c)]));
    expect(back.valid).toMatchObject([{ ok: true }]);
    expect(back.number[0].content).toContain("Expected string");
    expect(back.parallel.map((r) => [r.callId, r.ok])).toEqual([
      ["call_1", true],
      ["call_2", true],
      ["call_3", true],
    ]);
    expect(back.unknown[0].content).toContain("cancel_order");
    expect(back["no-amount"]).toEqual([]);
  });

  it("shows signatures from the real schemas", () => {
    expect(call.signature("check_stock")).toBe('check_stock(sku: string, warehouse?: "north" | "south" | "eu-hub")');
    for (const name of call.DEFINED) expect(TOOLS.some((t) => t.name === name)).toBe(true);
    // The cases that should fail do so against those same tools.
    expect(checkCall(TOOLS, call.CASES[3].calls[0])?.kind).toBe("unknown-tool");
  });

  it("scores 5 replies, 2 for the order and 1 for the ID", () => {
    expect(call.CASES.length + call.orderScore(0, false) + 1).toBe(call.MAX_SCORE);
    expect([call.orderScore(1, false), call.orderScore(0, true)]).toEqual([1, 0]);
    expect(call.CALL_MESSAGE).toContain(call.ID_OPTIONS[0].text);
  });
});

describe("Loop Runner", () => {
  it("computes a different next event for each run", () => {
    expect(loop.PREDICTIONS.map((p) => loop.nextEvent(loop.predictionTrace(p), p.at))).toEqual([
      "run-tool",
      "answer",
      "max-steps",
      "repeated-call",
    ]);
    for (const p of loop.PREDICTIONS) {
      const trace = loop.predictionTrace(p);
      expect(trace.steps.length).toBeGreaterThanOrEqual(p.at);
      expect(Boolean(loop.pendingStep(trace, p.at))).toBe(loop.nextEvent(trace, p.at) !== "max-steps");
    }
  });

  const settings = () => {
    const all: loop.Settings[] = [];
    for (let maxSteps = loop.STEP_RANGE.min; maxSteps <= loop.STEP_RANGE.max; maxSteps++) {
      for (let tokenBudget = loop.BUDGET_RANGE.min; tokenBudget <= loop.BUDGET_RANGE.max; tokenBudget += loop.BUDGET_RANGE.step) {
        for (const stopOnRepeat of [false, true]) all.push({ maxSteps, tokenBudget, stopOnRepeat });
      }
    }
    return all;
  };
  const handled = (s: loop.Settings) => loop.handledCount(loop.runBatch(s));
  const winning = settings().filter((s) => handled(s) === loop.BATCH.length);

  it("has settings that handle all five tasks", () => {
    expect(winning.length).toBeGreaterThan(0);
  });

  it("needs all three limits to do it", () => {
    for (const s of winning) {
      expect(s.stopOnRepeat).toBe(true);
      expect(s.maxSteps).toBeGreaterThanOrEqual(7);
      expect(s.tokenBudget).toBeLessThan(loop.BUDGET_RANGE.max);
    }
  });

  it("doesn't start out solved", () => {
    expect(handled(loop.START_SETTINGS)).toBe(3);
  });

  it("scores 4 predictions and 5 tasks", () => {
    expect(loop.PREDICTIONS.length + loop.BATCH.length).toBe(loop.MAX_SCORE);
  });
});

describe("Next Move", () => {
  const all = move.decisions();

  it("has 8 decisions, taken from the tasks' real runs, and 3 flawed traces", () => {
    expect(all).toHaveLength(8);
    expect(all.length + move.FLAWS.length).toBe(move.MAX_SCORE);
    for (const d of all) expect(Boolean(d.right.call) !== (d.right.answer !== undefined)).toBe(true);
    for (const task of move.MOVE_TASKS) expect(task.wrong).toHaveLength(all.filter((d) => d.task === task.task).length);
  });

  it("never offers the right move as a wrong one", () => {
    for (const d of all) {
      for (const wrong of d.wrong) {
        // A repeat of an earlier call is wrong on purpose; it must still differ from the right move.
        if (wrong.call && d.right.call) expect(sameCall(wrong.call, d.right.call)).toBe(false);
        expect(Boolean(wrong.call) || wrong.answer !== undefined).toBe(true);
      }
    }
  });

  it("can run every wrong call", () => {
    for (const d of all) for (const wrong of d.wrong) if (wrong.call) expect(move.consequence(wrong)?.ok, wrong.call.name).toBe(true);
  });

  it("marks the step where each flawed run goes wrong", () => {
    const [ignored, unchecked, repeated] = move.FLAWS.map((f) => ({ ...f, trace: runTask(f.task) }));
    expect(ignored.trace.state).toMatchObject({ daysSince: 54, eligible: false });
    expect(ignored.trace.steps[ignored.bad].answer).toMatch(/^Yes/);
    expect(unchecked.trace.steps.flatMap((s) => s.calls).map((c) => c.name)).not.toContain("check_stock");
    expect(unchecked.trace.steps[unchecked.bad].answer).toBeDefined();
    const steps = repeated.trace.steps;
    expect(sameCall(steps[repeated.bad].calls[0], steps[repeated.bad - 1].calls[0])).toBe(true);
  });
});

describe("State Keeper", () => {
  const trace = keeper.refundRun();

  it("asks about what each step really changed", () => {
    expect(keeper.STEP_QUESTIONS).toHaveLength(trace.steps.filter((s) => s.calls.length).length);
    expect(keeper.STEP_QUESTIONS.map((_, i) => keeper.options(trace, i)[0])).toEqual([
      'delivered_at = "2026-11-02"',
      "days_since = 18, eligible = true",
      'refund_status = "failed"',
      'refund_status = "issued", refund_amount = 58',
      "email_sent = true",
    ]);
  });

  it("never offers the right update as a wrong one", () => {
    keeper.STEP_QUESTIONS.forEach((_, i) => {
      const [right, ...wrong] = keeper.options(trace, i);
      expect(new Set([right, ...wrong]).size).toBe(3);
    });
  });

  it("has the trap: a claim of success on a failed call", () => {
    const step = trace.steps[2];
    expect(step.thought).toContain("Refund done!");
    expect(step.results[0].ok).toBe(false);
  });

  it("resumes after the crash without a second refund", () => {
    const { resumed, full } = keeper.resumeAfter(keeper.CRASH_AFTER);
    expect(resumed.state).toEqual(full.state);
    expect(resumed.world.refunds).toHaveLength(1);
    expect(keeper.ledgerTotal()).toBe(58);
  });

  it("scores 5 updates and 3 situations", () => {
    expect(keeper.STEP_QUESTIONS.length + keeper.SITUATIONS.length).toBe(keeper.MAX_SCORE);
  });
});
