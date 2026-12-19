/**
 * Metrics (lessons I5 and I8): exact percentiles from raw values, histograms with explicit buckets
 * and the estimates read from them, rates, group by, series cardinality and exemplars. Pure: it
 * imports no data and reads no clock.
 *
 * The percentile is the nearest-rank one (the same as Phase 16's simulator): sort, take the value at
 * position ceil(share × n). It is always a value that really happened.
 */
import { percentile } from "../appeng/sim";
import type { Histogram } from "./types";

export { percentile };

export const mean = (values: readonly number[]) => (values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0);

export interface Summary {
  count: number;
  mean: number;
  p50: number;
  p95: number;
  p99: number;
  max: number;
}

export function summarise(values: readonly number[]): Summary {
  return {
    count: values.length,
    mean: mean(values),
    p50: percentile(values, 0.5),
    p95: percentile(values, 0.95),
    p99: percentile(values, 0.99),
    max: values.reduce((m, v) => (v > m ? v : m), 0),
  };
}

/** Upper edges in ms for latency histograms; the last bucket is open. */
export const LATENCY_BOUNDS: readonly number[] = [250, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 6000, 8000, 12000];

/** The bucket a value falls in: the first whose upper edge it doesn't exceed. */
export function bucketOf(value: number, bounds: readonly number[]): number {
  const i = bounds.findIndex((b) => value <= b);
  return i === -1 ? bounds.length : i;
}

export function histogram(name: string, values: readonly number[], bounds: readonly number[] = LATENCY_BOUNDS): Histogram {
  const counts = new Array<number>(bounds.length + 1).fill(0);
  let sum = 0;
  for (const v of values) {
    counts[bucketOf(v, bounds)] += 1;
    sum += v;
  }
  return { name, bounds, counts, sum, count: values.length };
}

/**
 * A percentile read from buckets: find the bucket that holds the rank, then assume its values are
 * spread evenly across it. An estimate, only as precise as the buckets; a rank in the open last
 * bucket can only be reported as "at least the last edge".
 */
export function estimatePercentile(h: Histogram, share: number): number {
  if (h.count === 0) return 0;
  const rank = Math.max(1, Math.ceil(share * h.count));
  let seen = 0;
  for (let i = 0; i < h.counts.length; i++) {
    const inBucket = h.counts[i];
    if (seen + inBucket >= rank) {
      if (i === h.bounds.length) return h.bounds[h.bounds.length - 1];
      const low = i === 0 ? 0 : h.bounds[i - 1];
      return low + ((h.bounds[i] - low) * (rank - seen)) / inBucket;
    }
    seen += inBucket;
  }
  return h.bounds[h.bounds.length - 1];
}

/** Adds histograms bucket by bucket: how percentiles from several servers are combined. */
export function mergeHistograms(histograms: readonly Histogram[]): Histogram {
  const [first, ...rest] = histograms;
  const counts = [...first.counts];
  let { sum, count } = first;
  for (const h of rest) {
    if (h.bounds.join() !== first.bounds.join()) throw new Error("Histograms with different buckets can't be merged");
    h.counts.forEach((c, i) => (counts[i] += c));
    sum += h.sum;
    count += h.count;
  }
  return { name: first.name, bounds: first.bounds, counts, sum, count };
}

/** Events per second over a window. */
export const perSecond = (count: number, windowMs: number) => count / (windowMs / 1000);

export interface Group<T> {
  key: string;
  items: T[];
}

/** The items under each value of `keyOf`, biggest group first. */
export function groupItems<T>(items: readonly T[], keyOf: (item: T) => string): Group<T>[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return [...groups].map(([key, members]) => ({ key, items: members })).sort((a, b) => b.items.length - a.items.length || a.key.localeCompare(b.key));
}

/**
 * How many time series a metric with these attributes makes: one for every distinct combination of
 * their values that occurs.
 */
export function seriesCount<T>(items: readonly T[], attributes: readonly ((item: T) => string)[]): number {
  return new Set(items.map((item) => attributes.map((a) => a(item)).join("\u0000"))).size;
}

export interface SliceScore<T> {
  dimension: string;
  value: string;
  items: T[];
  p95: number;
  /** How many of its items are slow. */
  slow: number;
  /** 0–1: how well this one slice accounts for the slow items (many of them, and little else). */
  explains: number;
}

/**
 * Every slice of every dimension, scored by how well it accounts for the slow items: the harmonic
 * mean of "how much of the slice is slow" and "how much of the slowness is in the slice". A slice
 * can have a high p95 and still not be the story, if most of the slow requests are elsewhere.
 */
export function sliceScores<T>(items: readonly T[], dimensions: Readonly<Record<string, (item: T) => string>>, valueOf: (item: T) => number, target: number): SliceScore<T>[] {
  const allSlow = items.filter((i) => valueOf(i) > target).length;
  return Object.entries(dimensions).flatMap(([dimension, keyOf]) =>
    groupItems(items, keyOf).map((g) => {
      const slow = g.items.filter((i) => valueOf(i) > target).length;
      return { dimension, value: g.key, items: g.items, p95: percentile(g.items.map(valueOf), 0.95), slow, explains: slow === 0 ? 0 : (2 * slow) / (g.items.length + allSlow) };
    }),
  );
}

export interface Exemplar {
  /** The histogram bucket it belongs to. */
  bucket: number;
  value: number;
  traceId: string;
}

/** One exemplar per bucket that holds anything: the slowest request in it, so the chart can open it. */
export function exemplars(points: readonly { value: number; traceId: string }[], bounds: readonly number[] = LATENCY_BOUNDS): Exemplar[] {
  const best = new Map<number, Exemplar>();
  for (const p of points) {
    const bucket = bucketOf(p.value, bounds);
    const held = best.get(bucket);
    if (!held || p.value > held.value) best.set(bucket, { bucket, value: p.value, traceId: p.traceId });
  }
  return [...best.values()].sort((a, b) => a.bucket - b.bucket);
}
