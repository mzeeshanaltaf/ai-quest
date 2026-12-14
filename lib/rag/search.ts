/** Exact (brute-force) similarity search: score every item, sort, keep the top k. */
import { cosine, type Vector } from "./vectors";
import type { Chunk } from "./types";

export interface Hit<T> {
  item: T;
  score: number;
  /** 1 for the closest. */
  rank: number;
}

export interface SearchOptions {
  /** How many to keep. All of them by default. */
  k?: number;
  /** Drop anything scoring lower. */
  threshold?: number;
}

/** Closest first. Items with equal scores keep their original order. */
export function search<T extends { vector: Vector }>(
  query: Vector,
  items: readonly T[],
  { k = items.length, threshold = -1 }: SearchOptions = {},
): Hit<T>[] {
  return items
    .map((item) => ({ item, score: cosine(query, item.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .filter((hit) => hit.score >= threshold)
    .map((hit, i) => ({ ...hit, rank: i + 1 }));
}

/** True when the chunk holds at least one of the evidence sentences whole. */
export const isRelevant = (chunk: Chunk, evidence: readonly string[]) => evidence.some((id) => chunk.sentenceIds.includes(id));

/** True when every evidence sentence is whole in one of these chunks. */
export const covers = (chunks: readonly Chunk[], evidence: readonly string[]) =>
  evidence.length > 0 && evidence.every((id) => chunks.some((c) => c.sentenceIds.includes(id)));
