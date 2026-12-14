/**
 * The test set and the three configurations of lesson A14: a dozen questions from the bank, grouped
 * by kind, each with the evidence that holds its answer. Retrieval Lab and the RecallMeter animation
 * run them through `lib/rag/pipeline.ts`.
 */
import { buildIndex, evaluate, type EvalQuestion, type PipelineConfig } from "@/lib/rag/pipeline";
import type { ChunkOptions } from "@/lib/rag/chunk";
import { embed } from "@/lib/rag/toyEmbed";
import { SECTIONS, STAFF_PAGES } from "./indexes";
import { questionById } from "./questions";

export const CATEGORIES = ["Exact codes", "Paraphrases", "Product", "Staff rules"] as const;
export type Category = (typeof CATEGORIES)[number];

const SET: Record<Category, readonly string[]> = {
  "Exact codes": ["tr2p-delivery", "e504-refund", "e311-what"],
  Paraphrases: ["send-back", "late-order", "wax-boots"],
  Product: ["weight", "split-pole", "waterproof"],
  "Staff rules": ["taxi-receipt", "claim-deadline", "dinner-claim"],
};

export const TEST_SET: readonly EvalQuestion[] = CATEGORIES.flatMap((category) =>
  SET[category].map((id) => {
    const { text, concepts, evidence } = questionById(id);
    return { id, category, text, vector: embed(concepts), evidence };
  }),
);

export interface Configuration {
  id: "A" | "B" | "C";
  label: string;
  chunking: ChunkOptions;
  config: PipelineConfig;
}

export const TOP_K = 3;

export const CONFIGURATIONS: readonly Configuration[] = [
  { id: "A", label: "Fixed 40-token chunks, vector search", chunking: { strategy: "fixed", size: 40 }, config: { search: "vector", k: TOP_K } },
  { id: "B", label: "Section chunks, hybrid search", chunking: SECTIONS, config: { search: "hybrid", k: TOP_K } },
  { id: "C", label: "B, plus reranking 10 candidates", chunking: SECTIONS, config: { search: "hybrid", rerank: true, candidates: 10, k: TOP_K } },
];

export const runConfiguration = ({ chunking, config }: Configuration) =>
  evaluate(buildIndex(STAFF_PAGES, chunking), TEST_SET, config);
