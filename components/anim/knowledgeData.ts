/** A staff question and a customer's, run through the whole pipeline. */
import { CORPUS, readable } from "@/data/topics/rag/corpus";
import { questionById } from "@/data/topics/rag/questions";
import { ACCESS } from "@/lib/rag/filter";
import { buildIndex, retrieve, type PipelineConfig } from "@/lib/rag/pipeline";
import { embed } from "@/lib/rag/toyEmbed";

const INDEX = buildIndex(readable(CORPUS, { ocr: true }), { strategy: "sections", size: 120, overlap: 20, header: true });

const config: PipelineConfig = { search: "hybrid", rerank: true, candidates: 8, k: 2 };
const current = { status: "current", language: "en" } as const;

const ask = (id: string) => {
  const { text, concepts } = questionById(id);
  return { text, vector: embed(concepts) };
};

export const STAFF_QUESTION = questionById("taxi-receipt").text;
export const STAFF_ANSWER = "Yes: any claim over $25 needs a receipt. Send it within 30 days of the trip.";
export const STAFF_HITS = retrieve(INDEX, ask("taxi-receipt"), { ...config, filter: { ...current, access: ACCESS.staff } });

/** A customer asks about pay. What the same search would reach without the access filter. */
export const CUSTOMER_QUESTION = questionById("band-b").text;
export const UNFILTERED = retrieve(INDEX, ask("band-b"), { ...config, filter: current, k: 3 });
export const STRUCK = UNFILTERED.filter((hit) => !ACCESS.customer.includes(hit.item.meta.access));

export const CHUNK_COUNT = INDEX.chunks.length;
