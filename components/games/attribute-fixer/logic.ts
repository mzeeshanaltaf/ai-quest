/**
 * Attribute Fixer: pick the conventional name for eight attributes, then find the four problems the
 * conventions' validator finds in three spans.
 */
import { BROKEN_SPANS, NAME_ROUNDS, type BrokenSpan } from "@/data/topics/ai-observability/conventions";
import { isConventional, isOwnNamespace, PROBLEM_LABEL, validateSpan, type ProblemKind } from "@/lib/obs/semconv";

export { MAX_SCORE } from "./max";
export { BROKEN_SPANS, NAME_ROUNDS };

/** A name a service should use: a conventional one, or one in the app's own namespace. */
export const isAcceptable = (name: string) => isConventional(name) || isOwnNamespace(name);

export interface Row {
  id: string;
  spanId: string;
  text: string;
  /** What the validator found here, or `null` when the row is fine. */
  problem: ProblemKind | null;
  /** The attribute it is about; for a missing one, the name that should be there. */
  key: string | null;
}

export const WHY: Record<ProblemKind, (key: string) => string> = {
  missing: (key) => `${key} is required on this kind of span, and it isn't there.`,
  "wrong-type": (key) => `${key} is a number, stored here as text, so no dashboard can add it up.`,
  "content-not-opted-in": (key) => `${key} is opt-in. This service hasn't turned capture on, and it holds what a customer wrote.`,
  "invented-name": (key) => `${key} is a made-up name under gen_ai. Use your own namespace, such as acme.`,
};

export { PROBLEM_LABEL };

/** The rows of one span: one per attribute, and one that says something required is missing. */
export function rowsFor(span: BrokenSpan): Row[] {
  const problems = validateSpan(span, { contentOptIn: false });
  const missing = problems.find((p) => p.kind === "missing");
  return [
    ...Object.entries(span.attributes).map(([key, value]) => ({
      id: `${span.id}:${key}`,
      spanId: span.id,
      key,
      text: `${key} = ${typeof value === "string" ? `"${value}"` : String(value)}`,
      problem: problems.find((p) => p.key === key && p.kind !== "missing")?.kind ?? null,
    })),
    { id: `${span.id}:missing`, spanId: span.id, key: missing?.key ?? null, text: "A required attribute is missing from this span", problem: missing ? "missing" : null },
  ];
}

export const ROWS: readonly Row[] = BROKEN_SPANS.flatMap(rowsFor);
export const PROBLEM_COUNT = ROWS.filter((r) => r.problem).length;

export const scoreProblems = (picked: ReadonlySet<string>) => ROWS.filter((r) => r.problem && picked.has(r.id)).length;
