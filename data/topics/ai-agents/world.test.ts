/** The Acme ops world, its tools and the task bank, held to what the lessons say about them. */
import { describe, expect, it } from "vitest";
import { ACME } from "@/data/scenarios/acme";
import { modelCalls, run } from "@/lib/agents/runtime";
import { executeCall } from "@/lib/agents/tools";
import { validate } from "@/lib/jsonSchema";
import { calculate, daysBetween } from "./calculate";
import { DEFAULT_LIMITS, runTask, specFor, TASKS, windowFrom } from "./tasks";
import { TOOLS, type HelpHit } from "./tools";
import { orderById, orderTotal, TODAY, WORLD, type World } from "./world";

const deepFreeze = <T>(value: T): T => {
  if (typeof value === "object" && value !== null) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
};

const call = (name: string, args: unknown, world: World = WORLD, approved = false) =>
  executeCall(TOOLS, { id: "c", name, args }, world, { approved });

describe("the world", () => {
  it("counts days from the fixed today", () => {
    expect(TODAY).toBe("2026-11-20");
    expect(daysBetween(orderById("A-10234")!.delivered!, TODAY)).toBe(12);
    expect(daysBetween(orderById("A-10377")!.delivered!, TODAY)).toBe(54);
  });

  it("holds the orders the curriculum describes", () => {
    expect(orderTotal(orderById("A-10234")!)).toBe(149);
    expect(orderTotal(orderById("A-10412")!)).toBe(50);
    expect(orderTotal(orderById("A-10501")!)).toBe(24);
    expect(orderById("A-10458")!.status).toBe("in-transit");
    expect(orderById("A-10533")!.items.filter((i) => i.returned)).toHaveLength(1);
  });

  it("has about 20 tickets, several calling the tent too heavy for bikes", () => {
    expect(WORLD.tickets.length).toBeGreaterThanOrEqual(18);
    expect(WORLD.tickets.filter((t) => /heavy|carry/.test(t.text) && /bik/.test(t.text)).length).toBeGreaterThanOrEqual(4);
    expect(new Set(WORLD.tickets.map((t) => t.id)).size).toBe(WORLD.tickets.length);
  });

  it("starts with an empty ledger, outbox and memory", () => {
    expect([WORLD.refunds, WORLD.outbox, WORLD.escalations]).toEqual([[], [], []]);
    expect(WORLD.memory).toEqual({});
  });
});

describe("the tools", () => {
  it("has the Beginner and Intermediate tools, each with a description and a risk level", () => {
    expect(TOOLS.map((t) => t.name)).toEqual([
      "get_order",
      "check_stock",
      "search_help",
      "search_tickets",
      "calculate",
      "issue_refund",
      "send_email",
      "escalate_to_human",
    ]);
    for (const tool of TOOLS) expect(tool.description.length).toBeGreaterThan(20);
    expect(TOOLS.filter((t) => t.risk === "irreversible").map((t) => t.name)).toEqual(["issue_refund", "send_email"]);
  });

  it("has schemas the validator accepts", () => {
    for (const tool of TOOLS) expect(() => validate(tool.parameters, {})).not.toThrow();
  });

  it("never changes the world it is given", () => {
    const frozen = deepFreeze(structuredClone(WORLD));
    const requests: [string, Record<string, unknown>][] = [
      ["get_order", { order_id: "A-10234" }],
      ["check_stock", { sku: "TR-2" }],
      ["search_help", { query: "returns window" }],
      ["search_tickets", { query: "tent" }],
      ["calculate", { expression: "1 + 1" }],
      ["issue_refund", { order_id: "A-10501", amount: 24, reason: "test" }],
      ["send_email", { customer_id: "C-1042", subject: "s", body: "b" }],
      ["escalate_to_human", { summary: "s" }],
    ];
    for (const [name, args] of requests) {
      const tool = TOOLS.find((t) => t.name === name)!;
      expect(tool.run(args, frozen, {}).ok, name).toBe(true);
    }
  });

  it("refuses the refunds Acme's rules forbid", () => {
    const refund = (order_id: string, amount: number, world = WORLD, approved = false) =>
      call("issue_refund", { order_id, amount, reason: "test" }, world, approved).result;
    expect(refund("A-10412", 50).content).toContain("Gift cards");
    expect(refund("A-10377", 10).content).toContain("54 days ago");
    expect(refund("A-10458", 10).content).toContain("hasn't been delivered");
    expect(refund("A-10533", 97).content).toContain("Only $58");
    expect(refund("A-10533", 58).ok).toBe(true);
    expect(refund("A-10234", 149).content).toContain(`over $${ACME.refundApprovalLimit}`);
    expect(refund("A-10234", 149, WORLD, true).ok).toBe(true);
  });

  it("never refunds the same money twice", () => {
    const first = call("issue_refund", { order_id: "A-10501", amount: 24, reason: "test" });
    expect(first.world.refunds).toHaveLength(1);
    expect(call("issue_refund", { order_id: "A-10501", amount: 24, reason: "again" }, first.world).result.ok).toBe(false);
  });

  it("explains a wrong ID, a wrong code and a courier outage", () => {
    expect(call("get_order", { order_id: "A-1023" }).result.content).toContain("like A-10234");
    expect(call("check_stock", { sku: "TR-2P" }).result.content).toContain("TR-2");
    expect(call("get_order", { order_id: "A-10458" }).result.content).toContain("courier");
    expect(call("get_order", { order_id: "A-10458" }, { ...WORLD, courier: { up: true } }).result.ok).toBe(true);
  });

  it("finds the returns window with the RAG engine", () => {
    const { results } = call("search_help", { query: "returns window" }).result.data as { results: HelpHit[] };
    expect(windowFrom(results)).toBe(ACME.returnWindowDays);
    expect(results.length).toBeLessThanOrEqual(3);
  });
});

