/**
 * Tune the search breadth of a graph index, then judge when an index is needed at all. Recall and
 * distance computations are measured by running `lib/rag/ann.ts` on 200 made-up points.
 */
import { buildGraph, makePoints, runBatch, type Point } from "@/lib/rag/ann";
import { seededRandom } from "@/lib/random";

export { MAX_SCORE } from "./max";

export const GRAPH = buildGraph(makePoints(200, 42, 8, 14), 3);

export const K = 5;
export const TARGET_RECALL = 0.9;
export const BREADTH = { min: 1, max: 64 };
export const RUNS_PER_BATCH = 3;
const QUERIES = 20;

export interface Batch {
  id: string;
  title: string;
  /** The most distance computations a query may take on average. */
  budget: number;
  queries: readonly Point[];
}

/** Twenty questions near one of the map's eight clumps of points. */
function near(cluster: number): Point[] {
  const rng = seededRandom(100 + cluster);
  const members = GRAPH.points.filter((_, i) => i % 8 === cluster);
  return Array.from({ length: QUERIES }, () => {
    const point = members[Math.floor(rng() * members.length)];
    return { x: point.x + (rng() - 0.5) * 6, y: point.y + (rng() - 0.5) * 6 };
  });
}

export const BATCHES: readonly Batch[] = [
  { id: "orders", title: "Questions about orders", budget: 40, queries: near(1) },
  { id: "products", title: "Questions about products", budget: 52, queries: near(5) },
  { id: "policies", title: "Questions about policies", budget: 70, queries: near(2) },
  { id: "rare", title: "Questions about rare problems", budget: 78, queries: near(7) },
];

export function measure(batch: Batch, breadth: number) {
  const { recall, computations } = runBatch(GRAPH, batch.queries, K, breadth);
  const found = recall >= TARGET_RECALL;
  const cheap = computations <= batch.budget;
  return { recall, computations, found, cheap, points: !found ? 0 : cheap ? 2 : 1 };
}

export type Choice = "exact" | "default" | "checked";

export const CHOICES: { id: Choice; label: string }[] = [
  { id: "exact", label: "Exact search" },
  { id: "default", label: "Approximate, default settings" },
  { id: "checked", label: "Approximate, recall measured and breadth raised" },
];

export interface Situation {
  id: string;
  text: string;
  /** Every defensible choice. */
  right: readonly Choice[];
  why: string;
}

export const SITUATIONS: readonly Situation[] = [
  {
    id: "wiki",
    text: "A company wiki of 2,000 chunks, searched a few hundred times a day.",
    right: ["exact"],
    why: "Comparing 2,000 vectors takes very little time. Exact search misses nothing and needs no index to tune.",
  },
  {
    id: "reviews",
    text: "20 million product reviews, searched while the shopper waits.",
    right: ["default", "checked"],
    why: "Comparing every vector is too slow here, so use an index. Measuring its recall is still wise.",
  },
  {
    id: "contracts",
    text: "50,000 contracts in a legal search where missing one is unacceptable.",
    right: ["exact", "checked"],
    why: "An index can miss a true neighbour. Search exactly, or measure recall against exact search and set the breadth high.",
  },
];

