import { ROUNDS, type AttentionRound } from "./config";

/** Points for the pipeline round: right first time, or right after another try. */
export const PIPELINE_POINTS = { first: 2, retry: 1, shown: 0 } as const;

export const MAX_SCORE = ROUNDS.length + PIPELINE_POINTS.first;

/** The token that gets the most attention. */
export const answerOf = (round: AttentionRound) => round.weights.indexOf(Math.max(...round.weights));

/** Hidden by the causal mask. */
export const isMasked = (round: AttentionRound, index: number) => !!round.causal && index > round.query;

/** 1 point per sentence answered right, plus the pipeline round. */
export const attentionScore = (picks: readonly number[], pipelinePoints: number) =>
  ROUNDS.filter((round, i) => picks[i] === answerOf(round)).length + pipelinePoints;