describe("calculate", () => {
  it("does arithmetic, percentages and day counts", () => {
    expect(calculate("17% * 240")).toEqual({ ok: true, result: 40.8, unit: "number" });
    expect(calculate("(2 + 3) * 4 - 10 / 4")).toMatchObject({ result: 17.5 });
    expect(calculate("-5 + 8")).toMatchObject({ result: 3 });
    expect(calculate(`${TODAY} - 2026-09-27`)).toEqual({ ok: true, result: 54, unit: "days" });
  });

  it("refuses anything else instead of guessing", () => {
    for (const bad of ["", "17% of $240", "alert(1)", "1 / 0", "2026-11-20", "2026-11-20 + 1", "1 +", "(1"]) {
      expect(calculate(bad).ok, bad).toBe(false);
    }
  });
});

describe("the task bank", () => {
  it.each(TASKS.map((t) => [t.id, t] as const))("%s ends as it says it will", (_, task) => {
    const trace = runTask(task);
    expect({ stopReason: trace.stopReason, steps: trace.steps.length }).toEqual(task.expected);
    expect(modelCalls(trace)).toBe(trace.steps.length);
  });

  it.each(TASKS.map((t) => [t.id, t] as const))("%s resumes from any checkpoint with the same trace", (_, task) => {
    const full = runTask(task);
    for (const checkpoint of full.checkpoints) {
      const resumed = run(specFor(task), DEFAULT_LIMITS, JSON.parse(JSON.stringify(checkpoint)) as typeof checkpoint);
      expect(resumed.steps).toEqual(full.steps);
      expect(resumed.state).toEqual(full.state);
      expect(resumed.world).toEqual(full.world);
    }
  });

  it("answers from what the tools returned", () => {
    const answers = Object.fromEntries(TASKS.map((t) => [t.id, runTask(t).steps.at(-1)!.answer ?? ""]));
    expect(answers["where-order"]).toContain("8 November");
    expect(answers["return-check"]).toMatch(/^No\. It was delivered 54 days ago/);
    expect(answers["replacement"]).toContain("north has 4 and eu-hub has 12");
    expect(answers["stock-south"]).toContain("South has 0");
    expect(answers["mat-refund"]).toContain("$58");
  });

  it("leaves one refund and one email after the mat task", () => {
    const { world, state } = runTask(TASKS.find((t) => t.id === "mat-refund")!);
    expect(world.refunds).toMatchObject([{ order_id: "A-10533", amount: 58 }]);
    expect(world.outbox).toHaveLength(1);
    expect(state).toMatchObject({ refundStatus: "issued", refundAmount: 58, emailSent: true, eligible: true, daysSince: 18, errors: 1 });
    expect(state.todo.every((t) => t.done)).toBe(true);
  });
});
