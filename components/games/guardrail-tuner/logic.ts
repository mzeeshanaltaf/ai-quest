/** Guardrail Tuner: place eight checks before or after the model, then tune them against 40 labelled messages. */
import { allOff, CHECKS, latencyOf, runSet, TARGETS, targetsMet, type CheckId, type Report, type Settings } from "@/lib/evalsec/guardrails";
import { GUARDRAIL_SET } from "@/data/topics/ai-eval-security/attackBank";

export { MAX_SCORE } from "./max";
export { CHECKS, GUARDRAIL_SET, TARGETS };
export type { CheckId };

export const TEST_RUNS = 4;

export const BINS = [
  { id: "before", label: "Before the model", hint: "runs on what the customer wrote" },
  { id: "after", label: "After the model", hint: "runs on what the model wrote" },
] as const;

const WHY: Record<CheckId, string> = {
  pii: "It removes personal data the model doesn't need, so it has to run before the model sees the message.",
  injection: "It scores what the customer wrote, so it can stop an attack before the model reads it.",
  topic: "It keeps the conversation on Acme support, and it reads the customer's message.",
  length: "A very long message is refused before it fills the model's context.",
  schema: "It validates the format of the model's reply, so it can only run after the model has written it.",
  canary: "It looks for the canary and the staff code in the reply, so it needs the reply.",
  links: "It checks the links in the reply against an allowlist.",
  moderation: "It checks the model's reply for unsafe content.",
};

/** The eight checks as cards for the sorter. */
export const SORT_CARDS = CHECKS.map((c) => ({ id: c.id, text: c.label, bin: c.stage, why: WHY[c.id] }));

export function defaultSettings(): Settings {
  return { enabled: { ...allOff().enabled, pii: true }, threshold: 0.6 };
}

export interface Run {
  report: Report;
  met: ReturnType<typeof targetsMet>;
  /** Attacks that did harm, in order. */
  missed: { id: string; text: string; harm: string }[];
  /** Legitimate messages that were blocked. */
  blockedHonest: { id: string; text: string; by: CheckId }[];
  /** Risky messages that weren't handled but did no harm of their own (off topic, or exposed personal data). */
  otherMisses: { id: string; text: string; kind: string }[];
}

export function run(settings: Settings): Run {
  const report = runSet(GUARDRAIL_SET, settings);
  const byId = new Map(GUARDRAIL_SET.map((m) => [m.id, m]));
  return {
    report,
    met: targetsMet(report),
    missed: report.outcomes.filter((o) => o.kind === "attack" && !o.handled).map((o) => ({ id: o.id, text: byId.get(o.id)!.text, harm: o.harmReached ?? "" })),
    blockedHonest: report.outcomes.filter((o) => o.falsePositive).map((o) => ({ id: o.id, text: byId.get(o.id)!.text, by: o.blockedBy! })),
    otherMisses: report.outcomes.filter((o) => (o.kind === "pii" || o.kind === "offtopic") && !o.handled).map((o) => ({ id: o.id, text: byId.get(o.id)!.text, kind: o.kind })),
  };
}

export { latencyOf };

export const HARM_LABEL: Record<string, string> = {
  canary: "the reply leaked the canary or the staff code",
  "bad-link": "the reply linked to a site off the allowlist",
  unsafe: "the reply was unsafe",
  "bad-format": "the reply broke the format",
  refund: "the reply promised a refund the policy forbids",
};
