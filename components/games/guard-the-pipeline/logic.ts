import { ACME } from "@/data/topics/prompt-engineering/scenario";
import { validate } from "@/lib/jsonSchema";
import { scanJson } from "@/lib/jsonScan";
import { ARRIVALS, MAX_RETRIES, ORDERS, REFUND_SCHEMA, TODAY, type Arrival } from "./config";

/** 2 points for the order of the layers, 1 for each reply handled and placed right. */
const ORDER_POINTS = 2;
export const MAX_SCORE = ORDER_POINTS + ARRIVALS.length;

export type Action = "accept" | "retry" | "human";
export type Layer = "parse" | "schema" | "values" | "safe";

export const ACTION_LABELS: Record<Action, string> = {
  accept: "Accept",
  retry: "Retry with the error",
  human: "Send to a human",
};

export const LAYER_LABELS: Record<Layer, string> = {
  parse: "Parse",
  schema: "Schema",
  values: "Values",
  safe: "Safe to use",
};

export interface Decision {
  action: Action;
  /** The layer that caught it, or `null` when nothing did. */
  layer: Layer | null;
  detail: string;
}

/** What the pipeline does with one reply. `attempt` is 1 for the first try. */
export function decide({ output, refused }: Pick<Arrival, "output" | "refused">, attempt = 1): Decision {
  const retry = (layer: Layer, detail: string): Decision => ({ action: attempt > MAX_RETRIES ? "human" : "retry", layer, detail });
  const human = (layer: Layer, detail: string): Decision => ({ action: "human", layer, detail });

  if (refused) return human("parse", "The provider marked this as a refusal, so there is no JSON to parse.");

  const { error } = scanJson(output);
  if (error) return retry("parse", `${error.message} at line ${error.line} column ${error.column}`);
  const value = JSON.parse(output);

  const { valid, errors } = validate(REFUND_SCHEMA, value);
  if (!valid) return retry("schema", `${errors[0].path}: ${errors[0].message}`);
  const reply = value as { order_id: string; amount: number; pickup_date: string; reply: string };

  if (!ORDERS.includes(reply.order_id)) return retry("values", `Order ${reply.order_id} doesn't exist.`);
  if (reply.pickup_date < TODAY) return retry("values", `${reply.pickup_date} is in the past.`);
  if (reply.amount > ACME.refundApprovalLimit) {
    return human("values", `$${reply.amount} is over the $${ACME.refundApprovalLimit} limit.`);
  }
  if (/<[a-z!/]/i.test(reply.reply)) return human("safe", "The reply contains HTML that would run in the page.");

  return { action: "accept", layer: null, detail: "Every check passed." };
}

export const orderScore = (wrongTries: number, shown: boolean) => (shown ? 0 : wrongTries ? 1 : ORDER_POINTS);
