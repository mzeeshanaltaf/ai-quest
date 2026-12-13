/**
 * A toy Byte-Pair Encoding over a tiny corpus. Real tokenizers work on bytes and learn tens of
 * thousands of merges; the steps are the same.
 */

export interface Word {
  /** How often the word appears in the corpus. */
  count: number;
  /** The word's current pieces. */
  pieces: readonly string[];
}

export type Corpus = readonly Word[];

export interface Pair {
  left: string;
  right: string;
  count: number;
}

export const toCorpus = (words: readonly [text: string, count: number][]): Corpus =>
  words.map(([text, count]) => ({ count, pieces: [...text] }));

/** Every token the corpus costs: pieces per word times how often the word appears. */
export const totalTokens = (corpus: Corpus) => corpus.reduce((sum, w) => sum + w.pieces.length * w.count, 0);

/** Replaces each `left right` in one word, scanning from the start. */
export function mergeWord(pieces: readonly string[], left: string, right: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i] === left && pieces[i + 1] === right) {
      out.push(left + right);
      i++;
    } else {
      out.push(pieces[i]);
    }
  }
  return out;
}

export const merge = (corpus: Corpus, left: string, right: string): Corpus =>
  corpus.map((w) => ({ count: w.count, pieces: mergeWord(w.pieces, left, right) }));

/** Adjacent pairs with how often each occurs, most frequent first (ties: first seen first). */
export function pairCounts(corpus: Corpus): Pair[] {
  const counts = new Map<string, Pair>();
  for (const { pieces, count } of corpus) {
    for (let i = 0; i < pieces.length - 1; i++) {
      const key = `${pieces[i]}\u0000${pieces[i + 1]}`;
      const pair = counts.get(key) ?? { left: pieces[i], right: pieces[i + 1], count: 0 };
      pair.count += count;
      counts.set(key, pair);
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}

/** Merges needed to get down to `target` tokens by always taking the most frequent pair. */
export function greedyMerges(corpus: Corpus, target: number): number {
  let current = corpus;
  let merges = 0;
  while (totalTokens(current) > target) {
    const [best] = pairCounts(current);
    if (!best) return Infinity;
    current = merge(current, best.left, best.right);
    merges++;
  }
  return merges;
}

/** The fewest merges that reach `target`, by trying every order. For tests of the game's corpora. */
export function fewestMerges(corpus: Corpus, target: number, limit = 8): number {
  for (let depth = 0; depth <= limit; depth++) {
    const search = (current: Corpus, left: number): boolean => {
      if (totalTokens(current) <= target) return true;
      return left > 0 && pairCounts(current).some((p) => search(merge(current, p.left, p.right), left - 1));
    };
    if (search(corpus, depth)) return depth;
  }
  return Infinity;
}

/** 3 points at par, 2 one merge over, 1 for finishing at all. */
export const corpusScore = (merges: number, par: number) => (merges <= par ? 3 : merges === par + 1 ? 2 : 1);
