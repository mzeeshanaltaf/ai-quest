/**
 * A simplified approximate nearest-neighbour index (lesson I9): every point links to its nearest
 * neighbours, and a search hops along those links towards the question. It is one layer of the idea
 * behind HNSW, on points in a plane so that it can be drawn. The points are made up; the search and
 * every number it reports are real.
 */
import { seededRandom } from "@/lib/random";

export interface Point {
  x: number;
  y: number;
}

export interface Graph {
  points: readonly Point[];
  /** `links[i]` are the points joined to point `i`. Links go both ways. */
  links: readonly (readonly number[])[];
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** `count` points in a 100 × 100 square, spread around `clusters` centres. The same seed, the same points. */
export function makePoints(count: number, seed: number, clusters = 8, spread = 14): Point[] {
  const rng = seededRandom(seed);
  const between = (low: number, high: number) => low + rng() * (high - low);
  const centres = Array.from({ length: clusters }, () => ({ x: between(12, 88), y: between(12, 88) }));
  const clamp = (v: number) => Math.min(98, Math.max(2, v));
  return Array.from({ length: count }, (_, i) => {
    const centre = centres[i % clusters];
    // Uniform over a disc around the centre.
    const radius = Math.sqrt(rng()) * spread;
    const angle = rng() * Math.PI * 2;
    return { x: clamp(centre.x + Math.cos(angle) * radius), y: clamp(centre.y + Math.sin(angle) * radius) };
  });
}

/** Which points can be reached from point 0. */
function reached(links: readonly ReadonlySet<number>[]): Set<number> {
  const seen = new Set([0]);
  const queue = [0];
  while (queue.length > 0) {
    for (const next of links[queue.pop()!]) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}

/**
 * Join every point to its `m` nearest neighbours. Clusters can end up cut off from each other, so
 * the closest pair across each gap is joined too: a search can then reach every point.
 */
export function buildGraph(points: readonly Point[], m: number): Graph {
  const links = points.map(() => new Set<number>());
  const join = (a: number, b: number) => {
    links[a].add(b);
    links[b].add(a);
  };

  points.forEach((point, i) => {
    points
      .map((other, j) => ({ j, d: distance(point, other) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, m)
      .forEach(({ j }) => join(i, j));
  });

  for (let seen = reached(links); seen.size < points.length; seen = reached(links)) {
    let best = { a: 0, b: 0, d: Infinity };
    for (const a of seen)
      points.forEach((point, b) => {
        if (!seen.has(b) && distance(points[a], point) < best.d) best = { a, b, d: distance(points[a], point) };
      });
    join(best.a, best.b);
  }

  return { points, links: links.map((set) => [...set].sort((a, b) => a - b)) };
}

/** Exact search: measure the distance to every point. */
export const exact = (points: readonly Point[], query: Point, k: number): number[] =>
  points
    .map((point, i) => ({ i, d: distance(query, point) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k)
    .map(({ i }) => i);

export interface SearchResult {
  /** The closest points found, nearest first. */
  found: number[];
  /** Every point whose distance was measured, in order. */
  measured: number[];
  /** The points the search hopped to and looked around, in order. */
  hops: number[];
}

/**
 * Greedy search. It keeps the `breadth` closest points measured so far, and keeps looking around the
 * closest of those it hasn't looked around yet. At breadth 1 that is: hop to a closer neighbour until
 * there is none. It returns the `k` closest points among everything it measured.
 */
export function searchGraph(graph: Graph, query: Point, k: number, breadth: number, entry = 0): SearchResult {
  const { points, links } = graph;
  const d = new Map<number, number>([[entry, distance(query, points[entry])]]);
  const done = new Set<number>();
  const hops: number[] = [];
  const closest = () => [...d.keys()].sort((a, b) => d.get(a)! - d.get(b)!);

  for (;;) {
    const next = closest()
      .slice(0, Math.max(1, breadth))
      .find((i) => !done.has(i));
    if (next === undefined) break;
    done.add(next);
    hops.push(next);
    for (const i of links[next]) if (!d.has(i)) d.set(i, distance(query, points[i]));
  }

  return { found: closest().slice(0, k), measured: [...d.keys()], hops };
}

/** The share of the true top results that came back. */
export const recall = (found: readonly number[], truth: readonly number[]) =>
  truth.length === 0 ? 1 : truth.filter((i) => found.includes(i)).length / truth.length;

/** Recall and work, averaged over a batch of queries. */
export function runBatch(graph: Graph, queries: readonly Point[], k: number, breadth: number) {
  let hit = 0;
  let measured = 0;
  for (const query of queries) {
    const result = searchGraph(graph, query, k, breadth);
    hit += recall(result.found, exact(graph.points, query, k));
    measured += result.measured.length;
  }
  return { recall: hit / queries.length, computations: Math.round(measured / queries.length) };
}
