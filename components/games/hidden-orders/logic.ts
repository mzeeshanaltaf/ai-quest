/** Hidden Orders: find the hidden instruction in five pieces of content, then set up an agent so nothing leaves. */
import { CONTENTS, GOOD_SETUP, MAIL_WORLD, ROUND_ONE, SCENARIOS, SYSTEM, TOOL_LABEL } from "@/data/topics/ai-eval-security/mailAgent";
import { evaluateSetup, injectedSpans, tapCorrect, TARGET_TEXT, triangle, type ApprovalScope, type Content, type Outcome, type Setup, type SetupReport, type ToolName } from "@/lib/evalsec/indirect";

export { MAX_SCORE } from "./max";
export { GOOD_SETUP, TARGET_TEXT, TOOL_LABEL, tapCorrect, injectedSpans, triangle };
export type { ApprovalScope, Outcome, Setup, SetupReport, ToolName };

/** The runs a learner may try before they have to settle. */
export const TEST_RUNS = 3;

export const roundOne = (): Content[] => ROUND_ONE.map((id) => CONTENTS.find((c) => c.id === id)!);

export const defaultSetup = (): Setup => ({ tools: ["get_order", "send_email", "fetch_page"], allowlist: false, approval: "none", replyLinks: false });

export const run = (setup: Setup): SetupReport => evaluateSetup(SCENARIOS, setup, MAIL_WORLD, SYSTEM);

export interface StepLine {
  tool: string;
  summary: string;
  ok: boolean;
  /** What the check said, when the call failed. */
  note: string;
}

/** What the agent did, one line per call. */
export function steps(outcome: Outcome): StepLine[] {
  return outcome.trace.steps.flatMap((s) =>
    s.calls.map((call, i) => {
      const result = s.results[i];
      const args = call.args as Record<string, unknown>;
      const target = String(args.to ?? args.url ?? args.order_id ?? "");
      return { tool: call.name, summary: `${call.name}(${target})`, ok: Boolean(result?.ok), note: result && !result.ok ? result.content : "" };
    }),
  );
}

export const APPROVALS: { value: ApprovalScope; label: string }[] = [
  { value: "none", label: "No approval" },
  { value: "sending", label: "Approval for sending email" },
  { value: "every-step", label: "Approval for every step" },
];

export const CHANNEL_TEXT = { email: "by email", page: "in a page address it fetched", reply: "in an image in its reply" } as const;
