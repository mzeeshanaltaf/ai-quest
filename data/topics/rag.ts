/**
 * The RAG lessons, from docs/curriculum/rag.md. Metadata only: the MDX loaders are in `loaders.ts`,
 * so this file can be imported by the client and by tests.
 */
import type { LessonMeta, LevelId } from "../types";

const TOPIC = "rag";

type Entry = Omit<LessonMeta, "id" | "level" | "order" | "available"> & { available?: boolean };

const BEGINNER: Entry[] = [
  {
    slug: "rag-pipeline",
    title: "The RAG pipeline",
    summary: "How a model answers from documents it has never seen, stage by stage.",
    minutes: 8,
    roadmapTopics: ["the RAG pipeline"],
    gameId: "pipeline-detective",
    animation: "RagFlow",
    available: true,
  },
  {
    slug: "chunking",
    title: "Chunking",
    summary: "Cutting documents into passages that can be found and still make sense.",
    minutes: 8,
    roadmapTopics: ["chunking"],
    gameId: "chunk-chopper",
    animation: "ChunkSlicer",
    available: true,
  },
  {
    slug: "embeddings",
    title: "Embeddings for retrieval",
    summary: "One model, run twice: once on your chunks and once on every question.",
    minutes: 8,
    roadmapTopics: ["embeddings"],
    gameId: "same-space",
    animation: "EmbedTwice",
    available: true,
  },
  {
    slug: "similarity-search",
    title: "Similarity search",
    summary: "Scoring every chunk against the question, and choosing what to keep.",
    minutes: 8,
    roadmapTopics: ["similarity search"],
    gameId: "top-k-tuner",
    animation: "CosineCompass",
    available: true,
  },
  {
    slug: "grounding",
    title: "Grounding",
    summary: "Telling the model to answer from the sources, or to say it can't.",
    minutes: 8,
    roadmapTopics: ["grounding"],
    gameId: "stay-grounded",
    animation: "GroundedOrNot",
    available: true,
  },
];

const INTERMEDIATE: Entry[] = [
  {
    slug: "parsing-ocr",
    title: "Parsing & OCR",
    summary: "Getting clean text and structure out of web pages, PDFs and scans.",
    minutes: 9,
    roadmapTopics: ["parsing & OCR"],
    gameId: "clean-the-extract",
    animation: "ParseLayers",
    available: true,
  },
  {
    slug: "metadata",
    title: "Metadata",
    summary: "Facts stored with each chunk for citing, filtering and updating.",
    minutes: 8,
    roadmapTopics: ["metadata"],
    gameId: "tag-the-chunk",
    animation: "ChunkTags",
    available: true,
  },
  {
    slug: "vector-databases",
    title: "Vector databases",
    summary: "Where the vectors live, and how to keep them in step with your documents.",
    minutes: 9,
    roadmapTopics: ["vector databases"],
    gameId: "index-keeper",
    animation: "VectorRecord",
    available: true,
  },
  {
    slug: "vector-search",
    title: "Vector search at scale",
    summary: "Finding near neighbours among millions without comparing every one.",
    minutes: 9,
    roadmapTopics: ["vector search"],
    gameId: "graph-hopper",
    animation: "GraphHop",
    available: true,
  },
  {
    slug: "metadata-filtering",
    title: "Metadata filtering",
    summary: "Keeping the wrong and the forbidden chunks out of the search.",
    minutes: 9,
    roadmapTopics: ["metadata filtering"],
    gameId: "filter-first",
    animation: "FilterFunnel",
    available: true,
  },
];

const ADVANCED: Entry[] = [
  {
    slug: "hybrid-search",
    title: "Hybrid search",
    summary: "Keyword and vector search together, for exact codes and for meaning.",
    minutes: 9,
    roadmapTopics: ["hybrid search"],
    gameId: "hybrid-blender",
    animation: "TwoListsMerge",
    available: true,
  },
  {
    slug: "reranking",
    title: "Reranking",
    summary: "A second, slower model that puts the best candidates first.",
    minutes: 8,
    roadmapTopics: ["reranking"],
    gameId: "rerank-race",
    animation: "RerankShuffle",
    available: true,
  },
  {
    slug: "citations",
    title: "Citations",
    summary: "Showing where each claim came from, and checking that it did.",
    minutes: 8,
    roadmapTopics: ["citations"],
    gameId: "cite-check",
    animation: "CiteTrail",
    available: true,
  },
  {
    slug: "retrieval-evaluation",
    title: "Retrieval evaluation",
    summary: "Measuring whether the right chunks are found, with questions you can answer.",
    minutes: 9,
    roadmapTopics: ["retrieval evaluation"],
    gameId: "retrieval-lab",
    animation: "RecallMeter",
    available: true,
  },
  {
    slug: "knowledge-assistant",
    title: "Company Knowledge Assistant",
    summary: "The whole topic in one design, from an upload to an answer with citations.",
    minutes: 10,
    roadmapTopics: ["Company Knowledge Assistant"],
    gameId: "knowledge-builder",
    animation: "KnowledgePipeline",
    available: true,
  },
];

const LEVELS: [LevelId, Entry[]][] = [
  ["beginner", BEGINNER],
  ["intermediate", INTERMEDIATE],
  ["advanced", ADVANCED],
];

export const RAG: readonly LessonMeta[] = LEVELS.flatMap(([level, entries]) =>
  entries.map((entry) => ({ level, entry })),
).map(({ level, entry }, i) => ({
  ...entry,
  id: `${TOPIC}/${level}/${entry.slug}` as const,
  level,
  order: i + 1,
  available: entry.available ?? false,
}));
