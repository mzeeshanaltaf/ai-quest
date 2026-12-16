/** Call Builder: the model's replies are authored; what code should do with each is computed. */
import { TOOLS, toolByName } from "@/data/topics/ai-agents/tools";
import { WORLD } from "@/data/topics/ai-agents/world";
import type { Question } from "@/data/types";
import { checkCall, executeCall, triage, type Verdict } from "@/lib/agents/tools";
import type { ToolRequest } from "@/lib/agents/types";

export { MAX_SCORE } from "./max";

export const VERDICT_LABELS: Record<Verdict, string> = {
  run: "Run the call",
  invalid: "Send back a validation error",
  "run-all": "Run all the calls",
  "unknown-tool": "Reject an unknown tool",
  "ask-user": "Ask the user",
};

export const VERDICTS = Object.keys(VERDICT_LABELS) as Verdict[];

export interface CallCase {
  id: string;
  user: string;
  calls: readonly ToolRequest[];
  /** Arguments the user's words gave a value for. */
  stated: readonly string[];
  why: string;
  /** For `ask-user`: what the app asks. */
  ask?: string;
}

export const CASES: readonly CallCase[] = [
  {
    id: "valid",
    user: "Where is order A-10234?",
    calls: [{ name: "get_order", args: { order_id: "A-10234" } }],
    stated: ["order_id"],
    why: "The tool exists and the arguments match its schema, so your code runs it.",
  },
  {
    id: "number",
    user: "Check order 10234 for me.",
    calls: [{ name: "get_order", args: { order_id: 10234 } }],
    stated: ["order_id"],
    why: "order_id must be a string. Send the error back as the result, and the model can correct itself.",
  },
  {
    id: "parallel",
    user: "How many Trailhead 2 tents are in each warehouse?",
    calls: (["north", "south", "eu-hub"] as const).map((warehouse) => ({ name: "check_stock", args: { sku: "TR-2", warehouse } })),
    stated: ["sku"],
    why: "Three valid calls that don't depend on each other. Run them all, and return each result with its own ID.",
  },
  {
    id: "unknown",
    user: "Cancel order A-10458.",
    calls: [{ name: "cancel_order", args: { order_id: "A-10458" } }],
    stated: ["order_id"],
    why: "You never defined cancel_order. Code runs only the tools on your list, whatever the model asks for.",
  },
  {
    id: "no-amount",
    user: "Give the customer on order A-10501 a goodwill refund.",
    calls: [{ name: "issue_refund", args: { order_id: "A-10501", reason: "Goodwill" } }],
    stated: ["order_id", "reason"],
    why: "The amount is required, and nothing says what it should be. A goodwill amount can't be looked up, so ask.",
    ask: "How much should the goodwill refund be?",
  },
];

export const verdictFor = (c: CallCase) => triage(TOOLS, c.calls, c.stated);

/** The model's reply in a neutral, provider-independent shape. */
export const replyJson = (c: CallCase) =>
  `{\n  "stop": "tool_call",\n  "calls": [\n${c.calls
    .map((call, i) => `    { "id": "call_${i + 1}", "name": "${call.name}",\n      "arguments": ${JSON.stringify(call.args)} }`)
    .join(",\n")}\n  ]\n}`;

/** The tool results or error messages that would go back to the model. */
export function sentBack(c: CallCase): { callId: string; ok: boolean; content: string }[] {
  const verdict = verdictFor(c);
  if (verdict === "ask-user") return [];
  return c.calls.map((call, i) => {
    const id = `call_${i + 1}`;
    const problem = checkCall(TOOLS, call);
    if (problem) return { callId: id, ok: false, content: problem.message };
    const { result } = executeCall(TOOLS, { ...call, id }, WORLD);
    return { callId: id, ok: result.ok, content: result.content };
  });
}

/** `get_order(order_id: string)`: a tool's arguments, with `?` on the optional ones. */
export function signature(name: string): string {
  const { parameters } = toolByName(name)!;
  const fields = Object.entries(parameters.properties ?? {}).map(([field, schema]) => {
    const optional = parameters.required?.includes(field) ? "" : "?";
    const type = schema.enum ? schema.enum.map((v) => JSON.stringify(v)).join(" | ") : String(schema.type);
    return `${field}${optional}: ${type}`;
  });
  return `${name}(${fields.join(", ")})`;
}

export const DEFINED = ["get_order", "check_stock", "issue_refund", "send_email"];

// Round 2: the follow-up request.

export const ORDER_QUESTION: Question = {
  type: "order",
  question: "Your code ran get_order. Put the second request's messages in order.",
  items: [
    "System: you are Acme's ops agent",
    "User: where is order A-10234?",
    "Assistant: a call to get_order",
    "Tool result: delivered on 8 November",
  ],
  why: "The API is stateless, so the request carries everything so far: the call, then its result right after it.",
};

/** 2 points on the first try, 1 on a later one, none if the answer was shown. */
export const orderScore = (wrongTries: number, shown: boolean) => (shown ? 0 : wrongTries === 0 ? 2 : 1);

export const CALL_MESSAGE = `{ "id": "msg_31", "role": "assistant",
  "calls": [{ "id": "call_7Qk2", "name": "get_order",
    "arguments": { "order_id": "A-10234" } }] }`;

export const ID_OPTIONS = [
  { text: "call_7Qk2", why: "The result must name the call it answers, so the model can match them, above all with several calls." },
  { text: "msg_31", why: "That is the ID of the whole message, which can hold several calls." },
  { text: "get_order", why: "The name says which tool, not which call. Two calls to it would be indistinguishable." },
] as const;
