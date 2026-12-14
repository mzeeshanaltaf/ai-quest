/** Choose how many chunks to send, then one score threshold that serves several questions. */
import { HELP_INDEX, STAFF_INDEX } from "@/data/topics/rag/indexes";
import { questionById, type BankQuestion } from "@/data/topics/rag/questions";
import { covers, isRelevant, search, type Hit } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";
import type { Chunk } from "@/lib/rag/types";

export { MAX_SCORE } from "./max";

export const K = { min: 1, max: 8, start: 5 };

export const THRESHOLD = { min: 0, max: 1, step: 0.01, start: 0.3 };

/** A score as the learner reads it: two decimals. The threshold compares against this. */
export const shown = (score: number) => Math.round(score * 100) / 100;

export interface Ranked {
  question: BankQuestion;
  searched: string;
  hits: Hit<Chunk>[];
}

const rank = (id: string, staff = false): Ranked => {
  const question = questionById(id);
  return {
    question,
    searched: staff ? "the staff documents" : "the public help pages",
    hits: search(embed(question.concepts), staff ? STAFF_INDEX : HELP_INDEX),
  };
};

export const K_ROUND: readonly Ranked[] = [rank("gift-card"), rank("dinner-claim", true), rank("tracking"), rank("split-pole")];

export const THRESHOLD_ROUND: readonly Ranked[] = [
  rank("return-window"),
  rank("return-and-refund"),
  rank("uk-time"),
  rank("waterproof"),
  rank("kayaks"),
];

export function kResult({ question, hits }: Ranked, k: number) {
  const sent = hits.slice(0, k).map((h) => h.item);
  const complete = covers(sent, question.evidence);
  const noise = sent.filter((c) => !isRelevant(c, question.evidence)).length;
  return { complete, noise, points: !complete ? 0 : noise <= 1 ? 2 : 1 };
}

export const passing = (hits: readonly Hit<Chunk>[], threshold: number) => hits.filter((h) => shown(h.score) >= threshold);

/** Whether this threshold does the right thing for one question. */
export function holds({ question, hits }: Ranked, threshold: number) {
  const sent = passing(hits, threshold).map((h) => h.item);
  return question.evidence.length === 0 ? sent.length === 0 : covers(sent, question.evidence);
}

export function thresholdResult(threshold: number) {
  const nothingForOutOfScope = THRESHOLD_ROUND.filter((r) => r.question.evidence.length === 0).every((r) => holds(r, threshold));
  const evidenceKept = THRESHOLD_ROUND.filter((r) => r.question.evidence.length > 0).every((r) => holds(r, threshold));
  return { nothingForOutOfScope, evidenceKept, points: Number(nothingForOutOfScope) + Number(evidenceKept) };
}
