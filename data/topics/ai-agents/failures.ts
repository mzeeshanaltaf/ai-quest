/**
 * The failures of lesson I10: Retry Tuner's cases, the courier's flaky returns service and the refund
 * whose reply gets lost. Simulated. Import it only from lazily loaded code.
 */
import type { Failure, LoadScenario } from "@/lib/agents/retry";
import type { ToolRequest } from "@/lib/agents/types";
import { toolByName } from "./tools";

export interface FailureCase {
  id: string;
  call: ToolRequest;
  /** What came back. */
  error: string;
  failure: Failure;
  why: string;
}

export const FAILURE_CASES: readonly FailureCase[] = [
  {
    id: "lookup-timeout",
    call: { name: "get_order", args: { order_id: "A-10458" } },
    error: "No answer within 10 seconds.",
    failure: "timeout",
    why: "Looking something up changes nothing, and a timeout often passes. Wait, then ask again.",
  },
  {
    id: "rate-limit",
    call: { name: "search_tickets", args: { query: "tent too heavy" } },
    error: "429 Too Many Requests. Retry-After: 20.",
    failure: "429",
    why: "The request was refused before anything happened. Wait the 20 seconds the server asked for.",
  },
  {
    id: "forbidden",
    call: { name: "issue_refund", args: { order_id: "A-10501", amount: 24, reason: "Leaking bottle" } },
    error: "403 Forbidden: this account may not issue refunds.",
    failure: "403",
    why: "Permission won't appear by asking again. Stop and hand it to someone who has it.",
  },
  {
    id: "not-found",
    call: { name: "get_order", args: { order_id: "A-99999" } },
    error: "404 Not Found: no such order.",
    failure: "404",
    why: "The same ID will be missing next time too. Check the ID with the user.",
  },
  {
    id: "refund-timeout",
    call: { name: "issue_refund", args: { order_id: "A-10234", amount: 49, reason: "Bent pole" } },
    error: "No answer within 10 seconds.",
    failure: "timeout",
    why: "The money may have gone out and only the reply got lost. Check, and retry only under the same key.",
  },
  {
    id: "bad-arguments",
    call: { name: "check_stock", args: { warehouse: "nrth" } },
    error: "Invalid arguments: sku is required, warehouse must be north, south or eu-hub.",
    failure: "invalid-arguments",
    why: "The same arguments will fail the same way. Give the model the error so it can write better ones.",
  },
];

/** A call changes something unless its tool only reads. */
export const writes = (call: ToolRequest) => toolByName(call.name)?.risk !== "read";

/** The courier's returns service: each request books a collection and pays the refund for it. */
export const COURIER_LOAD: LoadScenario = {
  seed: "route",
  clients: 50,
  outageSeconds: 2,
  timeoutRate: 0.3,
  lostReplyRate: 0.5,
  capSeconds: 16,
  deadlineSeconds: 60,
  retryLimit: 20,
  successTarget: 0.95,
};

export const SETTING_RANGES = {
  maxAttempts: { min: 2, max: 6 },
  baseSeconds: { min: 0.5, max: 8, step: 0.5 },
};

export const START_SETTINGS = { maxAttempts: 3, baseSeconds: 2, jitter: false, idempotencyKey: false };

/** The partial refund the animation sends through a service that loses its reply. */
export const LOST_REFUND: ToolRequest = { name: "issue_refund", args: { order_id: "A-10234", amount: 49, reason: "Bent pole" } };
