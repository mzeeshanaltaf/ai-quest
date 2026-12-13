import { SCENARIOS, type Choice, type Scenario } from "./config";

export const MAX_SCORE = SCENARIOS.length;

/** 1 for the best answer, ½ for a defensible alternative. */
export function choiceScore(scenario: Scenario, choice: Choice): number {
  if (choice === scenario.best) return 1;
  return choice === scenario.also ? 0.5 : 0;
}

/** A meter level (1–5) in words, so the bars don't rely on length alone. */
export const meterWord = (level: number) => (level <= 2 ? "Low" : level === 3 ? "Medium" : "High");
