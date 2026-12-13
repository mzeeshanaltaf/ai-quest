import { ROUNDS, type Candidate } from "./config";

/** 1 for the most likely word, ½ for the second, otherwise 0. */
export function pickScore(candidates: readonly Candidate[], word: string): number {
  const rank = [...candidates].sort((a, b) => b.p - a.p).findIndex((c) => c.word === word);
  return rank === 0 ? 1 : rank === 1 ? 0.5 : 0;
}

/** The sentence round is worth one point: the average of its picks, to the nearest half. */
export function sentenceScore(picks: readonly number[]): number {
  if (!picks.length) return 0;
  const average = picks.reduce((sum, p) => sum + p, 0) / picks.length;
  return Math.round(average * 2) / 2;
}

export const MAX_SCORE = ROUNDS.length + 1;
export const SENTENCE_PICKS = 4;
