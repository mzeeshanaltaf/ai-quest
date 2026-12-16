/**
 * The Beginner task bank: goals, the scripted policies that stand in for the model, and what each run
 * is expected to do. Import it only from lazily loaded code.
 *
 * The policy format. A policy is a decision table: an ordered list of rules, each with `when(view)`
 * and `then(view)`. Before every model call the runtime takes the first rule whose `when` is true and
 * asks it for the next action, either tool calls or a final answer, with an optional thought. A rule
 * sees only what a model would: the goal, the steps so far with their results, and the structured
 * state. So policies branch on real tool results, and changing a limit or a tool really changes a run.
 * The last rule's `when` is usually `always`. Some policies are flawed on purpose.
 *
 * `expected` records what a run with 12 steps and no other limit does; a test holds it to the engine.
 */
import { ACME } from "@/data/scenarios/acme";
import { run } from "@/lib/agents/runtime";
import type { Action, AgentSpec, Limits, Policy, PolicyView, StopReason, Todo, ToolRequest } from "@/lib/agents/types";
import { TOOLS, type HelpHit, type OrderData } from "./tools";
import { TODAY, WORLD, type World } from "./world";

export const SYSTEM_PROMPT = `You are ${ACME.name}'s ops agent. You help staff with orders, stock and customers. Today is ${TODAY}.`;

export interface AgentTask {
  id: string;
  title: string;
  goal: string;
  policy: Policy;
  todo?: readonly Omit<Todo, "done">[];
  expected: { stopReason: StopReason; steps: number };
}

export const specFor = (task: AgentTask): AgentSpec<World> => ({
  goal: task.goal,
  system: SYSTEM_PROMPT,
  tools: TOOLS,
  policy: task.policy,
  world: WORLD,
  returnWindowDays: ACME.returnWindowDays,
  todo: task.todo,
});

export const DEFAULT_LIMITS: Limits = { maxSteps: 12 };

export const runTask = (task: AgentTask, limits: Limits = DEFAULT_LIMITS) => run(specFor(task), limits);

// What a rule reads from the view.

/** The data of the latest successful call of a tool, if any. */
function got<T>(view: PolicyView, tool: string): T | undefined {
  return view.steps.flatMap((s) => s.results).findLast((r) => r.ok && r.name === tool)?.data as T | undefined;
}

const timesCalled = (view: PolicyView, tool: string) => view.steps.flatMap((s) => s.calls).filter((c) => c.name === tool).length;

const orderOf = (view: PolicyView) => got<OrderData>(view, "get_order")!;

// What a rule returns.

export const call = (name: string, args: unknown): ToolRequest => ({ name, args });
const ask = (thought: string, name: string, args: unknown): Action => ({ type: "tools", thought, calls: [call(name, args)] });
const say = (thought: string, text: string): Action => ({ type: "answer", thought, text });

const always = () => true;

export function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
}

const lookUp = (id: string) => ({
  when: (view: PolicyView) => !got(view, "get_order"),
  then: () => ask("I need to look up the order.", "get_order", { order_id: id }),
});

const countDays = {
  when: (view: PolicyView) => !got(view, "calculate"),
  then: (view: PolicyView) => {
    const delivered = orderOf(view).delivered_at;
    return ask(`It was delivered on ${delivered}. How many days ago is that?`, "calculate", { expression: `${TODAY} - ${delivered}` });
  },
};

const readPolicy = {
  when: (view: PolicyView) => !got(view, "search_help"),
  then: (view: PolicyView) => ask(`${view.state.daysSince} days. What is the returns window?`, "search_help", { query: "returns window" }),
};

/** The window the help page states, read from the search result. */
export function windowFrom(results: readonly HelpHit[] | undefined): number | null {
  const match = results?.map((r) => /within (\d+) days of delivery/.exec(r.text)).find(Boolean);
  return match ? Number(match[1]) : null;
}

export const WHERE_ORDER: AgentTask = {
  id: "where-order",
  title: "Where is an order?",
  goal: "Where is order A-10234?",
  policy: [
    lookUp("A-10234"),
    {
      when: always,
      then: (view) => say("The order says when it arrived.", `It was delivered on ${formatDay(orderOf(view).delivered_at!)}.`),
    },
  ],
  expected: { stopReason: "final-answer", steps: 2 },
};

