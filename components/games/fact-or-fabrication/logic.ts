import { ANSWERS, type Answer } from "./config";

export const MAX_SCORE = ANSWERS.reduce((sum, a) => sum + a.claims.filter((c) => c.fabricated).length, 0);

/** What one answer's flags are worth: +1 per fabrication found, −½ per true claim flagged. */
export function answerPoints(answer: Answer, flagged: ReadonlySet<number>): number {
  return answer.claims.reduce((sum, claim, i) => {
    if (!flagged.has(i)) return sum;
    return sum + (claim.fabricated ? 1 : -0.5);
  }, 0);
}

/** The game's score: the sum over the answers, never below zero. */
export const totalScore = (points: readonly number[]) => Math.max(0, points.reduce((a, b) => a + b, 0));
