/**
 * The LLM Fundamentals lessons, from docs/curriculum/llm-fundamentals.md. Metadata only: the MDX
 * loaders are in `loaders.ts`, so this file can be imported by the client and by tests.
 */
import type { LessonMeta, LevelId } from "../types";

const TOPIC = "llm-fundamentals";

type Entry = Omit<LessonMeta, "id" | "level" | "order" | "available"> & { available?: boolean };

const BEGINNER: Entry[] = [
  {
    slug: "what-llms-are",
    title: "What LLMs are",
    summary: "A network trained to predict the next token, and why that is enough to write.",
    minutes: 7,
    roadmapTopics: ["what LLMs are"],
    gameId: "next-token-roulette",
    animation: "NextTokenLoop",
    available: true,
  },
  {
    slug: "tokens",
    title: "Tokens",
    summary: "The chunks a model reads and writes, and what they have to do with your bill.",
    minutes: 8,
    roadmapTopics: ["tokens"],
    gameId: "token-ninja",
    animation: "TokenStream",
    available: true,
  },
  {
    slug: "tokenization",
    title: "Tokenization",
    summary: "How text is split with a fixed vocabulary and turned into numbers.",
    minutes: 9,
    roadmapTopics: ["tokenization"],
    gameId: "merge-master",
    animation: "BpeMerges",
    available: true,
  },
  {
    slug: "context-window",
    title: "Context window",
    summary: "How much a model can consider at once, and what happens when it fills up.",
    minutes: 8,
    roadmapTopics: ["context window"],
    gameId: "context-packer",
    animation: "ContextSlide",
    available: true,
  },
  {
    slug: "hallucination",
    title: "Hallucination",
    summary: "Why a model can sound sure and be wrong, and how to protect yourself.",
    minutes: 7,
    roadmapTopics: ["hallucination"],
    gameId: "fact-or-fabrication",
    animation: "FactCheckSweep",
    available: true,
  },
];

const INTERMEDIATE: Entry[] = [
  {
    slug: "inference",
    title: "Inference",
    summary: "What happens when a trained model runs, and where the time and money go.",
    minutes: 8,
    roadmapTopics: ["inference"],
    gameId: "latency-race",
    animation: "TrainVsInfer",
    available: true,
  },
  {
    slug: "embeddings",
    title: "Embeddings",
    summary: "Turning meaning into numbers, so similar texts end up close together.",
    minutes: 9,
    roadmapTopics: ["embeddings"],
    gameId: "embedding-galaxy",
    animation: "EmbeddingSpace",
    available: true,
  },
  {
    slug: "temperature",
    title: "Temperature",
    summary: "The setting that moves a model between predictable and varied.",
    minutes: 8,
    roadmapTopics: ["temperature"],
    gameId: "turn-the-dial",
    animation: "SoftmaxBars",
    available: true,
  },
  {
    slug: "top-p",
    title: "Top-p",
    summary: "Cutting off the long tail of unlikely tokens.",
    minutes: 7,
    roadmapTopics: ["top-p"],
    gameId: "turn-the-dial-top-p",
    animation: "NucleusCut",
    available: true,
  },
  {
    slug: "model-limitations",
    title: "Model limitations",
    summary: "Knowledge cut-offs, slips in maths and logic, and how to design around them.",
    minutes: 8,
    roadmapTopics: ["model limitations"],
    gameId: "limit-or-not",
    animation: "StrawberryTokens",
    available: true,
  },
  {
    slug: "llm-apis",
    title: "Talking to LLM APIs",
    summary: "Messages, parameters, finish reasons and usage: the ideas behind every provider's API.",
    minutes: 10,
    roadmapTopics: ["OpenAI API", "Anthropic API", "Google API"],
    gameId: "api-playground",
    animation: "RequestRoundTrip",
    available: true,
  },
];

const ADVANCED: Entry[] = [
  {
    slug: "transformer",
    title: "Inside the Transformer",
    summary: "The flow from tokens to the next-token probabilities, without the maths.",
    minutes: 10,
    roadmapTopics: [],
    gameId: "attention-beams",
    animation: "TransformerFlow",
    available: true,
  },
  {
    slug: "open-models",
    title: "Open models",
    summary: "Running a model yourself, compared with calling a hosted API.",
    minutes: 8,
    roadmapTopics: ["open models"],
    gameId: "host-or-hosted",
    animation: "DataRoutes",
    available: true,
  },
  {
    slug: "multimodal",
    title: "Multimodal models",
    summary: "Models that take images, audio and documents as input, not just text.",
    minutes: 8,
    roadmapTopics: ["multimodal models"],
    gameId: "modality-match",
    animation: "PatchTokens",
    available: true,
  },
  {
    slug: "model-selection",
    title: "Model selection",
    summary: "Picking a model by what the task needs. The biggest is rarely the right default.",
    minutes: 10,
    roadmapTopics: ["model selection"],
    gameId: "model-matchmaker",
    animation: "SelectionFunnel",
    available: true,
  },
];

const LEVELS: [LevelId, Entry[]][] = [
  ["beginner", BEGINNER],
  ["intermediate", INTERMEDIATE],
  ["advanced", ADVANCED],
];

export const LLM_FUNDAMENTALS: readonly LessonMeta[] = LEVELS.flatMap(([level, entries]) =>
  entries.map((entry) => ({ level, entry })),
).map(({ level, entry }, i) => ({
  ...entry,
  id: `${TOPIC}/${level}/${entry.slug}` as const,
  level,
  order: i + 1,
  available: entry.available ?? false,
}));
