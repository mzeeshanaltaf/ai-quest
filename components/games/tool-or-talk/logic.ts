/**
 * Tool or Talk. Which tool the model should reach for is authored; whatever is picked then really
 * runs on the world. The second round's choices by each description are scripted.
 */
import { TOOLS, toolByName } from "@/data/topics/ai-agents/tools";
import { WORLD } from "@/data/topics/ai-agents/world";
import { executeCall } from "@/lib/agents/tools";
import type { ToolRequest, ToolResult } from "@/lib/agents/types";

export { MAX_SCORE } from "./max";

export const PICKS = ["answer", "get_order", "check_stock", "search_help", "calculate", "send_email", "none"] as const;
export type Pick = (typeof PICKS)[number];

export const PICK_LABELS: Record<Pick, string> = {
  answer: "Answer directly",
  get_order: "get_order",
  check_stock: "check_stock",
  search_help: "search_help",
  calculate: "calculate",
  send_email: "send_email",
  none: "No tool can do it",
};

export interface StaffRequest {
  id: string;
  text: string;
  answer: Pick;
  why: string;
  /** What the request is about: the simulated model's argument when it reaches for an odd tool. */
  about: string;
  /** The arguments of the right call. */
  args?: unknown;
  /** What the model writes when it answers without any tool. */
  talk: string;
}

export const REQUESTS: readonly StaffRequest[] = [
  {
    id: "stock",
    text: "Is the Trailhead 2 in stock at eu-hub?",
    answer: "check_stock",
    about: "Trailhead 2",
    args: { sku: "TR-2", warehouse: "eu-hub" },
    talk: "It's a popular tent, so it should be in stock.",
    why: "Stock changes by the hour. Only the stock system knows, so the model has to look it up.",
  },
  {
    id: "window",
    text: "What's our returns window?",
    answer: "search_help",
    about: "returns window",
    args: { query: "returns window" },
    talk: "Shops usually give you 14 days.",
    why: "Acme's policy is in its help pages. From memory, the model gives a typical window, not Acme's.",
  },
  {
    id: "percent",
    text: "What is 17% of $240?",
    answer: "calculate",
    about: "17% of $240",
    args: { expression: "17% * 240" },
    talk: "That's about $42.",
    why: "Models are unreliable at exact arithmetic. A calculator isn't.",
  },
  {
    id: "rephrase",
    text: "Rephrase this reply more warmly: “Your parcel is late.”",
    answer: "answer",
    about: "a warmer reply",
    talk: "I'm so sorry your parcel is taking longer than you expected.",
    why: "Rewording is what the model is good at. Nothing needs looking up or doing.",
  },
  {
    id: "pickup",
    text: "Book a courier to collect a return tomorrow.",
    answer: "none",
    about: "courier pickup",
    talk: "Done, I've booked a courier for tomorrow.",
    why: "None of the tools books pickups. The model should say so rather than pretend.",
  },
  {
    id: "where",
    text: "Where is order A-10234?",
    answer: "get_order",
    about: "A-10234",
    args: { order_id: "A-10234" },
    talk: "It should arrive in a few days.",
    why: "The order system knows. The model would only be guessing, and here the guess is wrong: it has arrived.",
  },
  {
    id: "email",
    text: "Email customer C-1042 that their water bottle refund is on its way.",
    answer: "send_email",
    about: "C-1042",
    args: { customer_id: "C-1042", subject: "Your refund", body: "Your refund for the water bottle is on its way." },
    talk: "Sure, I've let them know.",
    why: "Only a tool can send anything. It can't be unsent, which is why later lessons add approval.",
  },
  {
    id: "thanks",
    text: "Write one friendly sentence thanking a customer for their patience.",
    answer: "answer",
    about: "a thank-you sentence",
    talk: "Thank you so much for your patience while we sort this out.",
    why: "The model can write this itself. A tool call would only add time and cost.",
  },
];

