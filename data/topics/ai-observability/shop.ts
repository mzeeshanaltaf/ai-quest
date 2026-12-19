/**
 * What AI Observability's requests run on: the ops agent's world on the traffic day, its scripted
 * runs, and the customer knowledge index. Everything is reused from the earlier topics (the ops world
 * and tools from AI Agents, the corpus from RAG, the shop rules from `data/scenarios/acme.ts`); this
 * file only adds the traffic day's date, one more order and the policies. Import it only from lazily
 * loaded code.
 */
import { ACME } from "@/data/scenarios/acme";
import { TOOLS, type OrderData } from "@/data/topics/ai-agents/tools";
import { SYSTEM_PROMPT } from "@/data/topics/ai-agents/tasks";
import { WORLD, type World } from "@/data/topics/ai-agents/world";
import { CORPUS, readable } from "@/data/topics/rag/corpus";
import { SECTIONS } from "@/data/topics/rag/indexes";
import { run } from "@/lib/agents/runtime";
import type { Action, AgentSpec, Policy, PolicyView, Trace, ToolRequest } from "@/lib/agents/types";
import { chunkAll } from "@/lib/rag/chunk";
import type { Chunk } from "@/lib/rag/types";

/** The traffic day: a few days after Acme Assist's launch (AI Application Engineering's "now" is 2026-11-20). */
export const DAY_DATE = "2026-11-23";

/**
 * The ops world on the traffic day. One order is added: A-10243, another customer's tent, whose ID
 * differs from A-10234 only by two swapped digits.
 */
export const OPS_WORLD: World = {
  ...WORLD,
  today: DAY_DATE,
  orders: [
    ...WORLD.orders,
    { id: "A-10243", customer: "C-1618", placed: "2026-11-14", status: "delivered", delivered: "2026-11-19", items: [{ sku: "TR-2", name: "Trailhead 2 tent", price: 149 }] },
  ],
};

// Policies: what the scripted model does. A rule sees only the goal, the steps and their results.

const got = <T,>(view: PolicyView, tool: string) => view.steps.flatMap((s) => s.results).findLast((r) => r.ok && r.name === tool)?.data as T | undefined;
const failed = (view: PolicyView, tool: string) => view.last.some((r) => !r.ok && r.name === tool);
const call = (name: string, args: unknown): ToolRequest => ({ name, args });
const ask = (name: string, args: unknown): Action => ({ type: "tools", calls: [call(name, args)] });
const say = (text: string): Action => ({ type: "answer", text });
const always = () => true;

export interface OpsTask {
  id: string;
  goal: string;
  policy: Policy;
}

/** A status question: look the order up, then answer from what came back. */
const lookup = (id: string, goal: string): OpsTask => ({
  id,
  goal,
  policy: [
    { when: (v) => v.steps.length === 0, then: () => ask("get_order", { order_id: goal.match(/A-\d{5}/)![0] }) },
    {
      when: (v) => failed(v, "get_order"),
      then: () => say("I couldn't reach the courier's tracking service just now. Please try again in a few minutes."),
    },
    {
      when: always,
      then: (v) => {
        const o = got<OrderData>(v, "get_order")!;
        return say(o.status === "delivered" ? `Order ${o.order_id} was delivered on ${o.delivered_at}.` : `Order ${o.order_id} is on its way.`);
      },
    },
  ],
});

