/** The search the GraphHop animation shows: 60 made-up points and one question, run for real. */
import { buildGraph, distance, exact, makePoints, recall, searchGraph } from "@/lib/rag/ann";

export const GRAPH = buildGraph(makePoints(60, 19, 5, 17), 3);
export const QUERY = { x: 52.6, y: 15.9 };
export const K = 5;
export const NARROW = 1;
export const WIDE = 16;

export const TRUTH = exact(GRAPH.points, QUERY, K);

const run = (breadth: number) => {
  const result = searchGraph(GRAPH, QUERY, K, breadth);
  return { ...result, hits: Math.round(recall(result.found, TRUTH) * TRUTH.length) };
};

export const narrow = run(NARROW);
export const wide = run(WIDE);

/** What the narrow search had measured after each hop: the entry, then each hop's neighbours. */
export const AFTER_HOP = narrow.hops.map((_, i) => {
  const seen = new Set([0]);
  for (const hop of narrow.hops.slice(0, i + 1)) for (const next of GRAPH.links[hop]) seen.add(next);
  return seen;
});

/** The closest point found so far after each hop, to check the walk moves towards the question. */
export const BEST_AFTER_HOP = AFTER_HOP.map((seen) => Math.min(...[...seen].map((i) => distance(QUERY, GRAPH.points[i]))));
