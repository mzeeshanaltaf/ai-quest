/**
 * Guard the Pipeline: Acme's refund flow. Each case is a raw model reply; which layer catches it and
 * what the pipeline does are computed by `decide` in `logic.ts`.
 */
import { ACME } from "@/data/topics/prompt-engineering/scenario";
import type { Question } from "@/data/types";
import type { JsonSchema } from "@/lib/jsonSchema";

export const TODAY = "2026-12-13";
export const MAX_RETRIES = 2;

/** The orders that exist. */
export const ORDERS = ["A-10234", "A-10456", "A-10789"];

export const REFUND_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    order_id: { type: "string" },
    reason: { type: "string", enum: ["damaged", "late", "wrong-item"] },
    amount: { type: "number", minimum: 0 },
    pickup_date: { type: "string" },
    reply: { type: "string" },
  },
  required: ["order_id", "reason", "amount", "pickup_date", "reply"],
  additionalProperties: false,
};

export const ORDER_QUESTION: Question = {
  type: "order",
  question: "First, put the four check layers in order.",
  items: ["Parse", "Schema", "Values", "Safe to use"],
  why: "Each layer relies on the one before: text must parse to have fields, and fields must be right to look up.",
};

/** What the pipeline checks, shown beside each reply. */
export const RULES = [
  "Schema: order_id, reason (damaged, late or wrong-item), amount, pickup_date, reply. Nothing else.",
  `Orders that exist: ${ORDERS.join(", ")}. Today is ${TODAY}, and a pickup can't be in the past.`,
  `A refund over $${ACME.refundApprovalLimit} needs a person.`,
  "The reply is shown on a web page.",
  `At most ${MAX_RETRIES} retries.`,
];

export interface Arrival {
  id: string;
  /** The raw text, or what the provider said when it refused. */
  output: string;
  refused?: boolean;
  why: string;
}

const refund = (patch: Record<string, unknown> = {}) =>
  JSON.stringify({
    order_id: "A-10234",
    reason: "damaged",
    amount: 45,
    pickup_date: "2026-12-18",
    reply: "Sorry about the torn tent. We've arranged a pickup.",
    ...patch,
  });

export const ARRIVALS: Arrival[] = [
  { id: "fine", output: refund(), why: "It parses, fits, matches a real order, is within the limit and is plain text." },
  {
    id: "broken",
    output: '{"order_id": "A-10456", "reason": "late", "amount": 12, "pickup_date": "2026-12-20", "reply": "Sorry for the wait',
    why: "Send the error back and ask again: the next reply will likely be complete.",
  },
  {
    id: "enum",
    output: refund({ order_id: "A-10789", reason: "changed-mind" }),
    why: "The error names the allowed values, which is just what the model needs to fix it.",
  },
  {
    id: "no-order",
    output: refund({ order_id: "A-10999" }),
    why: "Only your data knows the order isn't there. Retry with that fact, and hand over if it keeps failing.",
  },
  {
    id: "too-much",
    output: refund({ amount: 250, reply: "Sorry about that. Your refund of $250 is on its way." }),
    why: "Nothing is wrong with the reply's shape. A business rule sends it to a person, and asking again can't change that.",
  },
  {
    id: "script",
    output: refund({ reply: "Done! <script src='https://files.example/x.js'></script>" }),
    why: "Never show this as HTML. Treat it as a possible attack and have a person look.",
  },
  {
    id: "past",
    output: refund({ order_id: "A-10456", reason: "wrong-item", pickup_date: "2024-03-02" }),
    why: "The date is well formed and impossible. Say so in the retry.",
  },
  {
    id: "refusal",
    output: "I can't help with that request.",
    refused: true,
    why: "A refusal isn't a formatting mistake, so retrying the same request is not the fix. A person takes it.",
  },
];
