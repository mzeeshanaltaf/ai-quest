/** Release Gate: set the gates for four suites, then decide four candidate releases from their case-level diffs. */
import {
  BASELINE,
  BASELINE_LENGTH,
  CANDIDATE_CASES,
  CASES,
  GATE_ITEMS,
  metricFor,
  RECOMMENDED_GATES,
  RELEASES,
  resultsFor,
  SUITES,
  type GateItem,
  type Release,
} from "@/data/topics/ai-eval-security/releases";
import { averageOnlyShips, CHANGE_LABEL, counts, decide, decidingKey, MODE_NAME, type Decision, type Gate, type GateMode, type ReleaseDecision } from "@/lib/evalsec/regression";

export { MAX_SCORE } from "./max";
export { BASELINE_LENGTH, CHANGE_LABEL, GATE_ITEMS, MODE_NAME, RELEASES, SUITES };
export type { Decision, GateItem, GateMode, Release, ReleaseDecision };

export const ILLUSTRATIVE_LABEL = "Stored outcomes of three runs per case, Illustrative. The diffs, rates, gates and decisions are computed.";

export const MODES: readonly GateMode[] = ["hard", "soft", "report"];

export type Choices = Partial<Record<string, GateMode>>;

/** The gates a learner's choices make: the three suites they set, and the others as recommended. */
export function gatesFrom(choices: Choices): Gate[] {
  const gates: Gate[] = RECOMMENDED_GATES.map((g) => {
    const mode = choices[g.suite];
    return mode ? (mode === "soft" ? { suite: g.suite, mode, maxDrop: 0.1 } : { suite: g.suite, mode }) : g;
  });
  const length = choices.length;
  return length && length !== "report" ? [...gates, { suite: "length", mode: length }] : gates;
}

export const decideRelease = (release: Release, gates: readonly Gate[]): ReleaseDecision => decide(CASES, BASELINE, resultsFor(release), gates, [metricFor(release)]);

/** Round 1: for each candidate, what the learner's gates decide and what the recommended ones decide. */
export function compareGates(choices: Choices) {
  const mine = gatesFrom(choices);
  return RELEASES.map((release) => ({
    release,
    yours: decideRelease(release, mine).decision,
    recommended: decideRelease(release, RECOMMENDED_GATES).decision,
  }));
}

export const roundOneScore = (choices: Choices) => GATE_ITEMS.filter((i) => choices[i.id] === i.answer).length;

export interface CandidateRound {
  release: Release;
  decision: ReleaseDecision;
  counts: ReturnType<typeof counts>;
  deciding: { options: { key: string; label: string }[]; answerKey: string; why: string };
  averageOnly: boolean;
}

export function candidateRounds(): CandidateRound[] {
  return RELEASES.map((release) => {
    const decision = decideRelease(release, RECOMMENDED_GATES);
    const spec = CANDIDATE_CASES.find((c) => c.releaseId === release.id)!;
    return { release, decision, counts: counts(decision.diffs), deciding: { options: spec.options, answerKey: decidingKey(decision), why: spec.why }, averageOnly: averageOnlyShips(decision) };
  });
}

export const DECISION_OPTIONS: readonly { id: Decision; text: string; meaning: string }[] = [
  { id: "ship", text: "Ship", meaning: "No gate fails and no case is flaky." },
  { id: "block", text: "Block", meaning: "A gate fails: a hard gate has a new failure, or a soft gate's category fell past its threshold." },
  { id: "rerun", text: "Rerun the flaky cases", meaning: "No gate fails, but some cases pass only some runs, so the result isn't evidence yet." },
];

export const percent = (x: number) => `${Math.round(x * 100)}%`;
