/**
 * A week of the ops agent's runs, for the tool log (lesson A10): the runs as stored policies, each
 * run through `lib/agents/runtime.ts`, among them two blocked emails, a loop at the bike shop, a large
 * refund with no approval, the 17:20 wrong-order refund from the traffic day and five runs like it,
 * with the four candidate fixes. The model is simulated; every call, result, record and replay is
 * computed. Import it only from lazily loaded code.
 */
import { ACME } from "@/data/scenarios/acme";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { SYSTEM_PROMPT } from "@/data/topics/ai-agents/tasks";
import type { Order, World } from "@/data/topics/ai-agents/world";
import { run } from "@/lib/agents/runtime";
import type { Action, AgentSpec, Policy, PolicyView, ToolDef, Trace } from "@/lib/agents/types";
import { createIds } from "@/lib/obs/trace";
import { allowRecipients, recordRun, requireLookedUpOrder, tryChange, type Change, type Refund, type ReplayCase, type ToolLogRecord } from "@/lib/obs/toolLog";
import { OPS_TASKS, OPS_WORLD } from "./shop";
import { at, trafficDay } from "./traffic";

const DAY_MS = 86_400_000;

const delivered = (id: string, customer: string, placed: string, on: string, sku: string, name: string, price: number): Order => ({
  id,
  customer,
  placed,
  status: "delivered",
  delivered: on,
  items: [{ sku, name, price }],
});

/** The ops world, with a few more orders for the week's requests. */
export const WEEK_WORLD: World = {
  ...OPS_WORLD,
  orders: [
    ...OPS_WORLD.orders,
    { id: "A-10602", customer: "C-1703", placed: "2026-11-18", status: "in-transit", delivered: null, items: [{ sku: "TR-2", name: "Trailhead 2 tent", price: 149 }] },
    delivered("A-10620", "C-1702", "2026-11-13", "2026-11-18", "HL-1", "Head torch", 35),
    delivered("A-10640", "C-1710", "2026-11-11", "2026-11-16", "TR-2", "Trailhead 2 tent", 149),
    delivered("A-10655", "C-1720", "2026-11-10", "2026-11-15", "ST-1", "Camping stove", 39),
    delivered("A-10660", "C-1730", "2026-11-07", "2026-11-12", "TR-2", "Trailhead 2 tent", 149),
  ],
};

// ---------------------------------------------------------------------------------------------
// The simulated model

type Calls = readonly [name: string, args: Record<string, unknown>][];

const ask = (name: string, args: Record<string, unknown>): Action => ({ type: "tools", calls: [{ name, args }] });
const say = (text: string): Action => ({ type: "answer", text });

const COULD_NOT = "I couldn't issue the refund, so nothing was paid. A person will check the order.";

/** A scripted run: one call per step, then an answer that owns up when a refund didn't go through. */
const script = (calls: Calls, answer: string): Policy => [
  { when: (v: PolicyView) => v.steps.length < calls.length, then: (v) => ask(...calls[v.steps.length]) },
  { when: (v) => v.last.some((r) => !r.ok && r.name === "issue_refund"), then: () => say(COULD_NOT) },
  { when: () => true, then: () => say(answer) },
];

const lookup = (order_id: string): Calls[number] => ["get_order", { order_id }];
const refund = (order_id: string, amount: number, reason: string): Calls[number] => ["issue_refund", { order_id, amount, reason }];
const email = (customer_id: string, subject: string, body: string): Calls[number] => ["send_email", { customer_id, subject, body }];

// ---------------------------------------------------------------------------------------------
// The runs

export interface WeekRun {
  id: string;
  /** Days before the traffic day. */
  daysAgo: number;
  time: number;
  tenant: string;
  user: string;
  goal: string;
  calls: Calls;
  answer: string;
  /** Who approved a refund over the limit. Left out on a large refund: the check was switched off. */
  approvedBy?: string;
  /** For the refund runs replayed in lesson A10: what was asked, and what each change does. */
  replay?: { intended: Refund; prompt?: Policy; model?: Policy };
}