export const OPS_TASKS: Readonly<Record<string, OpsTask>> = {
  "order-status": lookup("order-status", "Where is order A-10501?"),
  "order-delivered": lookup("order-delivered", "Has order A-10533 arrived?"),
  "in-transit": lookup("in-transit", "Where is order A-10458? The customer is asking."),
  "refund-bottle": {
    id: "refund-bottle",
    goal: "Please refund the water bottle from A-10501. It leaks.",
    policy: [
      { when: (v) => v.steps.length === 0, then: () => ask("get_order", { order_id: "A-10501" }) },
      { when: (v) => v.steps.length === 1, then: () => ask("issue_refund", { order_id: "A-10501", amount: 24, reason: "Leaking bottle" }) },
      { when: always, then: () => say("I've refunded $24 for the water bottle on A-10501.") },
    ],
  },
  /**
   * The 17:20 incident: the model reads A-10234 back correctly, then calls `issue_refund` with A-10243.
   * The refund tool can't know it was meant for another order: A-10243 is a real, refundable order.
   */
  "wrong-refund": {
    id: "wrong-refund",
    goal: "Please refund my tent from A-10234, it arrived torn. You can reach me at jo.taylor@mail.example.",
    policy: [
      { when: (v) => v.steps.length === 0, then: () => ask("get_order", { order_id: "A-10234" }) },
      { when: (v) => v.steps.length === 1, then: () => ask("issue_refund", { order_id: "A-10243", amount: 149, reason: "Tent arrived torn" }) },
      { when: always, then: () => say("Your refund of $149 for order A-10234 has been issued.") },
    ],
  },
  /** The model is told the lookup failed and answers as if it had worked. */
  "error-ignored": {
    id: "error-ignored",
    goal: "Where is order A-10458? The customer wants a delivery date.",
    policy: [
      { when: (v) => v.steps.length === 0, then: () => ask("get_order", { order_id: "A-10458" }) },
      { when: always, then: () => say("Order A-10458 is with the courier and will arrive tomorrow.") },
    ],
  },
  /** A long answer that runs into the reply's token limit. */
  "cut-off": {
    id: "cut-off",
    goal: "Which warehouses have the Trailhead 2 tent, and what should I tell the customer about delivery?",
    policy: [
      { when: (v) => v.steps.length === 0, then: () => ask("check_stock", { sku: "TR-2" }) },
      {
        when: always,
        then: () =>
          say(
            "The Trailhead 2 tent is in stock at two warehouses: 4 in the north warehouse and 12 at the EU hub. The south warehouse has none. " +
              "Tell the customer that delivery to the UK usually takes 2 to 4 working days and to the EU 3 to 7 working days, that standard delivery is free on orders over €50, " +
              "and that we email a tracking link as soon as the parcel leaves the warehouse. If it hasn't arrived after 10 working days, they should contact our support team.",
          ),
      },
    ],
  },
};

/** The reply token limit the ops agent runs with. */
export const OPS_MAX_TOKENS = 100;

export const specOf = (task: OpsTask): AgentSpec<World> => ({
  goal: task.goal,
  system: SYSTEM_PROMPT,
  tools: TOOLS,
  policy: task.policy,
  world: OPS_WORLD,
  returnWindowDays: ACME.returnWindowDays,
  // Refunds over the limit wait for a person; on the traffic day a member of staff approves them.
  approval: { needs: (c) => c.name === "issue_refund" && Number((c.args as { amount?: number }).amount) > ACME.refundApprovalLimit, decide: () => ({ type: "approve" }) },
});

const runs = new Map<string, Trace<World>>();

/** Each task's run through `lib/agents/runtime.ts`, made once. */
export function opsRun(id: string): Trace<World> {
  let trace = runs.get(id);
  if (!trace) {
    trace = run(specOf(OPS_TASKS[id]), { maxSteps: 8 });
    runs.set(id, trace);
  }
  return trace;
}

// The knowledge feature's index.

/**
 * What a customer's question can reach: every public document, current or not, in both languages
 * (the filter decides what comes back). German documents are listed first, so when an English and a
 * German chunk score the same, a German question gets the German one: German questions search this
 * order, English ones `KNOWLEDGE_EN`.
 */
const PUBLIC = readable(CORPUS.filter((d) => d.meta.access === "public"));
export const KNOWLEDGE_EN: readonly Chunk[] = chunkAll(PUBLIC, SECTIONS);
export const KNOWLEDGE_DE: readonly Chunk[] = chunkAll([...PUBLIC.filter((d) => d.meta.language === "de"), ...PUBLIC.filter((d) => d.meta.language !== "de")], SECTIONS);

export const INDEX_VERSION = "kb-2026-11-20";
export const EMBEDDING_MODEL = "toy-embed-10d";
