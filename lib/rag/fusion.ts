/**
 * Merging two ranked lists (lesson A11). Reciprocal Rank Fusion uses only the ranks, so it never has to
 * compare a BM25 score with a cosine score. Weighted fusion normalises the scores first, then mixes
 * them, and its weight has to be tuned.
 */
import type { Hit } from "./search";

/** The usual RRF constant. Some tools use another (see `FACTS.vectorStores`). */
export const RRF_CONSTANT = 60;

export interface Fused<T> extends Hit<T> {
  /** The item's rank in each input list, in order; `undefined` where it wasn't listed. */
  ranks: (number | undefined)[];
}

/** One entry per item, in the order the items first appear. */
function union<T extends { id: string }>(lists: readonly (readonly Hit<T>[])[]) {
  const all = new Map<string, { item: T; hits: (Hit<T> | undefined)[] }>();
  lists.forEach((list, i) => {
    for (const hit of list) {
      const entry = all.get(hit.item.id) ?? { item: hit.item, hits: lists.map(() => undefined) };
      entry.hits[i] = hit;
      all.set(hit.item.id, entry);
    }
  });
  return [...all.values()];
}

/** Highest score first; equal scores keep the order they arrived in. */
const ranked = <T>(entries: Omit<Fused<T>, "rank">[], k = entries.length): Fused<T>[] =>
  [...entries]
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((entry, i) => ({ ...entry, rank: i + 1 }));

/** What one list adds to an item at this rank. */
export const reciprocal = (rank: number, constant = RRF_CONSTANT) => 1 / (constant + rank);

export function rrf<T extends { id: string }>(
  lists: readonly (readonly Hit<T>[])[],
  { constant = RRF_CONSTANT, k }: { constant?: number; k?: number } = {},
): Fused<T>[] {
  return ranked(
    union(lists).map(({ item, hits }) => ({
      item,
      score: hits.reduce((sum, hit) => sum + (hit ? reciprocal(hit.rank, constant) : 0), 0),
      ranks: hits.map((hit) => hit?.rank),
    })),
    k,
  );
}

/**
 * Each list's scores scaled to 0–1. An item missing from a list scores 0 there, so a list that leaves
 * items out (keyword search) keeps 0 as its floor.
 */
function normalised<T>(list: readonly Hit<T>[], size: number) {
  const scores = list.map((h) => h.score);
  const top = Math.max(0, ...scores);
  const floor = list.length < size ? 0 : Math.min(...scores);
  return (hit: Hit<T> | undefined) => (!hit ? 0 : top === floor ? 1 : (hit.score - floor) / (top - floor));
}

/** `weight` is the vector side's share: 0 is keyword search only, 1 is vector search only. */
export function weighted<T extends { id: string }>(
  keyword: readonly Hit<T>[],
  vector: readonly Hit<T>[],
  weight: number,
  { k }: { k?: number } = {},
): Fused<T>[] {
  const entries = union([keyword, vector]);
  const scales = [keyword, vector].map((list) => normalised(list, entries.length));
  const shares = [1 - weight, weight];
  return ranked(
    entries.map(({ item, hits }) => ({
      item,
      score: hits.reduce((sum, hit, i) => sum + shares[i] * scales[i](hit), 0),
      ranks: hits.map((hit) => hit?.rank),
    })),
    k,
  );
}
