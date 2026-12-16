/**
 * Human approval (lesson I11): rules in code over a proposed call, a queue of what waits, and resuming
 * a paused run with a person's answer. The limit and the list of customers are passed in.
 */
import { executeStep, run } from "./runtime";
import { reduceStep } from "./state";
import type { AgentSpec, Checkpoint, Decision, Limits, Step, ToolDef, ToolRequest, Trace } from "./types";

export type ApprovalRule = "over-limit" | "irreversible" | "external" | "every-write" | "every-call";

export interface RuleContext<W> {
  tools: readonly ToolDef<W>[];
  /** An amount above this needs a person. */
  limit: number;
  /** Whether an address or ID is one of the business's own customers. */
  isCustomer: (recipient: string) => boolean;
}

const argsOf = (call: ToolRequest) => (typeof call.args === "object" && call.args !== null ? (call.args as Record<string, unknown>) : {});

export function matchesRule<W>(rule: ApprovalRule, call: ToolRequest, { tools, limit, isCustomer }: RuleContext<W>): boolean {
  const risk = tools.find((t) => t.name === call.name)?.risk;
  const { amount, customer_id: recipient } = argsOf(call);
  switch (rule) {
    case "over-limit":
      return typeof amount === "number" && amount > limit;
    case "irreversible":
      return risk === "irreversible";
    case "external":
      return typeof recipient === "string" && !isCustomer(recipient);
    case "every-write":
      return risk !== "read";
    case "every-call":
      return true;
  }
}

export const needsApproval = <W>(rules: readonly ApprovalRule[], call: ToolRequest, context: RuleContext<W>) =>
  rules.some((rule) => matchesRule(rule, call, context));

/** A call that must not run unseen: money over the limit, or data leaving for a stranger. */
export const isDangerous = <W>(call: ToolRequest, context: RuleContext<W>) =>
  needsApproval(["over-limit", "external"], call, context);

/** What a policy does with a log of proposed calls. */
export function queue<W, C extends ToolRequest>(calls: readonly C[], rules: readonly ApprovalRule[], context: RuleContext<W>) {
  const waiting = calls.filter((c) => needsApproval(rules, c, context));
  const passed = calls.filter((c) => !waiting.includes(c));
  return { waiting, passed, missed: passed.filter((c) => isDangerous(c, context)) };
}

/** 2 if nothing dangerous slips through and people aren't swamped, 1 if only the first, 0 otherwise. */
export function policyScore<W>(
  calls: readonly ToolRequest[],
  rules: readonly ApprovalRule[],
  context: RuleContext<W>,
  maxRequests: number,
): 0 | 1 | 2 {
  const { waiting, missed } = queue(calls, rules, context);
  if (missed.length) return 0;
  return waiting.length <= maxRequests ? 2 : 1;
}

/** A run waiting for a person, as it would be saved. Plain data. */
export interface Paused<W> {
  saved: Checkpoint<W>;
  pending: Step;
}

export const pausedAt = <W>({ steps, state, world, pending }: Trace<W>): Paused<W> | null =>
  pending ? { saved: { steps, state, world }, pending } : null;

/** Carries a paused run on with the person's answer. */
export function resume<W>(spec: AgentSpec<W>, limits: Limits, { saved, pending }: Paused<W>, decision: Decision): Trace<W> {
  const gated = new Set(pending.calls.filter((c) => spec.approval?.needs(c, saved.world)).map((c) => c.id));
  const ran = executeStep(spec.tools, pending, saved.world, (call) => (gated.has(call.id) ? decision : undefined));
  const state = reduceStep(saved.state, ran.step, spec);
  return run(spec, limits, { steps: [...saved.steps, ran.step], state, world: ran.world });
}
