/**
 * The AI Agents lessons, from docs/curriculum/ai-agents.md. Metadata only: the MDX loaders are in
 * `loaders.ts`, so this file can be imported by the client and by tests.
 */
import type { LessonMeta, LevelId } from "../types";

const TOPIC = "ai-agents";

type Entry = Omit<LessonMeta, "id" | "level" | "order" | "available"> & { available?: boolean };

const BEGINNER: Entry[] = [
  {
    slug: "tool-calling",
    title: "Tool calling",
    summary: "How a model that only writes text gets to look things up and do things.",
    minutes: 8,
    roadmapTopics: ["tool calling"],
    gameId: "tool-or-talk",
    animation: "ToolHandshake",
    available: true,
  },
  {
    slug: "function-calling",
    title: "Function calling",
    summary: "The API round trip: a function name and JSON arguments, run by your code.",
    minutes: 9,
    roadmapTopics: ["function calling"],
    gameId: "call-builder",
    animation: "CallRoundTrip",
    available: true,
  },
  {
    slug: "agent-loops",
    title: "Agent loops",
    summary: "Calling the model again and again until the task is done, within limits you set.",
    minutes: 8,
    roadmapTopics: ["agent loops"],
    gameId: "loop-runner",
    animation: "LoopOrbit",
    available: true,
  },
  {
    slug: "react",
    title: "ReAct",
    summary: "Reason, act, observe: the pattern behind most agent loops.",
    minutes: 8,
    roadmapTopics: ["ReAct"],
    gameId: "next-move",
    animation: "ThinkActObserve",
    available: true,
  },
  {
    slug: "state",
    title: "State",
    summary: "What the agent tracks during a task, and why code should keep the facts.",
    minutes: 8,
    roadmapTopics: ["state"],
    gameId: "state-keeper",
    animation: "StateLedger",
    available: true,
  },
];

const INTERMEDIATE: Entry[] = [
  {
    slug: "planning",
    title: "Planning",
    summary: "Breaking a goal into steps, and changing the plan when the facts change.",
    minutes: 8,
    roadmapTopics: ["planning"],
    gameId: "plan-it",
    animation: "PlanBoard",
    available: true,
  },
  {
    slug: "memory",
    title: "Memory",
    summary: "What an agent remembers in this conversation, and between conversations.",
    minutes: 8,
    roadmapTopics: ["memory"],
    gameId: "remember-this",
    animation: "MemoryShelves",
    available: true,
  },
  {
    slug: "workflow-patterns",
    title: "Workflow patterns",
    summary: "Sequential, parallel, branches, loops and triggers: the simplest shape that works.",
    minutes: 8,
    roadmapTopics: ["workflow patterns"],
    gameId: "pattern-picker",
    animation: "FlowShapes",
    available: true,
  },
  {
    slug: "routing",
    title: "Routing",
    summary: "Sending each request to the right tool, prompt, model or agent.",
    minutes: 8,
    roadmapTopics: ["routing"],
    gameId: "switchboard",
    animation: "RouterSwitch",
    available: true,
  },
  {
    slug: "retries",
    title: "Retries",
    summary: "Trying again safely, with limits, backoff and no double refunds.",
    minutes: 9,
    roadmapTopics: ["retries"],
    gameId: "retry-tuner",
    animation: "BackoffClock",
    available: true,
  },
  {
    slug: "human-approval",
    title: "Human approval",
    summary: "Pausing for a person before anything that can't be taken back.",
    minutes: 8,
    roadmapTopics: ["human approval"],
    gameId: "approval-desk",
    animation: "ApprovalGate",
    available: true,
  },
];

const ADVANCED: Entry[] = [
  {
    slug: "langgraph",
    title: "LangGraph",
    summary: "Agents as graphs of steps, with shared state, branches and checkpoints.",
    minutes: 9,
    roadmapTopics: ["LangGraph"],
    gameId: "graph-wire",
    animation: "GraphRun",
    available: true,
  },
  {
    slug: "openai-agents-sdk",
    title: "OpenAI Agents SDK",
    summary: "Agents with tools, handoffs and guardrails, run for you.",
    minutes: 9,
    roadmapTopics: ["OpenAI Agents SDK"],
    gameId: "handoff-hub",
    animation: "HandoffRelay",
    available: true,
  },
  {
    slug: "mcp",
    title: "MCP",
    summary: "One standard way to connect AI apps to tools and data.",
    minutes: 9,
    roadmapTopics: ["MCP"],
    gameId: "mcp-connect",
    animation: "McpPlug",
    available: true,
  },
  {
    slug: "mcp-primitives",
    title: "MCP primitives",
    summary: "Tools, resources and prompts, and who decides to use each.",
    minutes: 8,
    roadmapTopics: ["MCP primitives"],
    gameId: "primitive-sort",
    animation: "PrimitiveTrio",
    available: true,
  },
  {
    slug: "research-agent",
    title: "AI Research Agent",
    summary: "The capstone: plan, search, read, write a cited report and get it approved.",
    minutes: 10,
    roadmapTopics: ["AI Research Agent"],
    gameId: "research-builder",
    animation: "ResearchPipeline",
    available: true,
  },
];

const LEVELS: [LevelId, Entry[]][] = [
  ["beginner", BEGINNER],
  ["intermediate", INTERMEDIATE],
  ["advanced", ADVANCED],
];

export const AI_AGENTS: readonly LessonMeta[] = LEVELS.flatMap(([level, entries]) =>
  entries.map((entry) => ({ ...entry, level })),
).map((entry, i) => ({
  ...entry,
  id: `${TOPIC}/${entry.level}/${entry.slug}` as const,
  order: i + 1,
  available: entry.available ?? false,
}));
