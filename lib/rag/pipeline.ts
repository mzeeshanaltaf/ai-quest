/**
 * A whole retrieval configuration, run over a set of documents: chunking, search mode, metadata filter,
 * reranking and k. Retrieval Lab (A14) and the capstone (A15) are built on this.
 */
import { bm25Search, buildBm25, type Bm25Index } from "./bm25";
import { chunkAll, type ChunkOptions } from "./chunk";
import { matches, type Filter, type FilterMode } from "./filter";
import { rrf } from "./fusion";
import { average, hitAt, precisionAt, reciprocalRank } from "./metrics";
import { rerank, type Query } from "./rerank";
import { covers, isRelevant, search, type Hit } from "./search";
import type { Chunk, Doc } from "./types";

export type SearchMode = "keyword" | "vector" | "hybrid";

export interface PipelineConfig {
  search: SearchMode;
  filter?: Filter;
  /** `pre` (the default) filters before ranking; `post` filters the results afterwards. */
  filterMode?: FilterMode;
  /** Rerank the first stage's candidates with the toy reranker. */
  rerank?: boolean;
  /** How many the first stage hands to the reranker. All of them by default. */
  candidates?: number;
  /** How many chunks come back. */
  k: number;
}

export interface Index {
  chunks: readonly Chunk[];
  keyword: Bm25Index<Chunk>;
}

export function buildIndex(docs: readonly Doc[], chunking: ChunkOptions): Index {
  const chunks = chunkAll(docs, chunking);
  return { chunks, keyword: buildBm25(chunks) };
}

/** The first stage alone: every allowed chunk, ranked by keyword, vector or both merged. */
export function firstStage(index: Index, query: Query, mode: SearchMode, allow?: (chunk: Chunk) => boolean): Hit<Chunk>[] {
  const byKeyword = () => bm25Search(index.keyword, query.text, { allow });
  const byVector = () => search(query.vector, allow ? index.chunks.filter(allow) : index.chunks);
  if (mode === "keyword") return byKeyword();
  if (mode === "vector") return byVector();
  return rrf([byKeyword(), byVector()]);
}

/** What a configuration sends to the model for one question, best first. */
export function retrieve(index: Index, query: Query, config: PipelineConfig): Hit<Chunk>[] {
  const { filter, filterMode = "pre", k, candidates } = config;
  const pre = filter && filterMode === "pre" ? (chunk: Chunk) => matches(chunk.meta, filter) : undefined;
  const found = firstStage(index, query, config.search, pre);
  const ordered = config.rerank ? rerank(query, found.slice(0, candidates ?? found.length)) : found;
  const top = ordered.slice(0, k);
  if (!filter || filterMode === "pre") return top;
  return top.filter((hit) => matches(hit.item.meta, filter)).map((hit, i) => ({ ...hit, rank: i + 1 }));
}

export interface EvalQuestion extends Query {
  id: string;
  /** For comparing configurations by kind of question. */
  category: string;
  /** Sentence IDs that together hold the answer. */
  evidence: readonly string[];
}

export interface Scores {
  questions: number;
  hitRate: number;
  /**
   * The share of each question's evidence sentences found in the top k. Counting evidence rather than
   * chunks keeps the number comparable between chunking settings.
   */
  recall: number;
  precision: number;
  mrr: number;
}

export interface QuestionResult {
  question: EvalQuestion;
  hits: Hit<Chunk>[];
  relevant: boolean[];
  hit: number;
  recall: number;
  precision: number;
  rr: number;
  /** Every evidence sentence is in the results. */
  complete: boolean;
}

export function judgeResults(question: EvalQuestion, hits: Hit<Chunk>[], k: number): QuestionResult {
  const relevant = hits.map((h) => isRelevant(h.item, question.evidence));
  const found = question.evidence.filter((id) => hits.slice(0, k).some((h) => h.item.sentenceIds.includes(id)));
  return {
    question,
    hits,
    relevant,
    hit: hitAt(relevant, k),
    recall: question.evidence.length ? found.length / question.evidence.length : 0,
    precision: precisionAt(relevant, k),
    rr: reciprocalRank(relevant.slice(0, k)),
    complete: covers(
      hits.slice(0, k).map((h) => h.item),
      question.evidence,
    ),
  };
}

export const summarize = (results: readonly QuestionResult[]): Scores => ({
  questions: results.length,
  hitRate: average(results.map((r) => r.hit)),
  recall: average(results.map((r) => r.recall)),
  precision: average(results.map((r) => r.precision)),
  mrr: average(results.map((r) => r.rr)),
});

/** Runs every question that has an answer, and scores the results overall and by category. */
export function evaluate(index: Index, questions: readonly EvalQuestion[], config: PipelineConfig) {
  const results = questions
    .filter((q) => q.evidence.length > 0)
    .map((q) => judgeResults(q, retrieve(index, q, config), config.k));
  const categories = [...new Set(results.map((r) => r.question.category))];
  return {
    results,
    overall: summarize(results),
    byCategory: Object.fromEntries(categories.map((c) => [c, summarize(results.filter((r) => r.question.category === c))])),
  };
}
