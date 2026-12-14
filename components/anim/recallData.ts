/** Six of the test questions run against two configurations, scored at k = 5. */
import { CONFIGURATIONS, TEST_SET } from "@/data/topics/rag/evaluation";
import { STAFF_PAGES } from "@/data/topics/rag/indexes";
import { buildIndex, evaluate, summarize } from "@/lib/rag/pipeline";

export const K = 5;

const IDS = ["tr2p-delivery", "e504-refund", "send-back", "wax-boots", "weight", "taxi-receipt"];
const SET = IDS.map((id) => TEST_SET.find((q) => q.id === id)!);

const run = (id: "A" | "B") => {
  const { chunking, config, label } = CONFIGURATIONS.find((c) => c.id === id)!;
  return { label, ...evaluate(buildIndex(STAFF_PAGES, chunking), SET, { ...config, k: K }) };
};

export const A = run("A");
export const B = run("B");

/** Configuration A's counters after the first `n` questions. */
export const after = (n: number) => summarize(A.results.slice(0, n));

export const CATEGORIES = Object.keys(A.byCategory);
