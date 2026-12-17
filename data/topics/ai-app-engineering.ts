/**
 * The AI Application Engineering lessons, from docs/curriculum/ai-app-engineering.md. Metadata only:
 * the MDX loaders are in `loaders.ts`, so this file can be imported by the client and by tests.
 */
import type { LessonMeta, LevelId } from "../types";

const TOPIC = "ai-app-engineering";

type Entry = Omit<LessonMeta, "id" | "level" | "order" | "available"> & { available?: boolean };

const BEGINNER: Entry[] = [
  {
    slug: "api-design",
    title: "API design",
    summary: "Your own endpoint between the browser and the model, with a defined shape.",
    minutes: 8,
    roadmapTopics: ["API design"],
    gameId: "contract-check",
    animation: "EndpointBlueprint",
    available: true,
  },
  {
    slug: "streaming-responses",
    title: "Streaming responses",
    summary: "Showing the first words while the rest are still being written.",
    minutes: 8,
    roadmapTopics: ["streaming responses"],
    gameId: "stream-stitcher",
    animation: "StreamRace",
    available: true,
  },
  {
    slug: "error-handling",
    title: "Error handling",
    summary: "Timeouts, outages and bad output: whose fault, what to do, what to say.",
    minutes: 9,
    roadmapTopics: ["error handling"],
    gameId: "fail-gracefully",
    animation: "FallbackLadder",
    available: true,
  },
  {
    slug: "authentication",
    title: "Authentication",
    summary: "Proving who is calling before you spend money on a model.",
    minutes: 9,
    roadmapTopics: ["authentication"],
    gameId: "badge-check",
    animation: "BadgeCheckpoint",
    available: true,
  },
  {
    slug: "authorization",
    title: "Authorization",
    summary: "Checking what they may do, on every request, in code.",
    minutes: 8,
    roadmapTopics: ["authorization"],
    gameId: "who-can",
    animation: "PermissionGate",
    available: true,
  },
];

const INTERMEDIATE: Entry[] = [
  {
    slug: "async-processing",
    title: "Async processing",
    summary: "Serving many requests while each one waits for a model.",
    minutes: 9,
    roadmapTopics: ["async processing"],
    gameId: "concurrency-lab",
    animation: "EventLoopJuggle",
    available: true,
  },
  {
    slug: "background-jobs",
    title: "Background jobs",
    summary: "Slow work goes on a queue, and the client asks how it's going.",
    minutes: 9,
    roadmapTopics: ["background jobs"],
    gameId: "job-board",
    animation: "JobConveyor",
    available: true,
  },
  {
    slug: "caching",
    title: "Caching",
    summary: "Storing answers, with a key that can't leak them.",
    minutes: 9,
    roadmapTopics: ["caching"],
    gameId: "cache-key",
    animation: "CacheShelf",
    available: true,
  },
  {
    slug: "semantic-caching",
    title: "Semantic caching",
    summary: "Reusing an answer for a question that means the same.",
    minutes: 8,
    roadmapTopics: ["semantic caching"],
    gameId: "close-enough",
    animation: "MeaningMatch",
    available: true,
  },
  {
    slug: "rate-limiting",
    title: "Rate limiting",
    summary: "Capping requests and tokens, to protect the service and the bill.",
    minutes: 8,
    roadmapTopics: ["rate limiting"],
    gameId: "limit-setter",
    animation: "TokenBucket",
    available: true,
  },
];

const ADVANCED: Entry[] = [
  {
    slug: "multi-tenancy",
    title: "Multi-tenancy",
    summary: "One app for many customers, with each one's data kept apart.",
    minutes: 9,
    roadmapTopics: ["multi-tenancy"],
    gameId: "tenant-guard",
    animation: "TenantTower",
    available: true,
  },
  {
    slug: "model-routing",
    title: "Model routing",
    summary: "Sending each request to the model that fits it.",
    minutes: 8,
    roadmapTopics: ["model routing"],
    gameId: "route-planner",
    animation: "ModelSwitchyard",
    available: true,
  },
  {
    slug: "llm-gateways",
    title: "LLM gateways",
    summary: "One service in front of every provider: keys, limits, fallbacks, logs.",
    minutes: 8,
    roadmapTopics: ["LLM gateways"],
    gameId: "gateway-config",
    animation: "GatewayHub",
    available: true,
  },
  {
    slug: "cost-optimization",
    title: "Cost optimization",
    summary: "Measuring what each request costs, then pulling the right levers.",
    minutes: 9,
    roadmapTopics: ["cost optimization"],
    gameId: "budget-cutter",
    animation: "CostWaterfall",
    available: true,
  },
  {
    slug: "production-saas",
    title: "Production AI SaaS",
    summary: "The whole stack, assembled and put through launch day.",
    minutes: 10,
    roadmapTopics: ["Production AI SaaS"],
    gameId: "launch-day",
    animation: "SaasStack",
    available: true,
  },
];

const LEVELS: [LevelId, Entry[]][] = [
  ["beginner", BEGINNER],
  ["intermediate", INTERMEDIATE],
  ["advanced", ADVANCED],
];

export const AI_APP_ENGINEERING: readonly LessonMeta[] = LEVELS.flatMap(([level, entries]) =>
  entries.map((entry) => ({ ...entry, level })),
).map((entry, i) => ({
  ...entry,
  id: `${TOPIC}/${entry.level}/${entry.slug}` as const,
  order: i + 1,
  available: entry.available ?? false,
}));