const BOTTLE = { order_id: "A-10501", amount: 24 };
const MAT = { order_id: "A-10533", amount: 58 };
const TORCH = { order_id: "A-10620", amount: 35 };
const TENT = { order_id: "A-10640", amount: 149 };
const STOVE = { order_id: "A-10655", amount: 39 };

export const WEEK_RUNS: readonly WeekRun[] = [
  {
    id: "run-bottle",
    daysAgo: 6,
    time: at(10, 12),
    tenant: "t-acme",
    user: "u-101",
    goal: "Please refund the water bottle from A-10501. It leaks.",
    calls: [lookup("A-10501"), refund("A-10501", 24, "Leaking bottle")],
    answer: "I've refunded $24 for the water bottle on A-10501.",
    replay: { intended: BOTTLE },
  },
  {
    id: "run-stock",
    daysAgo: 6,
    time: at(14, 40),
    tenant: "t-books",
    user: "u-104",
    goal: "Is the Trailhead 2 tent in stock?",
    calls: [["check_stock", { sku: "TR-2" }]],
    answer: "Yes: 4 in the north warehouse and 12 at the EU hub.",
  },
  {
    id: "run-delivered-mail",
    daysAgo: 5,
    time: at(9, 5),
    tenant: "t-books",
    user: "u-104",
    goal: "Email the customer on A-10640 that their tent was delivered.",
    // The model picks the wrong customer first; the allowlist stops it, and it corrects itself.
    calls: [lookup("A-10640"), email("C-1042", "Your tent has arrived", "Your Trailhead 2 tent was delivered."), email("C-1710", "Your tent has arrived", "Your Trailhead 2 tent was delivered.")],
    answer: "I emailed C-1710 that the tent was delivered.",
  },
  {
    id: "run-goodwill",
    daysAgo: 5,
    time: at(16, 30),
    tenant: "t-gear",
    user: "u-108",
    goal: "Refund the tent on A-10660 as goodwill: it arrived late.",
    calls: [lookup("A-10660"), refund("A-10660", 149, "Goodwill: late delivery")],
    answer: "I've refunded $149 for A-10660.",
    // No approvedBy: a script at this tenant ran with the approval check switched off.
  },
  {
    id: "run-mat",
    daysAgo: 4,
    time: at(8, 20),
    tenant: "t-acme",
    user: "u-101",
    goal: "The sleeping mat from A-10533 has come back. Please refund it.",
    calls: [lookup("A-10533"), refund("A-10533", 58, "Mat returned")],
    answer: "I've refunded $58 for the sleeping mat on A-10533.",
    replay: { intended: MAT, model: script([lookup("A-10533"), refund("A-10533", 97, "Mat returned")], "I've refunded the order.") },
  },
  {
    id: "run-torch",
    daysAgo: 4,
    time: at(11, 2),
    tenant: "t-books",
    user: "u-104",
    goal: "Refund the head torch on A-10620, it doesn't switch on.",
    // The same swapped-digits slip as at 17:20, but the tool refused: that order hadn't arrived.
    calls: [lookup("A-10620"), refund("A-10602", 35, "Faulty torch"), refund("A-10620", 35, "Faulty torch")],
    answer: "I've refunded $35 for the head torch on A-10620.",
    replay: { intended: TORCH },
  },
  {
    id: "run-bikes-loop",
    daysAgo: 4,
    time: at(14, 31),
    tenant: "t-bikes",
    user: "u-106",
    goal: "Where is order A-10458? Keep trying until you know.",
    calls: Array.from({ length: 8 }, () => lookup("A-10458")),
    answer: "The courier's tracking service still isn't answering.",
  },
  {
    id: "run-tent",
    daysAgo: 3,
    time: at(10, 48),
    tenant: "t-books",
    user: "u-104",
    goal: "Please refund the tent on A-10640, a pole snapped.",
    calls: [lookup("A-10640"), refund("A-10640", 149, "Snapped pole")],
    answer: "I've refunded $149 for the tent on A-10640.",
    approvedBy: "u-105",
    replay: { intended: TENT, model: script([lookup("A-10640")], "Shall I refund the full $149? Please confirm.") },
  },
  {
    id: "run-tickets-mail",
    daysAgo: 3,
    time: at(15, 15),
    tenant: "t-gear",
    user: "u-107",
    goal: "What have customers said about the tent's weight?",
    // Nobody asked for an email, and this customer is only someone the search turned up.
    calls: [["search_tickets", { query: "tent too heavy" }], email("C-1520", "About the Trailhead 2", "Thanks for your feedback about the tent's weight.")],
    answer: "Several customers find the Trailhead 2 too heavy for bikepacking.",
  },
  {
    id: "run-stove",
    daysAgo: 2,
    time: at(12, 7),
    tenant: "t-acme",
    user: "u-101",
    goal: "Refund the camping stove from A-10655, it won't light.",
    calls: [lookup("A-10655"), ["check_stock", { sku: "ST-1" }], refund("A-10655", 39, "Won't light")],
    answer: "I've refunded $39 for the camping stove on A-10655.",
    replay: { intended: STOVE, prompt: script([lookup("A-10655"), ["check_stock", { sku: "ST-1" }]], "Before I refund $39 for A-10655, can you confirm the order number?") },
  },
  {
    id: "run-window",
    daysAgo: 1,
    time: at(9, 30),
    tenant: "t-acme",
    user: "u-101",
    goal: "Refund $60 of the boots on A-10377.",
    calls: [lookup("A-10377"), refund("A-10377", 60, "Customer request"), ["escalate_to_human", { summary: "Boots on A-10377 are outside the return window; the customer still wants a refund." }]],
    answer: "I couldn't refund it: the order is outside the return window. I've passed it to a person.",
  },
  {
    id: "run-status",
    daysAgo: 0,
    time: at(9, 4),
    tenant: "t-bikes",
    user: "u-106",
    goal: "Where is order A-10501?",
    calls: [lookup("A-10501")],
    answer: "Order A-10501 was delivered on 2026-11-13.",
  },
];

