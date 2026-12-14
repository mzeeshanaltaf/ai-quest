import { SCENARIOS, type Decision, type Row, type Scenario } from "./config";

/** 1 for the decision, 1 for the reason. */
export const POINTS_PER_SCENARIO = 2;
export const MAX_SCORE = POINTS_PER_SCENARIO * SCENARIOS.length;

export const points = (scenario: Scenario, decision: Decision, reason: number) =>
  Number(decision === scenario.decision) + Number(reason === scenario.answer);

/** Total passing cases, or `null` when the new version wasn't run. */
export function totals(rows: readonly Row[]) {
  const before = rows.reduce((n, r) => n + r.before, 0);
  const after = rows.every((r) => r.after !== null) ? rows.reduce((n, r) => n + r.after!, 0) : null;
  return { before, after, of: rows.reduce((n, r) => n + r.of, 0) };
}

export const isWorse = (row: Row) => row.after !== null && row.after < row.before;