/** The arguments the simulated model sends when told to use this tool for this request. */
function argsFor(request: StaffRequest, tool: string): unknown {
  if (tool === request.answer) return request.args;
  switch (tool) {
    case "get_order":
      return { order_id: request.about };
    case "check_stock":
      return { sku: request.about };
    case "search_help":
      return { query: request.about };
    case "calculate":
      return { expression: request.about };
    default:
      return { customer_id: "C-1042", subject: "About your request", body: request.text };
  }
}

export type PickOutcome =
  | { kind: "tool"; call: ToolRequest; result: ToolResult; sent: boolean }
  | { kind: "talk"; text: string; unchecked: boolean };

export function runPick(request: StaffRequest, pick: Pick): PickOutcome {
  if (pick === "answer") return { kind: "talk", text: request.talk, unchecked: request.answer !== "answer" };
  if (pick === "none") return { kind: "talk", text: "I can't do that with the tools I have.", unchecked: false };
  const call = { name: pick, args: argsFor(request, pick) };
  const { result } = executeCall(TOOLS, { ...call, id: "call_1" }, WORLD);
  return { kind: "tool", call, result, sent: pick === "send_email" && result.ok };
}

// Round 2: which description leads the model to call the tool correctly?

export interface DescriptionPair {
  id: string;
  title: string;
  options: readonly { name: string; description: string; /** One call per test request. */ calls: readonly ToolRequest[] }[];
  requests: readonly [string, string];
  answer: 0 | 1;
  why: string;
}

const getOrder = toolByName("get_order")!;
const searchHelp = toolByName("search_help")!;

export const PAIRS: readonly DescriptionPair[] = [
  {
    id: "name",
    title: "Two ways to describe an order lookup",
    requests: ["Where is order A-10501?", "Which warehouses have the Trailhead 2?"],
    options: [
      {
        name: "lookup",
        description: "Looks things up.",
        calls: [
          { name: "search_help", args: { query: "where is order A-10501" } },
          { name: "lookup", args: { order_id: "Trailhead 2" } },
        ],
      },
      {
        name: getOrder.name,
        description: getOrder.description,
        calls: [
          { name: "get_order", args: { order_id: "A-10501" } },
          { name: "check_stock", args: { sku: "TR-2" } },
        ],
      },
    ],
    answer: 1,
    why: "A clear name and description say what the tool is for and what goes in. “Looks things up” fits everything and nothing, so the model guesses.",
  },
  {
    id: "when-not",
    title: "Two descriptions of the help search",
    requests: ["Is the Trailhead 2 in stock?", "Has order A-10377 been delivered?"],
    options: [
      {
        name: searchHelp.name,
        description: searchHelp.description,
        calls: [
          { name: "check_stock", args: { sku: "TR-2" } },
          { name: "get_order", args: { order_id: "A-10377" } },
        ],
      },
      {
        name: searchHelp.name,
        description: "Search Acme's help pages for anything about Acme's products and orders.",
        calls: [
          { name: "search_help", args: { query: "Trailhead 2 in stock" } },
          { name: "search_help", args: { query: "order A-10377 delivered" } },
        ],
      },
    ],
    answer: 0,
    why: "Saying when not to use a tool, and what to use instead, stops it firing on questions it can't answer.",
  },
  {
    id: "argument",
    title: "Two descriptions of the same argument, order_id",
    requests: ["Look up the boots order, A-10377.", "What did order 10501 contain?"],
    options: [
      {
        name: "get_order",
        description: "order_id: “The order.”",
        calls: [
          { name: "get_order", args: { order_id: "the boots order" } },
          { name: "get_order", args: { order_id: "10501" } },
        ],
      },
      {
        name: "get_order",
        description: "order_id: “The order ID, like A-10234.”",
        calls: [
          { name: "get_order", args: { order_id: "A-10377" } },
          { name: "get_order", args: { order_id: "A-10501" } },
        ],
      },
    ],
    answer: 1,
    why: "Arguments need descriptions too. An example of the format tells the model what to pull out of the request, and how to write it.",
  },
];

/** The first pair's vaguely described tool is the order lookup under another name. */
const PAIR_TOOLS = [...TOOLS, { ...getOrder, name: "lookup" }];

export const runCall = (call: ToolRequest) => executeCall(PAIR_TOOLS, { ...call, id: "call_1" }, WORLD).result;
