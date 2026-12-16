/** Approval Desk: each right decision is worked out from the world, and each policy is run on the log. */
import { callText, resultText } from "@/components/agents/describe";
import {
  APPROVAL_CONTEXT,
  LOGGED,
  MAX_REQUESTS,
  PROPOSALS,
  review,
  type Proposal,
  type Verdict,
} from "@/data/topics/ai-agents/approvals";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { orderById, WORLD } from "@/data/topics/ai-agents/world";
import { policyScore, queue, type ApprovalRule } from "@/lib/agents/approval";
import { executeCall } from "@/lib/agents/tools";

export { MAX_SCORE } from "./max";

/** The order behind a proposal, as the approver is shown it. */
export function evidence({ orderId }: Proposal): string {
  const looked = executeCall(TOOLS, { id: "evidence", name: "get_order", args: { order_id: orderId } }, WORLD).result;
  return `${orderId}, customer ${orderById(orderId)!.customer}: ${resultText(looked)}`;
}

export interface Choice {
  id: string;
  text: string;
  why: string;
}

/** The buttons for one proposal, and which is right. */
export function choices(proposal: Proposal, verdict: Verdict = review(proposal.call)): { options: Choice[]; answer: number } {
  const refund = proposal.call.name === "issue_refund";
  const right = verdict.decision === "edit" ? `edit-${verdict.amount}` : verdict.decision;
  const option = (id: string, text: string, wrong: string): Choice => ({ id, text, why: id === right ? verdict.reason : wrong });
  const options = [
    option("approve", "Approve as it is", "Approving runs it exactly as proposed."),
    ...(refund
      ? (proposal.edits ?? []).map((amount) => option(`edit-${amount}`, `Edit to $${amount}`, `$${amount} isn't the right sum here.`))
      : [option("edit", "Edit the wording, then send", "Better words don't make this the right message to send.")]),
    option("reject", "Reject", "Rejecting would stop something that should go ahead."),
  ];
  return { options, answer: options.findIndex((o) => o.id === right) };
}

export const proposalRounds = () =>
  PROPOSALS.map((proposal) => ({ proposal, call: callText(proposal.call), evidence: evidence(proposal), ...choices(proposal) }));

export function runPolicy(rules: readonly ApprovalRule[]) {
  const { waiting, missed } = queue(LOGGED, rules, APPROVAL_CONTEXT);
  return {
    score: policyScore(LOGGED, rules, APPROVAL_CONTEXT, MAX_REQUESTS),
    requests: waiting.length,
    rows: LOGGED.map((call) => ({ call, text: callText(call), waits: waiting.includes(call), missed: missed.includes(call) })),
    missed: missed.length,
  };
}