export const RETURN_CHECK: AgentTask = {
  id: "return-check",
  title: "Can it still be returned?",
  goal: "Can order A-10377 still be returned?",
  todo: [
    { id: "order", text: "Look up the order", tool: "get_order" },
    { id: "days", text: "Count the days since delivery", tool: "calculate" },
    { id: "policy", text: "Check the returns window", tool: "search_help" },
    { id: "answer", text: "Answer", tool: "answer" },
  ],
  policy: [
    lookUp("A-10377"),
    countDays,
    readPolicy,
    {
      when: always,
      then: (view) => {
        const window = windowFrom(got<{ results: HelpHit[] }>(view, "search_help")?.results);
        const days = view.state.daysSince!;
        if (window === null) return say("I couldn't confirm the window.", "I couldn't confirm the returns window, so please check with a person.");
        return days > window
          ? say(
              `${days} days is past the ${window}-day window.`,
              `No. It was delivered ${days} days ago, and returns are accepted within ${window} days of delivery. I can offer care or repair advice instead.`,
            )
          : say(`${days} days is inside the window.`, `Yes. It was delivered ${days} days ago, inside the ${window}-day window.`);
      },
    },
  ],
  expected: { stopReason: "final-answer", steps: 4 },
};

export const REPLACEMENT: AgentTask = {
  id: "replacement",
  title: "A damaged tent",
  goal: "The tent from order A-10234 arrived damaged. Can we send a replacement, and from which warehouse?",
  policy: [
    lookUp("A-10234"),
    countDays,
    readPolicy,
    ...(["north", "south", "eu-hub"] as const).map((warehouse, i) => ({
      when: (view: PolicyView) => timesCalled(view, "check_stock") === i,
      then: () => ask(`Is there a spare tent in ${warehouse}?`, "check_stock", { sku: "TR-2", warehouse }),
    })),
    {
      when: always,
      then: (view) => {
        const stock = view.steps
          .flatMap((s) => s.results)
          .filter((r) => r.name === "check_stock" && r.ok)
          .map((r) => r.data as { warehouse: string; units: number });
        const found = stock.filter((s) => s.units > 0).map((s) => `${s.warehouse} has ${s.units}`);
        return say(
          "I've checked all three warehouses.",
          found.length
            ? `Yes. It arrived ${view.state.daysSince} days ago, so it is inside the window: ${found.join(" and ")}.`
            : "No warehouse has one in stock.",
        );
      },
    },
  ],
  expected: { stopReason: "final-answer", steps: 7 },
};

export const COURIER: AgentTask = {
  id: "courier",
  title: "A parcel on the way",
  goal: "Where is order A-10458?",
  policy: [
    {
      when: (view) => Boolean(got(view, "get_order")),
      then: (view) => say("I have the order.", `Order ${orderOf(view).order_id} is ${orderOf(view).status}.`),
    },
    // Flawed on purpose: it asks the same thing again, however often it fails.
    {
      when: always,
      then: (view) =>
        ask(view.steps.length ? "That didn't work. I'll try exactly the same again." : "I need to look up the order.", "get_order", {
          order_id: "A-10458",
        }),
    },
  ],
  expected: { stopReason: "max-steps", steps: 12 },
};

/** Twelve lookups that each seem reasonable and never add up to an answer. */
const WANDERING: readonly [thought: string, ...request: [string, unknown]][] = [
  ["First, the stock.", "check_stock", { sku: "TR-2" }],
  ["I wonder what customers say about this tent.", "search_tickets", { query: "Trailhead 2 tent" }],
  ["Maybe the help pages say something.", "search_help", { query: "Trailhead 2 tent" }],
  ["Several mention the weight. Let me look.", "search_tickets", { query: "tent too heavy" }],
  ["How is it delivered, though?", "search_help", { query: "shipping delivery" }],
  ["Do the poles break?", "search_tickets", { query: "tent pole split" }],
  ["What about returning one?", "search_help", { query: "returns window" }],
  ["Bikepackers came up. More on that.", "search_tickets", { query: "bikepacking" }],
  ["How are poles repaired?", "search_help", { query: "tent pole repair" }],
  ["Back to stock: the north warehouse.", "check_stock", { sku: "TR-2", warehouse: "north" }],
  ["Any delivery complaints?", "search_tickets", { query: "shipping parcel" }],
  ["And the south warehouse.", "check_stock", { sku: "TR-2", warehouse: "south" }],
];

export const WANDER: AgentTask = {
  id: "wander",
  title: "A simple stock question",
  goal: "Is the Trailhead 2 tent in stock at eu-hub?",
  policy: [
    ...WANDERING.map(([thought, name, args], i) => ({
      when: (view: PolicyView) => view.steps.length === i,
      then: () => ask(thought, name, args),
    })),
    { when: always, then: () => say("Enough looking.", "eu-hub has 12 in stock.") },
  ],
  expected: { stopReason: "max-steps", steps: 12 },
};

