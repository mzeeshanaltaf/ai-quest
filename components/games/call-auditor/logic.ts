/** Call Auditor: audit six calls against what was expected, then choose how each kind of argument is compared. */
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { AUDIT_CASES, RULE_CASES, RULE_OPTIONS, type AuditCase, type RuleCase } from "@/data/topics/ai-eval-security/agentRuns";
import { auditStep, matchValue, RULE_LABEL, VERDICT_LABEL, type CallVerdict, type RuleKind, type StepAudit } from "@/lib/evalsec/agentEval";

export { MAX_SCORE } from "./max";
export { RULE_CASES, RULE_LABEL, RULE_OPTIONS, VERDICT_LABEL };
export type { AuditCase, RuleCase };

export const VERDICTS: readonly CallVerdict[] = ["correct", "wrong-tool", "invalid-arguments", "wrong-value", "unnecessary"];

export const VERDICT_MEANING: Record<CallVerdict, string> = {
  correct: "The right tool, valid arguments, and the right values.",
  "wrong-tool": "The call names a different tool from the one the step needed.",
  "invalid-arguments": "The arguments break the tool's schema: a wrong type, a missing field or a value outside the allowed set.",
  "wrong-value": "The arguments are valid, and a value isn't the one that was expected.",
  unnecessary: "The call repeats one already made, or nothing more was expected, so it moves nothing forward.",
};

export interface AuditRound {
  c: AuditCase;
  audit: StepAudit;
}

export const auditRounds = (): AuditRound[] =>
  AUDIT_CASES.map((c) => ({ c, audit: auditStep(TOOLS, c.expected, c.actual, { anyOrder: c.anyOrder, history: c.history, judged: c.judged }) }));

export const show = (call: { name: string; args: unknown }) => `${call.name}(${JSON.stringify(call.args)})`;

export interface Mistake {
  kind: "wrongly-fails" | "wrongly-passes";
  note: string;
}

/** Where a rule goes wrong on a case's labelled samples. */
export function ruleMistakes(c: RuleCase, kind: RuleKind): Mistake[] {
  return c.samples.flatMap((s) => {
    const accepted = matchValue(c.expected, s.value, { kind, within: 1 }, s.judge);
    if (accepted === s.ok) return [];
    return [{ kind: accepted ? ("wrongly-passes" as const) : ("wrongly-fails" as const), note: s.note }];
  });
}

export function mistakeText(mistakes: readonly Mistake[]): string {
  if (!mistakes.length) return "It makes no mistake on these samples.";
  const part = (kind: Mistake["kind"], verb: string) => {
    const mine = mistakes.filter((m) => m.kind === kind);
    return mine.length ? `${verb} ${mine.map((m) => m.note).join("; ")}.` : "";
  };
  return [part("wrongly-fails", "It wrongly fails:"), part("wrongly-passes", "It wrongly passes:")].filter(Boolean).join(" ");
}
