/**
 * The AI Evaluation & Security lessons, from docs/curriculum/ai-eval-security.md. Metadata only:
 * the MDX loaders are in `loaders.ts`, so this file can be imported by the client and by tests.
 */
import type { LessonMeta, LevelId } from "../types";

const TOPIC = "ai-eval-security";

type Entry = Omit<LessonMeta, "id" | "level" | "order" | "available"> & { available?: boolean };

const BEGINNER: Entry[] = [
  {
    slug: "test-datasets",
    title: "Test datasets",
    summary: "A fixed set of cases with graders, so every change gets a score you can compare.",
    minutes: 9,
    roadmapTopics: ["test datasets"],
    gameId: "case-builder",
    animation: "CaseDeck",
    available: true,
  },
  {
    slug: "llm-as-a-judge",
    title: "LLM-as-a-judge",
    summary: "A model grades replies against a rubric, and you check that the judge is any good.",
    minutes: 9,
    roadmapTopics: ["LLM-as-a-judge"],
    gameId: "judge-the-judge",
    animation: "JudgeBench",
    available: true,
  },
  {
    slug: "prompt-injection",
    title: "Prompt injection",
    summary: "Instructions typed into the input that try to override yours, and how to make them harmless.",
    minutes: 9,
    roadmapTopics: ["prompt injection"],
    gameId: "injection-inspector",
    animation: "InjectionOverride",
    available: true,
  },
  {
    slug: "jailbreaks",
    title: "Jailbreaks",
    summary: "Messages crafted to get past a model's safety rules, and how to measure and layer your defences.",
    minutes: 8,
    roadmapTopics: ["jailbreaks"],
    gameId: "jailbreak-lab",
    animation: "RuleDisguises",
    available: true,
  },
  {
    slug: "guardrails",
    title: "Input & output guardrails",
    summary: "Checks in code before and after the model, tuned against attacks missed and honest users blocked.",
    minutes: 9,
    roadmapTopics: ["input & output guardrails"],
    gameId: "guardrail-tuner",
    animation: "GuardrailGates",
    available: true,
  },
];

const INTERMEDIATE: Entry[] = [
  {
    slug: "hallucination-testing",
    title: "Hallucination testing",
    summary: "Splitting an answer into claims and checking each one against what you trust.",
    minutes: 9,
    roadmapTopics: ["hallucination testing"],
    gameId: "claim-checker",
    animation: "ClaimSplitter",
    available: true,
  },
  {
    slug: "rag-evaluation",
    title: "RAG evaluation",
    summary: "Telling a retrieval failure from a generation failure, with answer-level metrics.",
    minutes: 9,
    roadmapTopics: ["RAG evaluation"],
    gameId: "rag-doctor",
    animation: "RagScorecard",
    available: true,
  },
  {
    slug: "indirect-prompt-injection",
    title: "Indirect prompt injection",
    summary: "Instructions hidden in the pages, emails and documents your AI reads.",
    minutes: 9,
    roadmapTopics: ["indirect prompt injection"],
    gameId: "hidden-orders",
    animation: "PoisonedPage",
    available: true,
  },
  {
    slug: "sensitive-data-leakage",
    title: "Sensitive data leakage",
    summary: "Anything in the context can come out: what to keep out and how to detect a leak.",
    minutes: 9,
    roadmapTopics: ["sensitive data leakage"],
    gameId: "leak-hunter",
    animation: "LeakyContext",
    available: true,
  },
  {
    slug: "authorization",
    title: "Authorization for AI",
    summary: "The AI acts for a person: whose permissions apply, and how to test them.",
    minutes: 9,
    roadmapTopics: ["authorization"],
    gameId: "access-matrix",
    animation: "BorrowedKeys",
    available: true,
  },
  {
    slug: "tenant-isolation",
    title: "Tenant isolation",
    summary: "Planting canaries in every tenant's data and probing every surface for a leak.",
    minutes: 9,
    roadmapTopics: ["tenant isolation"],
    gameId: "isolation-suite",
    animation: "CanarySweep",
    available: true,
  },
];

const ADVANCED: Entry[] = [
  {
    slug: "agent-task-success",
    title: "Agent task success",
    summary: "Grading an agent by what it left behind, and by how often it does it.",
    minutes: 9,
    roadmapTopics: ["agent task success"],
    gameId: "task-grader",
    animation: "TaskScoreboard",
    available: true,
  },
  {
    slug: "tool-call-accuracy",
    title: "Tool-call accuracy",
    summary: "Did it pick the right tool, with arguments that are right and not only valid?",
    minutes: 9,
    roadmapTopics: ["tool-call accuracy"],
    gameId: "call-auditor",
    animation: "CallDiff",
    available: true,
  },
  {
    slug: "trajectory-evaluation",
    title: "Trajectory evaluation",
    summary: "Judging the path an agent took, not only where it ended.",
    minutes: 9,
    roadmapTopics: ["trajectory evaluation"],
    gameId: "trace-review",
    animation: "PathReplay",
    available: true,
  },
  {
    slug: "tool-abuse",
    title: "Tool abuse",
    summary: "What a fooled agent can be made to do with the tools it has.",
    minutes: 9,
    roadmapTopics: ["tool abuse"],
    gameId: "abuse-drill",
    animation: "HijackedAgent",
    available: true,
  },
  {
    slug: "least-privilege",
    title: "Least privilege",
    summary: "Giving an agent only what the job needs, and measuring the damage a fooled one can do.",
    minutes: 9,
    roadmapTopics: ["least privilege"],
    gameId: "permission-trim",
    animation: "BlastRadius",
    available: true,
  },
  {
    slug: "regression-testing",
    title: "Regression testing",
    summary: "Running every suite as one release gate after every change.",
    minutes: 10,
    roadmapTopics: ["regression testing"],
    gameId: "release-gate",
    animation: "ReleaseGate",
    available: true,
  },
];

const LEVELS: [LevelId, Entry[]][] = [
  ["beginner", BEGINNER],
  ["intermediate", INTERMEDIATE],
  ["advanced", ADVANCED],
];

export const AI_EVAL_SECURITY: readonly LessonMeta[] = LEVELS.flatMap(([level, entries]) =>
  entries.map((entry) => ({ ...entry, level })),
).map((entry, i) => ({
  ...entry,
  id: `${TOPIC}/${entry.level}/${entry.slug}` as const,
  order: i + 1,
  available: entry.available ?? false,
}));
