/**
 * The Prompt Engineering lessons, from docs/curriculum/prompt-engineering.md. Metadata only: the MDX
 * loaders are in `loaders.ts`, so this file can be imported by the client and by tests.
 */
import type { LessonMeta, LevelId } from "../types";

const TOPIC = "prompt-engineering";

type Entry = Omit<LessonMeta, "id" | "level" | "order" | "available"> & { available?: boolean };

const BEGINNER: Entry[] = [
  {
    slug: "user-prompts",
    title: "User prompts",
    summary: "The request itself, and why a model fills in whatever you leave out.",
    minutes: 8,
    roadmapTopics: ["user prompts"],
    gameId: "brief-the-bot",
    animation: "PromptSharpen",
    available: true,
  },
  {
    slug: "system-instructions",
    title: "System instructions",
    summary: "The developer's standing rules for a whole conversation, and what they can't protect.",
    minutes: 8,
    roadmapTopics: ["system instructions"],
    gameId: "system-or-user",
    animation: "SystemPin",
    available: true,
  },
  {
    slug: "few-shot-prompting",
    title: "Few-shot prompting",
    summary: "Show a few worked examples, and the model follows the pattern, quirks included.",
    minutes: 8,
    roadmapTopics: ["few-shot prompting"],
    gameId: "example-picker",
    animation: "ShotsToPattern",
    available: true,
  },
  {
    slug: "prompt-templates",
    title: "Prompt templates",
    summary: "Write the prompt once, let code fill the gaps, and check that it did.",
    minutes: 8,
    roadmapTopics: ["prompt templates"],
    gameId: "template-doctor",
    animation: "TemplateFill",
    available: true,
  },
];

const INTERMEDIATE: Entry[] = [
  {
    slug: "structured-outputs",
    title: "Structured outputs",
    summary: "Getting answers in a fixed shape that your code can read.",
    minutes: 8,
    roadmapTopics: ["structured outputs"],
    gameId: "parse-or-fail",
    animation: "ConstrainedDecode",
    available: true,
  },
  {
    slug: "json-schema",
    title: "JSON Schema",
    summary: "Describing the fields, types and required keys you expect.",
    minutes: 9,
    roadmapTopics: ["JSON Schema"],
    gameId: "schema-smith",
    animation: "SchemaCheck",
    available: true,
  },
  {
    slug: "pydantic",
    title: "Pydantic",
    summary: "One Python class that both describes the shape and checks it.",
    minutes: 9,
    roadmapTopics: ["Pydantic"],
    gameId: "validation-station",
    animation: "ValidateGate",
    available: true,
  },
  {
    slug: "output-validation",
    title: "Validating LLM output",
    summary: "Check every answer in layers before your code acts on it.",
    minutes: 9,
    roadmapTopics: ["trusting LLM output without validation"],
    gameId: "guard-the-pipeline",
    animation: "ValidationLayers",
    available: true,
  },
];

const ADVANCED: Entry[] = [
  {
    slug: "context-engineering",
    title: "Context engineering",
    summary: "Choosing what goes into the context window, and what stays out.",
    minutes: 9,
    roadmapTopics: ["context engineering", "endlessly making prompts longer"],
    gameId: "prompt-diet",
    animation: "PromptBloat",
    available: true,
  },
  {
    slug: "prompt-versioning",
    title: "Prompt versioning",
    summary: "Track, test and roll back prompts the way you do code.",
    minutes: 8,
    roadmapTopics: ["prompt versioning"],
    gameId: "ship-or-rollback",
    animation: "VersionTimeline",
    available: true,
  },
  {
    slug: "business-logic",
    title: "Business logic belongs in code",
    summary: "What the prompt should ask for, and what your code must decide.",
    minutes: 8,
    roadmapTopics: ["putting business logic entirely inside prompts"],
    gameId: "prompt-or-code",
    animation: "RuleSplit",
    available: true,
  },
  {
    slug: "support-assistant",
    title: "AI Customer Support Assistant",
    summary: "The whole pipeline: a message, a structured reply, your rules, an answer.",
    minutes: 10,
    roadmapTopics: ["AI Customer Support Assistant"],
    gameId: "support-builder",
    animation: "SupportPipeline",
    available: true,
  },
];

const LEVELS: [LevelId, Entry[]][] = [
  ["beginner", BEGINNER],
  ["intermediate", INTERMEDIATE],
  ["advanced", ADVANCED],
];

export const PROMPT_ENGINEERING: readonly LessonMeta[] = LEVELS.flatMap(([level, entries]) =>
  entries.map((entry) => ({ level, entry })),
).map(({ level, entry }, i) => ({
  ...entry,
  id: `${TOPIC}/${level}/${entry.slug}` as const,
  level,
  order: i + 1,
  available: entry.available ?? false,
}));
