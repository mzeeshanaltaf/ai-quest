/** The agent engine on its own, with a made-up toolbox. */
import { describe, expect, it } from "vitest";
import { run, sameCall } from "./runtime";
import { applyResult, initialState } from "./state";
import { estimateTokens } from "./tokens";
import { checkCall, executeCall, triage } from "./tools";
import type { AgentSpec, Policy, ToolDef } from "./types";

interface World {
  log: readonly string[];
}

const note: ToolDef<World> = {
  name: "note",
  description: "Writes a note.",
  parameters: { type: "object", properties: { text: { type: "string" } }, required: ["text"], additionalProperties: false },
  risk: "write",
  run: ({ text }, world) => ({ ok: true, data: { text }, world: { log: [...world.log, text as string] } }),
};

const broken: ToolDef<World> = {
  name: "broken",
  description: "Throws.",
  parameters: { type: "object", properties: {}, additionalProperties: false },
  risk: "read",
  run: () => {
    throw new Error("boom");
  },
};

const TOOLS = [note, broken];

const counting: Policy = [
  { when: (v) => v.steps.length === 3, then: () => ({ type: "answer", text: "done" }) },
  { when: () => true, then: (v) => ({ type: "tools", thought: "next", calls: [{ name: "note", args: { text: `n${v.steps.length}` } }] }) },
];

const stuck: Policy = [{ when: () => true, then: () => ({ type: "tools", calls: [{ name: "note", args: { text: "same" } }] }) }];

const spec = (policy: Policy): AgentSpec<World> => ({
  goal: "Take notes",
  system: "You take notes.",
  tools: TOOLS,
  policy,
  world: { log: [] },
  returnWindowDays: 30,
});

describe("running a tool call", () => {
  const call = (name: string, args: unknown) => executeCall(TOOLS, { id: "c1", name, args }, { log: [] });

  it("turns an unknown tool into an error result", () => {
    const { result } = call("cancel_order", {});
    expect(result).toMatchObject({ ok: false, callId: "c1" });
    expect(result.content).toContain("There is no tool called");
  });

  it("turns an invalid argument into an error result, without running the tool", () => {
    const { result, world } = call("note", { text: 5 });
    expect(result.ok).toBe(false);
    expect(result.content).toContain("text: Expected string");
    expect(world.log).toEqual([]);
  });

  it("turns arguments that aren't an object into an error result", () => {
    expect(call("note", "hello").result.ok).toBe(false);
  });

  it("turns a throwing tool into an error result", () => {
    expect(call("broken", {}).result).toMatchObject({ ok: false, content: "The tool broken failed unexpectedly." });
  });

  it("returns the changed world", () => {
    expect(call("note", { text: "hi" }).world.log).toEqual(["hi"]);
  });
});

describe("triage", () => {
  const request = (name: string, args: unknown) => ({ name, args });

  it("sorts replies into what code should do", () => {
    const good = request("note", { text: "a" });
    expect(triage(TOOLS, [good])).toBe("run");
    expect(triage(TOOLS, [good, good])).toBe("run-all");
    expect(triage(TOOLS, [request("nope", {})])).toBe("unknown-tool");
    expect(triage(TOOLS, [request("note", { text: 1 })], ["text"])).toBe("invalid");
    expect(triage(TOOLS, [request("note", {})])).toBe("ask-user");
    // The user did give it, so the model has to send it.
    expect(triage(TOOLS, [request("note", {})], ["text"])).toBe("invalid");
  });

  it("names the missing field", () => {
    expect(checkCall(TOOLS, request("note", {}))?.errors[0]).toMatchObject({ keyword: "required", path: "text" });
  });
});

describe("the loop", () => {
  it("ends on a final answer", () => {
    const trace = run(spec(counting), { maxSteps: 10 });
    expect(trace.stopReason).toBe("final-answer");
    expect(trace.steps).toHaveLength(4);
    expect(trace.world.log).toEqual(["n0", "n1", "n2"]);
    expect(trace.steps.at(-1)!.answer).toBe("done");
  });

  it("stops a stuck policy with the step limit", () => {
    const trace = run(spec(stuck), { maxSteps: 5 });
    expect(trace.stopReason).toBe("max-steps");
    expect(trace.steps).toHaveLength(5);
  });

  it("stops a stuck policy when it repeats a call, without running it again", () => {
    const trace = run(spec(stuck), { maxSteps: 12, stopOnRepeat: true });
    expect(trace.stopReason).toBe("repeated-call");
    expect(trace.steps).toHaveLength(1);
    expect(trace.world.log).toEqual(["same"]);
    expect(trace.refused?.calls[0].name).toBe("note");
    expect(trace.tokens).toBeGreaterThan(trace.steps[0].inputTokens + trace.steps[0].outputTokens);
  });

  it("stops a stuck policy when the token budget is spent", () => {
    const open = run(spec(stuck), { maxSteps: 12 });
    const budget = Math.floor(open.tokens / 2);
    const trace = run(spec(stuck), { maxSteps: 12, tokenBudget: budget });
    expect(trace.stopReason).toBe("token-budget");
    expect(trace.tokens).toBeLessThanOrEqual(budget);
  });

  it("numbers calls through the run", () => {
    expect(run(spec(counting), { maxSteps: 10 }).steps.flatMap((s) => s.calls.map((c) => c.id))).toEqual(["call_1", "call_2", "call_3"]);
  });

  it("gives the same trace when resumed from any saved checkpoint", () => {
    const limits = { maxSteps: 10 };
    const full = run(spec(counting), limits);
    for (const checkpoint of full.checkpoints) {
      const saved = JSON.parse(JSON.stringify(checkpoint)) as typeof checkpoint;
      const resumed = run(spec(counting), limits, saved);
      expect(resumed.steps).toEqual(full.steps);
      expect(resumed).toMatchObject({ stopReason: full.stopReason, tokens: full.tokens, state: full.state, world: full.world });
    }
  });

  it("compares calls by their arguments, whatever the key order", () => {
    expect(sameCall({ name: "a", args: { x: 1, y: 2 } }, { name: "a", args: { y: 2, x: 1 } })).toBe(true);
    expect(sameCall({ name: "a", args: { x: 1 } }, { name: "a", args: { x: 2 } })).toBe(false);
  });
});

describe("state and tokens", () => {
  it("counts a failed refund without undoing an earlier successful one", () => {
    const rules = { returnWindowDays: 30 };
    const failed = { callId: "c", name: "issue_refund", ok: false, content: "no" };
    const paid = { callId: "c", name: "issue_refund", ok: true, content: "", data: { amount: 10 } };
    const first = applyResult(initialState("g"), failed, rules);
    expect(first).toMatchObject({ refundStatus: "failed", errors: 1 });
    const second = applyResult(applyResult(first, paid, rules), failed, rules);
    expect(second).toMatchObject({ refundStatus: "issued", refundAmount: 10, errors: 2 });
  });

  it("estimates about 4 characters per token, rounding up", () => {
    expect(estimateTokens("12345678")).toBe(2);
    expect(estimateTokens("123456789")).toBe(3);
  });
});
