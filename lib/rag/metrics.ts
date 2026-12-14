/**
 * The retrieval metrics of lesson A14, over one ranked list. `relevant[i]` says whether the result at
 * rank `i + 1` is a right one.
 */

/** 1 when at least one right result made the top k, else 0. Its average is the hit rate@k. */
export const hitAt = (relevant: readonly boolean[], k: number): number => (relevant.slice(0, k).some(Boolean) ? 1 : 0);

const foundAt = (relevant: readonly boolean[], k: number) => relevant.slice(0, k).filter(Boolean).length;

/** The share of all the right items that made the top k. `total` counts every right item there is. */
export const recallAt = (relevant: readonly boolean[], k: number, total: number): number =>
  total === 0 ? 0 : foundAt(relevant, k) / total;

/** The share of the top k that is right. An empty place counts against it. */
export const precisionAt = (relevant: readonly boolean[], k: number): number => (k === 0 ? 0 : foundAt(relevant, k) / k);

/** 1 / the rank of the first right result, or 0 with none. Its average is the MRR. */
export function reciprocalRank(relevant: readonly boolean[]): number {
  const first = relevant.indexOf(true);
  return first < 0 ? 0 : 1 / (first + 1);
}

export const average = (values: readonly number[]): number =>
  values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;