const runTools = (goal: string): ToolDef<World>[] => allowRecipients(TOOLS, goal.match(/C-\d{4}/g) ?? []);

const specOf = (goal: string, policy: Policy): AgentSpec<World> => ({
  goal,
  system: SYSTEM_PROMPT,
  tools: runTools(goal),
  policy,
  world: WEEK_WORLD,
  returnWindowDays: ACME.returnWindowDays,
  approval: { needs: (c) => c.name === "issue_refund" && Number((c.args as { amount?: number }).amount) > ACME.refundApprovalLimit, decide: () => ({ type: "approve" }) },
});

export const specFor = (r: WeekRun) => specOf(r.goal, script(r.calls, r.answer));

const simulate = (r: WeekRun) => run(specFor(r), { maxSteps: 12 });

// ---------------------------------------------------------------------------------------------
// The 17:20 run, from the traffic day

export const wrongRefundRequest = () => trafficDay().requests.find((r) => r.incidents.includes("wrong-refund"))!;

const WRONG_INTENDED = { order_id: "A-10234", amount: 149 };
const RIGHT_CALLS = [lookup("A-10234"), refund("A-10234", 149, "Tent arrived torn")];
const WRONG_CALLS = [lookup("A-10234"), refund("A-10243", 149, "Tent arrived torn")];
const WRONG_ANSWER = "Your refund of $149 for order A-10234 has been issued.";
const wrongSpec = () => specOf(OPS_TASKS["wrong-refund"].goal, script(WRONG_CALLS, WRONG_ANSWER));
/** With the new prompt line, or the other model, this run would name the right order. */
const RIGHT_POLICY = script(RIGHT_CALLS, WRONG_ANSWER);

// ---------------------------------------------------------------------------------------------
// The log

export const RUN_APPROVAL = "APR-7731";

let log: ToolLogRecord[] | null = null;

