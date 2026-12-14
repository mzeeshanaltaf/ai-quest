/**
 * Keyword search ranked with BM25 (lesson A11): a matching word counts, a rarer word counts more, and a
 * long chunk doesn't win just by being long. This is the real formula; only the text is made up.
 */
import type { Hit } from "./search";

/** The usual defaults (Elasticsearch and OpenSearch use these). */
export const K1 = 1.2;
export const B = 0.75;

/** Lucene's classic English stop words: too common to say anything about a text. */
const STOP_WORDS = new Set(
  "a an and are as at be but by for if in into is it no not of on or such that the their then there these they this to was will with".split(
    " ",
  ),
);

/**
 * A text's search terms, lower-cased. A hyphenated word with a digit is a code (`tr-2p`, `e-504`) and
 * stays one term; other hyphenated words split. No stemming: "boot" doesn't match "boots".
 */
export const terms = (text: string): string[] =>
  (text.toLowerCase().match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu) ?? [])
    .flatMap((word) => (/\d/.test(word) ? [word] : word.split("-")))
    .filter((word) => !STOP_WORDS.has(word));

export interface Bm25Index<T> {
  items: readonly T[];
  /** Term counts, one map per item. */
  counts: readonly ReadonlyMap<string, number>[];
  lengths: readonly number[];
  averageLength: number;
  /** In how many items each term appears. */
  frequency: ReadonlyMap<string, number>;
}

export function buildBm25<T extends { text: string }>(items: readonly T[]): Bm25Index<T> {
  const counts = items.map((item) => {
    const map = new Map<string, number>();
    for (const term of terms(item.text)) map.set(term, (map.get(term) ?? 0) + 1);
    return map;
  });
  const lengths = counts.map((map) => [...map.values()].reduce((sum, n) => sum + n, 0));
  const frequency = new Map<string, number>();
  for (const map of counts) for (const term of map.keys()) frequency.set(term, (frequency.get(term) ?? 0) + 1);
  return { items, counts, lengths, averageLength: lengths.reduce((sum, n) => sum + n, 0) / (items.length || 1), frequency };
}

/** How much a term is worth: the fewer items hold it, the more. */
export const idf = (index: Bm25Index<unknown>, term: string) => {
  const n = index.frequency.get(term) ?? 0;
  return Math.log(1 + (index.items.length - n + 0.5) / (n + 0.5));
};

export function bm25Score(index: Bm25Index<unknown>, query: string, i: number): number {
  return [...new Set(terms(query))].reduce((sum, term) => {
    const count = index.counts[i].get(term) ?? 0;
    if (count === 0) return sum;
    const length = 1 - B + B * (index.lengths[i] / index.averageLength);
    return sum + idf(index, term) * ((count * (K1 + 1)) / (count + K1 * length));
  }, 0);
}

/**
 * Best match first. An item that shares no term with the query isn't a result at all. `allow` narrows
 * what may come back; the term statistics still come from the whole index, as in a real engine.
 */
export function bm25Search<T>(
  index: Bm25Index<T>,
  query: string,
  { k = index.items.length, allow }: { k?: number; allow?: (item: T) => boolean } = {},
): Hit<T>[] {
  return index.items
    .map((item, i) => ({ item, score: bm25Score(index, query, i) }))
    .filter((hit) => hit.score > 0 && (!allow || allow(hit.item)))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((hit, i) => ({ ...hit, rank: i + 1 }));
}
