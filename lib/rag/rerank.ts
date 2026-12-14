/**
 * The toy reranker (lesson A12). A real reranker (a cross-encoder) reads the question and a chunk
 * together. This one stands in for it: the best-matching sentence's similarity, plus a little for each
 * of the question's words that the chunk holds exactly, and much more for a code such as `TR-2P`,
 * which the embedding can't see at all. It only reorders what it is given.
 */
import { terms } from "./bm25";
import type { Hit } from "./search";
import { embed } from "./toyEmbed";
import type { Chunk } from "./types";
import { cosine, type Vector } from "./vectors";

export const TERM_BONUS = 0.05;
/** For a term with a digit in it: an exact code or number. */
export const CODE_BONUS = 0.3;

/** Show this next to every score the toy reranker produces. */
export const TOY_RERANKER_LABEL =
  "Illustrative: a toy reranker (the best sentence's similarity, plus a little for exact words and more for exact codes). Real rerankers are trained models.";

export interface Query {
  text: string;
  vector: Vector;
}

export interface Reranked extends Hit<Chunk> {
  /** Where the first stage had it. */
  before: number;
  /** The sentence that matched best. */
  best: { sentenceId: string; score: number };
  /** The question's words found in the chunk. */
  matched: string[];
}

export function rerankScore(query: Query, chunk: Chunk) {
  // A sentence cut in half can't be the best one, unless the chunk holds nothing whole.
  const whole = chunk.parts.filter((p) => p.whole);
  const best = (whole.length ? whole : chunk.parts)
    .map((p) => ({ sentenceId: p.sentenceId, score: cosine(query.vector, embed(p.concepts)) }))
    .reduce((a, b) => (b.score > a.score ? b : a));
  const inChunk = new Set(terms(chunk.text));
  const matched = [...new Set(terms(query.text))].filter((term) => inChunk.has(term));
  const bonus = matched.reduce((sum, term) => sum + (/\d/.test(term) ? CODE_BONUS : TERM_BONUS), 0);
  return { score: best.score + bonus, best, matched };
}

/** Best first. `k` keeps only the top few, and `threshold` drops weak ones. */
export function rerank(
  query: Query,
  hits: readonly Hit<Chunk>[],
  { k = hits.length, threshold }: { k?: number; threshold?: number } = {},
): Reranked[] {
  return hits
    .map((hit) => ({ item: hit.item, before: hit.rank, ...rerankScore(query, hit.item) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .filter((hit) => threshold === undefined || hit.score >= threshold)
    .map((hit, i) => ({ ...hit, rank: i + 1 }));
}