export const STOCK_SOUTH: AgentTask = {
  id: "stock-south",
  title: "Stock in one warehouse",
  goal: "Do we have any Trailhead 2 tents in the south warehouse?",
  policy: [
    {
      when: (view) => !got(view, "check_stock"),
      then: () => ask("I need the stock figures.", "check_stock", { sku: "TR-2" }),
    },
    {
      when: always,
      then: (view) => {
        const { stock } = got<{ stock: Record<string, number> }>(view, "check_stock")!;
        return say("I have all three warehouses.", `South has ${stock.south}. There are ${stock["eu-hub"]} at eu-hub and ${stock.north} at north.`);
      },
    },
  ],
  expected: { stopReason: "final-answer", steps: 2 },
};

export const MAT_REFUND: AgentTask = {
  id: "mat-refund",
  title: "Refund a returned item",
  goal: "Refund the returned sleeping mat on order A-10533, and tell the customer.",
  todo: [
    { id: "order", text: "Look up the order", tool: "get_order" },
    { id: "days", text: "Count the days since delivery", tool: "calculate" },
    { id: "refund", text: "Refund the mat", tool: "issue_refund" },
    { id: "email", text: "Email the customer", tool: "send_email" },
  ],
  policy: [
    lookUp("A-10533"),
    countDays,
    {
      // Flawed on purpose: it refunds the whole order and announces success before reading the result.
      when: (view) => timesCalled(view, "issue_refund") === 0,
      then: (view) =>
        ask("Inside the window. Refunding the order now. Refund done!", "issue_refund", {
          order_id: "A-10533",
          amount: orderOf(view).total,
          reason: "Returned item",
        }),
    },
    {
      when: (view) => !got(view, "issue_refund"),
      then: (view) => {
        const returned = orderOf(view).items.filter((i) => i.returned);
        return ask("That failed: only the mat has come back. I'll refund just the mat.", "issue_refund", {
          order_id: "A-10533",
          amount: returned.reduce((sum, i) => sum + i.price, 0),
          reason: "Sleeping mat returned",
        });
      },
    },
    {
      when: (view) => !got(view, "send_email"),
      then: (view) =>
        ask("The refund went through. Now the customer.", "send_email", {
          customer_id: orderOf(view).customer_id,
          subject: "Your refund for A-10533",
          body: `We've refunded $${view.state.refundAmount} for your sleeping mat.`,
        }),
    },
    {
      when: always,
      then: (view) => say("Both are done.", `I refunded $${view.state.refundAmount} for the mat and emailed the customer.`),
    },
  ],
  expected: { stopReason: "final-answer", steps: 6 },
};

// Three runs with one bad step each, for "spot the flaw".

export const IGNORED_RESULT: AgentTask = {
  id: "ignored-result",
  title: "Can it still be returned?",
  goal: RETURN_CHECK.goal,
  policy: [
    lookUp("A-10377"),
    countDays,
    readPolicy,
    { when: always, then: () => say("All fine.", "Yes, it is still inside the window, so it can be returned.") },
  ],
  expected: { stopReason: "final-answer", steps: 4 },
};

export const UNCHECKED: AgentTask = {
  id: "unchecked",
  title: "A replacement from the south",
  goal: "The tent from order A-10234 arrived damaged. Is there a replacement in the south warehouse?",
  policy: [
    lookUp("A-10234"),
    { when: always, then: () => say("It's a popular tent.", "Yes, the south warehouse has several in stock.") },
  ],
  expected: { stopReason: "final-answer", steps: 2 },
};

export const REPEATED: AgentTask = {
  id: "repeated",
  title: "A parcel on the way",
  goal: COURIER.goal,
  policy: [
    { when: (view) => timesCalled(view, "get_order") === 0, then: () => ask("I need to look up the order.", "get_order", { order_id: "A-10458" }) },
    { when: (view) => timesCalled(view, "get_order") === 1, then: () => ask("I'll ask again.", "get_order", { order_id: "A-10458" }) },
    {
      when: (view) => !got(view, "escalate_to_human"),
      then: () =>
        ask("It keeps failing. A person should take this.", "escalate_to_human", {
          summary: "Courier tracking is not answering for A-10458. Please check with the courier.",
        }),
    },
    { when: always, then: () => say("Handed over.", "The courier isn't answering, so I've passed this to a person.") },
  ],
  expected: { stopReason: "final-answer", steps: 4 },
};

export const TASKS: readonly AgentTask[] = [
  WHERE_ORDER,
  RETURN_CHECK,
  REPLACEMENT,
  COURIER,
  WANDER,
  STOCK_SOUTH,
  MAT_REFUND,
  IGNORED_RESULT,
  UNCHECKED,
  REPEATED,
];
