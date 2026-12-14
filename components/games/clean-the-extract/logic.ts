/** Choose the cleaning tools for four messy extractions. The output and the checks come from `lib/rag/clean.ts`. */
import { ROUNDS, type Round } from "@/data/topics/rag/extractions";
import { clean, idleSteps, passes, type CleanStep } from "@/lib/rag/clean";

export { ROUNDS };
export { MAX_SCORE } from "./max";

/** After this many failed runs, the learner may move on. */
export const RUNS_BEFORE_MOVING_ON = 3;

export const IDLE_CHECK = "Every tool you ran changed something";

export function evaluate(round: Round, steps: ReadonlySet<CleanStep>) {
  const lines = clean(round.extraction, steps);
  const results = [
    ...round.checks.map((check) => ({ label: check.label, ok: passes(check, lines) })),
    { label: IDLE_CHECK, ok: steps.size > 0 && idleSteps(round.extraction, steps).length === 0 },
  ];
  return { lines, results, passed: results.every((r) => r.ok) };
}

/** 2 for passing on the first run, 1 on a later one, none for moving on. */
export const roundScore = (run: number, passed: boolean) => (!passed ? 0 : run === 1 ? 2 : 1);
