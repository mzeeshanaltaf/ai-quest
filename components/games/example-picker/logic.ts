/** A toy model of how examples steer output. Deterministic, and it follows `TOY_RULES`. */
import { ROUNDS, type Example, type Round, type TestInput } from "./config";

export interface Prediction {
  test: TestInput;
  output: string;
  correct: boolean;
  why: string;
}

/** The kind that more than half of the examples share, if any. */
export function majorityKind(chosen: readonly Example[]): string | null {
  for (const { label } of chosen) {
    if (chosen.filter((e) => e.label === label).length * 2 > chosen.length) return label;
  }
  return null;
}

function predictOne(round: Round, chosen: readonly Example[], test: TestInput): Prediction {
  const majority = majorityKind(chosen);
  const kind = chosen.some((e) => e.label === test.label);
  const trick = !test.edge || chosen.some((e) => e.edge === test.edge);

  let output = test.expected;
  let why = "An example showed it what to do.";
  if (test.ambiguous && majority && majority !== test.label) {
    output = majority === "none" ? "none" : (test.pulled ?? majority);
    why = `Most of your examples are “${round.kinds[majority]}”, so this borderline message was pulled that way.`;
  } else if (!kind) {
    output = test.guess;
    why = `No example of “${round.kinds[test.label]}”, so it guessed.`;
  } else if (!trick) {
    output = test.guess;
    why = `No example of the trick here (${round.edges[test.edge!]}), so it guessed.`;
  }

  if (chosen.some((e) => e.odd && e.label === test.label)) {
    return {
      test,
      output: round.oddStyle(output),
      correct: false,
      why: "It copied the odd example's style, so your code can't read it.",
    };
  }
  return { test, output, correct: output === test.expected, why };
}

export const predict = (round: Round, chosen: readonly Example[]): Prediction[] =>
  round.tests.map((test) => predictOne(round, chosen, test));

/** Out of 8 tests: 7 or more earns 3 points, 5 or more earns 2, 3 or more earns 1. */
export const roundScore = (correct: number) => (correct >= 7 ? 3 : correct >= 5 ? 2 : correct >= 3 ? 1 : 0);

export const MAX_SCORE = ROUNDS.length * 3;
