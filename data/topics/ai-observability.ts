/**
 * The AI Observability lessons, from docs/curriculum/ai-observability.md. Metadata only: the MDX
 * loaders are in `loaders.ts`, so this file can be imported by the client and by tests.
 */
import type { LessonMeta, LevelId } from "../types";

const TOPIC = "ai-observability";

type Entry = Omit<LessonMeta, "id" | "level" | "order" | "available"> & { available?: boolean };

const BEGINNER: Entry[] = [
  {
    slug: "traces-and-spans",
    title: "Traces & spans",
    summary: "The whole story of one request, step by step, drawn as a waterfall you can read at a glance.",
    minutes: 9,
    roadmapTopics: ["traces & spans"],
    gameId: "trace-detective",
    animation: "SpanWaterfall",
    available: true,
  },
  {
    slug: "llm-tool-call-tracing",
    title: "LLM & tool call tracing",
    summary: "A span for every model call and tool call, so you can see where an agent run went wrong.",
    minutes: 9,
    roadmapTopics: ["LLM & tool call tracing"],
    gameId: "span-inspector",
    animation: "AgentTraceTree",
    available: true,
  },
  {
    slug: "retrieval-tracing",
    title: "Retrieval tracing",
    summary: "Recording the query, the filters and the exact chunks returned, so a bad answer leads back to retrieval.",
    minutes: 8,
    roadmapTopics: ["retrieval tracing"],
    gameId: "chunk-trail",
    animation: "RetrievalSpan",
    available: true,
  },
  {
    slug: "error-request-logs",
    title: "Error & request logs",
    summary: "One structured line per event, joined to its trace by a request ID, with nothing private in it.",
    minutes: 9,
    roadmapTopics: ["error & request logs"],
    gameId: "log-sleuth",
    animation: "LogTrail",
    available: true,
  },
];

const INTERMEDIATE: Entry[] = [
  {
    slug: "latency",
    title: "Latency",
    summary: "Time to first token and to the full reply, read from percentiles, not the average.",
    minutes: 9,
    roadmapTopics: ["latency"],
    gameId: "p95-hunter",
    animation: "TailLatency",
    available: true,
  },
  {
    slug: "token-usage-cost",
    title: "Token usage & cost",
    summary: "Tokens from every model call turned into cost, by tenant, feature, model and prompt version.",
    minutes: 9,
    roadmapTopics: ["token usage & cost"],
    gameId: "spend-watch",
    animation: "TokenMeter",
    available: true,
  },
  {
    slug: "success-failure-rates",
    title: "Success & failure rates",
    summary: "Hard and soft failures, sampled quality, and alerts that page for the right things.",
    minutes: 10,
    roadmapTopics: ["success & failure rates"],
    gameId: "alert-desk",
    animation: "OutcomeFunnel",
    available: true,
  },
  {
    slug: "opentelemetry",
    title: "OpenTelemetry",
    summary: "The open standard that produces, samples and ships all of it, and the Collector in the middle.",
    minutes: 10,
    roadmapTopics: ["OpenTelemetry"],
    gameId: "collector-config",
    animation: "CollectorPipeline",
    available: true,
  },
];

const ADVANCED: Entry[] = [
  {
    slug: "genai-semantic-conventions",
    title: "GenAI semantic conventions",
    summary: "Agreed names for model calls, tokens and agents, so any platform can read your telemetry.",
    minutes: 9,
    roadmapTopics: ["GenAI semantic conventions"],
    gameId: "attribute-fixer",
    animation: "SharedNames",
    available: true,
  },
  {
    slug: "tool-logs",
    title: "Tool logs",
    summary: "A complete record of every tool call, good enough to replay what an agent did.",
    minutes: 9,
    roadmapTopics: ["tool logs"],
    gameId: "replay-desk",
    animation: "ToolLedger",
    available: true,
  },
  {
    slug: "audit-logs",
    title: "Audit logs",
    summary: "An append-only record of who did what, on whose behalf, that nobody can quietly rewrite.",
    minutes: 9,
    roadmapTopics: ["audit logs"],
    gameId: "audit-trail",
    animation: "HashChain",
    available: true,
  },
  {
    slug: "full-visibility",
    title: "From black box to full visibility",
    summary: "Every signal through OpenTelemetry to a platform, tested on a night of incidents.",
    minutes: 10,
    roadmapTopics: ["from black box to full visibility"],
    gameId: "night-shift",
    animation: "FullVisibility",
    available: true,
  },
];

const LEVELS: [LevelId, Entry[]][] = [
  ["beginner", BEGINNER],
  ["intermediate", INTERMEDIATE],
  ["advanced", ADVANCED],
];

export const AI_OBSERVABILITY: readonly LessonMeta[] = LEVELS.flatMap(([level, entries]) =>
  entries.map((entry) => ({ ...entry, level })),
).map((entry, i) => ({
  ...entry,
  id: `${TOPIC}/${entry.level}/${entry.slug}` as const,
  order: i + 1,
  available: entry.available ?? false,
}));
