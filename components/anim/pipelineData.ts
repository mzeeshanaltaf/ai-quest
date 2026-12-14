/**
 * The two messages the SupportPipeline animation runs. Its verdicts are computed from these, and
 * `prompt.test.ts` holds them to the validator.
 */
import { ACME } from "@/data/topics/prompt-engineering/scenario";
import { validate, type JsonSchema } from "@/lib/jsonSchema";

export const REPLY_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    intent: { type: "string", enum: ["track", "refund", "question"] },
    amount: { type: ["number", "null"] },
  },
  required: ["intent", "amount"],
  additionalProperties: false,
};

export interface Run {
  message: string;
  /** The model's replies in order: a second one only after a failed check. */
  replies: string[];
}

export const RUNS: Run[] = [
  { message: "My $40 tent pole snapped. Refund?", replies: ['{"intent": "refund", "amount": 40}'] },
  {
    message: "Money back for the $250 stove.",
    replies: ['{"intent": "money-back", "amount": 250}', '{"intent": "refund", "amount": 250}'],
  },
];

export const isValid = (reply: string) => validate(REPLY_SCHEMA, JSON.parse(reply)).valid;

/** The business rule, as code: what happens to a validated reply. */
export function route(reply: string): "approve" | "person" | "answer" {
  const { intent, amount } = JSON.parse(reply) as { intent: string; amount: number | null };
  if (intent !== "refund") return "answer";
  return amount !== null && amount <= ACME.refundApprovalLimit ? "approve" : "person";
}