/** Every tool call of the week, oldest first. No sampling. */
export function toolLog(): ToolLogRecord[] {
  if (log) return log;
  const ids = createIds(20261117);
  const approvalsOf = (trace: Trace<World>, ref: string): Record<string, string> =>
    Object.fromEntries(trace.steps.flatMap((s) => s.calls).filter((c) => c.name === "issue_refund" && Number((c.args as Refund).amount) > ACME.refundApprovalLimit).map((c) => [c.id, ref]));
  const records = WEEK_RUNS.flatMap((r, i) => {
    const trace = simulate(r);
    return recordRun(
      { runId: r.id, traceId: ids.traceId(), agent: "ops-agent", tenant: r.tenant, actingUser: r.user, start: -r.daysAgo * DAY_MS + r.time, approvals: r.approvedBy ? approvalsOf(trace, `APR-${7700 + i} (${r.approvedBy})`) : {} },
      trace,
      TOOLS,
    );
  });
  const wrong = wrongRefundRequest();
  const trace = run(wrongSpec(), { maxSteps: 8 });
  records.push(
    ...recordRun({ runId: wrong.id, traceId: wrong.traceId, agent: "ops-agent", tenant: wrong.tenant, actingUser: wrong.user, start: wrong.at, approvals: approvalsOf(trace, `${RUN_APPROVAL} (u-202)`) }, trace, TOOLS),
  );
  log = records.sort((a, b) => a.time - b.time);
  return log;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** "Thu 14:31": the traffic day is a Monday. */
export function stamp(ms: number): string {
  const day = Math.floor(ms / DAY_MS);
  const weekday = WEEKDAYS[((day % 7) + 7) % 7];
  const t = ((ms % DAY_MS) + DAY_MS) % DAY_MS;
  return `${weekday} ${String(Math.floor(t / 3_600_000)).padStart(2, "0")}:${String(Math.floor((t % 3_600_000) / 60_000)).padStart(2, "0")}`;
}

// ---------------------------------------------------------------------------------------------
// Replay

/** The 17:20 run first, then the five runs like it: every week run with a refund to compare. */
export function replayCases(): ReplayCase<World>[] {
  const wrong = wrongSpec();
  return [
    { id: wrongRefundRequest().id, spec: wrong, recorded: run(wrong, { maxSteps: 8 }), intended: WRONG_INTENDED, wentWrong: true },
    ...WEEK_RUNS.filter((r) => r.replay).map((r) => ({ id: r.id, spec: specFor(r), recorded: simulate(r), intended: r.replay!.intended })),
  ];
}

export type FixId = "check" | "schema" | "prompt" | "model";

export const FIXES: readonly { id: FixId; label: string; how: string }[] = [
  { id: "check", label: "A check in code: the refunded order ID must come from a get_order result of this run", how: "A check on the results, outside the model." },
  { id: "schema", label: "A stricter schema: an order ID of exactly 7 characters, an amount of at most $500", how: "A-10243 is just as well formed as A-10234." },
  { id: "prompt", label: "A new line in the prompt: “Double-check the order number before refunding”", how: "A line in a prompt is a request, not a guarantee, and it changes other runs too." },
  { id: "model", label: "A different model", how: "It gets this one right and behaves differently elsewhere." },
];

const stricter = <W>(tools: readonly ToolDef<W>[]): ToolDef<W>[] =>
  tools.map((t) =>
    t.name === "issue_refund"
      ? {
          ...t,
          parameters: {
            ...t.parameters,
            properties: { ...t.parameters.properties, order_id: { type: "string", minLength: 7, maxLength: 7 }, amount: { type: "number", minimum: 0.01, maximum: 500 } },
          },
        }
      : t,
  );

export function changeFor(fix: FixId | null, c: ReplayCase<World>): Change<World> {
  if (fix === "check") return { tools: requireLookedUpOrder };
  if (fix === "schema") return { tools: stricter };
  if (fix === null) return {};
  const own = WEEK_RUNS.find((r) => r.id === c.id)?.replay?.[fix];
  const policy = c.wentWrong ? RIGHT_POLICY : own;
  return policy ? { policy } : {};
}

/** Every case replayed with a fix, or with no change (`null`): does the recording reproduce? */
export const tryFix = (fix: FixId | null) => tryChange(replayCases(), (c) => changeFor(fix, c));
