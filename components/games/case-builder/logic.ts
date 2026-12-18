/** Case Builder: pick the grader for six expectations, then fill the gaps in a draft test set. */
import { coverage, gapsFilled, grade, GRADER_LABELS, judgeCandidate, type Candidate, type CandidateVerdict } from "@/lib/evalsec/dataset";
import type { GraderKind } from "@/lib/evalsec/types";
import { CANDIDATES, DRAFT_CASES, EXPECTATIONS, FEW_SHOT_EXAMPLES, GRADER_OPTIONS, REQUIRED_CATEGORIES, type Expectation } from "@/data/topics/ai-eval-security/cases";

export { MAX_SCORE } from "./max";
export { CANDIDATES, DRAFT_CASES, EXPECTATIONS, FEW_SHOT_EXAMPLES, GRADER_LABELS, GRADER_OPTIONS, REQUIRED_CATEGORIES };

export const PICKS = 4;

export interface SampleRow {
  text: string;
  human: boolean;
  grader: boolean;
  /** A wrong answer by the grader, against a person. */
  mistake: "false-pass" | "false-failure" | null;
}

/** Runs the grader a learner picked on the four labelled replies. */
export function runPick(expectation: Expectation, kind: GraderKind): { rows: SampleRow[]; mistakes: number } {
  const rows = expectation.samples.map((s): SampleRow => {
    const { pass } = grade(expectation.graders[kind], { text: s.text, called: s.called }, s.judge);
    return { text: s.text, human: s.human, grader: pass, mistake: pass && !s.human ? "false-pass" : !pass && s.human ? "false-failure" : null };
  });
  return { rows, mistakes: rows.filter((r) => r.mistake).length };
}

export const isRightGrader = (expectation: Expectation, kind: GraderKind) => kind === expectation.right;

export const draftCoverage = () => coverage(DRAFT_CASES, REQUIRED_CATEGORIES);

export interface CandidateResult {
  id: string;
  input: string;
  verdict: CandidateVerdict;
}

/** What each of the four picked cases does to the set, and the gaps filled in all. */
export function addCases(picked: readonly string[]): { results: CandidateResult[]; filled: string[] } {
  const chosen: Candidate[] = CANDIDATES.filter((c) => picked.includes(c.id));
  return {
    results: chosen.map((c) => ({ id: c.id, input: c.input, verdict: judgeCandidate(c, DRAFT_CASES, REQUIRED_CATEGORIES, FEW_SHOT_EXAMPLES) })),
    filled: gapsFilled(chosen, DRAFT_CASES, REQUIRED_CATEGORIES, FEW_SHOT_EXAMPLES),
  };
}

export const verdictText = (v: CandidateVerdict): string => {
  switch (v.kind) {
    case "fills":
      return `Fills a gap: ${v.category}.`;
    case "duplicate":
      return `A near-duplicate of ${v.of}: it repeats a case you already have.`;
    case "leak":
      return "This exact question is already a few-shot example in the prompt, so the model has seen it: the score would no longer be fair.";
    case "adds-little":
      return `Adds little: the set already covers ${v.category}.`;
  }
};
