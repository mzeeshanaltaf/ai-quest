/**
 * The plans of lesson I6: the step cards Plan It hands out, each task's best wiring and some flawed
 * ones, the surprises of its second round and the complaint the PlanBoard animation works through.
 * Import it only from lazily loaded code.
 */
import type { PlanContext, PlanStep, StepCard, Surprise } from "@/lib/agents/plan";
import type { ToolRequest } from "@/lib/agents/types";
import { TOOLS } from "./tools";
import { WORLD, type World } from "./world";

/** The tools a step may use. `draft` is work the model does itself. */
export const PLAN_TOOLS: readonly string[] = [...TOOLS.map((t) => t.name), "draft"];

const card = (id: string, text: string, tool: string, needs: string[], gives: string[]): StepCard => ({ id, text, tool, needs, gives });

/** The cards a plan uses, in order, each with what it waits for. */
export const wire = (cards: readonly StepCard[], deps: Readonly<Record<string, readonly string[]>>): PlanStep[] =>
  Object.entries(deps).map(([id, dependsOn]) => ({ ...cards.find((c) => c.id === id)!, dependsOn }));

export interface PlanTask {
  id: string;
  goal: string;
  context: PlanContext;
  /** Every card on offer. Some aren't needed. */
  cards: readonly StepCard[];
  best: readonly PlanStep[];
  /** Wirings that fail the checker. */
  flawed: readonly (readonly PlanStep[])[];
}

const COMPLAINT_CARDS = [
  card("draft", "Draft the reply", "draft", ["order", "stock", "returns rules"], ["draft"]),
  card("stock", "Check for a replacement tent", "check_stock", ["order"], ["stock"]),
  card("tickets", "Search old support tickets", "search_tickets", [], ["past complaints"]),
  card("lookup", "Look up the order", "get_order", ["order ID"], ["order"]),
  card("send", "Email the customer", "send_email", ["draft"], ["sent reply"]),
  card("rules", "Check the returns rules", "search_help", [], ["returns rules"]),
];

const MAT_CARDS = [
  card("refund", "Refund the mat", "issue_refund", ["order", "day count", "returns rules"], ["refund"]),
  card("lookup", "Look up the order", "get_order", ["order ID"], ["order"]),
  card("email", "Tell the customer", "send_email", ["refund"], ["sent reply"]),
  card("days", "Count the days since delivery", "calculate", ["order"], ["day count"]),
  card("stock", "Check the stock of mats", "check_stock", ["order"], ["stock"]),
  card("rules", "Check the returns rules", "search_help", [], ["returns rules"]),
];

export const PLAN_TASKS: readonly PlanTask[] = [
  {
    id: "damaged-tent",
    goal: "The tent from order A-10234 arrived damaged. Work out what we can offer, and tell the customer.",
    context: { tools: PLAN_TOOLS, given: ["order ID"], wants: ["sent reply"] },
    cards: COMPLAINT_CARDS,
    best: wire(COMPLAINT_CARDS, { lookup: [], rules: [], stock: ["lookup"], draft: ["stock", "rules"], send: ["draft"] }),
    flawed: [
      // Drafting before the facts are in.
      wire(COMPLAINT_CARDS, { lookup: [], rules: [], stock: ["lookup"], draft: ["lookup"], send: ["draft"] }),
      // Sending before anything is written.
      wire(COMPLAINT_CARDS, { lookup: [], rules: [], stock: ["lookup"], send: [], draft: ["stock", "rules", "send"] }),
    ],
  },
  {
    id: "returned-mat",
    goal: "Refund the returned sleeping mat on order A-10533, if the rules allow, and tell the customer.",
    context: { tools: PLAN_TOOLS, given: ["order ID"], wants: ["sent reply"] },
    cards: MAT_CARDS,
    best: wire(MAT_CARDS, { lookup: [], rules: [], days: ["lookup"], refund: ["days", "rules"], email: ["refund"] }),
    flawed: [
      // Refunding before checking the window.
      wire(MAT_CARDS, { lookup: [], rules: [], days: ["lookup"], refund: ["lookup", "rules"], email: ["refund"] }),
      // Telling the customer before the refund.
      wire(MAT_CARDS, { lookup: [], rules: [], days: ["lookup"], email: [], refund: ["days", "rules"] }),
    ],
  },
];

/** The same shop on a day when one product has sold out. */
export const soldOut = (world: World, sku: string): World => ({
  ...world,
  products: { ...world.products, [sku]: { ...world.products[sku], stock: { north: 0, south: 0, "eu-hub": 0 } } },
});

export const PLAN_GOAL = "Handle a complaint: the tent from order A-10234 arrived damaged.";

const ANIMATION_CARDS = [
  card("lookup", "Look up the order", "get_order", ["order ID"], ["order"]),
  card("stock", "Check stock for a replacement", "check_stock", ["order"], ["stock"]),
  card("draft", "Draft a reply", "draft", ["stock"], ["draft"]),
  card("replace", "Send a replacement", "send_email", ["draft"], ["resolution"]),
];

export const ANIMATION_PLAN = wire(ANIMATION_CARDS, { lookup: [], stock: ["lookup"], draft: ["stock"], replace: ["draft"] });

/** What replanning adds when there is nothing to send. */
export const OFFER_REFUND: PlanStep = {
  ...card("refund", "Offer a refund (needs approval)", "issue_refund", ["draft"], ["resolution"]),
  dependsOn: ["draft"],
};

export interface PlanSurprise {
  id: string;
  /** The step of the plan that has just happened. */
  step: string;
  /** A tool call whose real result is shown, or something the customer wrote. */
  observed: { call: ToolRequest; world: World } | { message: string };
  facts: Surprise;
  why: string;
}

export const SURPRISE_GOAL = PLAN_TASKS[0].goal;

export const SURPRISES: readonly PlanSurprise[] = [
  {
    id: "as-expected",
    step: "Look up the order",
    observed: { call: { name: "get_order", args: { order_id: "A-10234" } }, world: WORLD },
    facts: { asExpected: true, newGoal: false, ambiguous: false },
    why: "A delivered tent order is what the plan assumed. Changing a plan that still fits only costs tokens.",
  },
  {
    id: "sold-out",
    step: "Check for a replacement tent",
    observed: { call: { name: "check_stock", args: { sku: "TR-2" } }, world: soldOut(WORLD, "TR-2") },
    facts: { asExpected: false, newGoal: false, ambiguous: false },
    why: "Every warehouse is empty, so the plan can't offer a replacement. It needs a different step.",
  },
  {
    id: "second-order",
    step: "Draft the reply",
    observed: { message: "The customer adds: “The water bottle from order A-10501 leaks too.”" },
    facts: { asExpected: true, newGoal: true, ambiguous: false },
    why: "That is a second thing to sort out. The plan has no step for it, so it needs new ones.",
  },
  {
    id: "which-fix",
    step: "Draft the reply",
    observed: { message: "The customer writes: “Just sort it out. Money back or another tent, I don't know.”" },
    facts: { asExpected: true, newGoal: false, ambiguous: true },
    why: "Refund or replacement leads to different actions, and one of them moves money. Ask before planning either.",
  },
];
