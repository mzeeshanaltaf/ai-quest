import { LEVELS, type LevelId, type TopicId, type TopicMeta } from "./types";

/**
 * The AI Developer path in roadmap order. Names, summaries, durations, tools and subtopic
 * groups are copied from Pathfinder's `data/roadmap.ts`; don't reword them here.
 */
export const TOPICS: readonly TopicMeta[] = [
  {
    id: "llm-fundamentals",
    title: "LLM Fundamentals",
    islandName: "LLM Lighthouse",
    pathfinderPhaseId: "dev-llm-lighthouse",
    summary:
      "Learn what LLMs are and how they behave. Understand the basic Transformer architecture conceptually, and learn the APIs of major providers. Don't focus on memorizing SDKs: understand the concepts.",
    duration: "1–2 weeks",
    tools: ["OpenAI API", "Anthropic API", "Google API"],
    groups: [
      { title: "How LLMs read", topics: ["what LLMs are", "tokens", "tokenization", "embeddings", "context window"] },
      { title: "Generation & limits", topics: ["inference", "temperature", "top-p", "hallucination", "model limitations"] },
      { title: "Choosing models", topics: ["open models", "model selection", "multimodal models"] },
    ],
    icon: "llm",
    status: "live",
    lessonCount: 15,
  },
  {
    id: "prompt-engineering",
    title: "Prompt Engineering",
    islandName: "Prompt Workshop",
    pathfinderPhaseId: "dev-prompt-workshop",
    summary: "Learn to instruct models reliably and get structured, validated outputs, and learn what doesn't work.",
    duration: "1–2 weeks",
    groups: [
      { title: "Instructing", topics: ["system instructions", "user prompts", "few-shot prompting", "context engineering"] },
      { title: "Structured outputs", topics: ["structured outputs", "JSON Schema", "Pydantic"] },
      { title: "Prompts as code", topics: ["prompt templates", "prompt versioning"] },
    ],
    levelTaglines: {
      beginner: "How do I tell the model what I want?",
      intermediate: "How do I get answers my code can rely on?",
      advanced: "How do I run prompts like real software?",
    },
    icon: "prompt",
    status: "live",
    lessonCount: 12,
  },
  {
    id: "rag",
    title: "Retrieval-Augmented Generation",
    islandName: "RAG Library",
    pathfinderPhaseId: "dev-rag-library",
    summary:
      "This should be one of the developer's most important skills: find the right pieces of your own documents and give them to the LLM, so it answers from your data.",
    duration: "2–8 weeks",
    tools: ["PostgreSQL + pgvector", "Qdrant", "Elasticsearch/OpenSearch"],
    groups: [
      { title: "Ingestion", topics: ["parsing & OCR", "chunking", "metadata", "embeddings"] },
      {
        title: "Retrieval",
        topics: ["vector databases", "vector search", "similarity search", "metadata filtering", "hybrid search", "reranking"],
      },
      { title: "Answer & check", topics: ["grounding", "citations", "retrieval evaluation"] },
    ],
    levelTaglines: {
      beginner: "How does a model answer from my documents?",
      intermediate: "How do I build retrieval that works on real documents?",
      advanced: "How do I make answers precise, checkable and measured?",
    },
    icon: "rag",
    status: "live",
    lessonCount: 15,
  },
  {
    id: "ai-agents",
    title: "AI Agents",
    islandName: "Agent HQ",
    pathfinderPhaseId: "dev-agent-hq",
    summary:
      "Let LLMs take actions: call tools, loop, plan, remember and ask a human when it matters. Then learn the main agent frameworks and MCP.",
    duration: "~1 month",
    groups: [
      { title: "Tools", topics: ["tool calling", "function calling"] },
      { title: "Reasoning", topics: ["agent loops", "ReAct", "planning"] },
      { title: "State & memory", topics: ["state", "memory"] },
      { title: "Orchestration", topics: ["workflow patterns", "routing", "retries", "human approval"] },
      { title: "Frameworks & MCP", topics: ["LangGraph", "OpenAI Agents SDK", "MCP", "MCP primitives"] },
    ],
    levelTaglines: {
      beginner: "How does an LLM take actions?",
      intermediate: "How do I keep an agent on track and safe?",
      advanced: "How do I build agents with frameworks and MCP?",
    },
    icon: "agents",
    status: "live",
    lessonCount: 16,
  },
  {
    id: "ai-app-engineering",
    title: "AI Application Engineering",
    islandName: "App Factory",
    pathfinderPhaseId: "dev-app-factory",
    summary: "Turn AI features into a real product: fast, reliable, secure and ready for many users.",
    duration: "~1 month",
    groups: [
      {
        title: "Speed & scale",
        topics: ["streaming responses", "async processing", "background jobs", "caching", "semantic caching"],
      },
      { title: "Users & access", topics: ["authentication", "authorization", "multi-tenancy", "rate limiting"] },
      { title: "Model layer", topics: ["model routing", "LLM gateways", "cost optimization"] },
      { title: "Robust APIs", topics: ["API design", "error handling"] },
    ],
    levelTaglines: {
      beginner: "How do I put an AI feature behind a real API?",
      intermediate: "How do I keep it fast and affordable under load?",
      advanced: "How do I run it for many customers and many models?",
    },
    icon: "app",
    status: "live",
    lessonCount: 15,
  },
  {
    id: "ai-eval-security",
    title: "AI Evaluation & Security",
    islandName: "Shield Fort",
    pathfinderPhaseId: "dev-shield-fort",
    summary: "Even an AI Developer needs this: measure whether your AI actually works, and defend it against attacks.",
    groups: [
      {
        title: "LLM & RAG evaluation",
        topics: ["test datasets", "LLM-as-a-judge", "hallucination testing", "RAG evaluation", "regression testing"],
      },
      { title: "Agent evaluation", topics: ["agent task success", "tool-call accuracy", "trajectory evaluation"] },
      {
        title: "Attacks",
        topics: ["prompt injection", "indirect prompt injection", "jailbreaks", "sensitive data leakage", "tool abuse"],
      },
      {
        title: "Guardrails & access",
        topics: ["input & output guardrails", "least privilege", "authorization", "tenant isolation"],
      },
    ],
    levelTaglines: {
      beginner: "Does it give the right answers, and can a user trick it?",
      intermediate: "Is it safe with the documents and data it reads?",
      advanced: "Do agents finish the job safely, and does it stay that way?",
    },
    icon: "shield",
    status: "live",
    lessonCount: 17,
  },
  {
    id: "ai-observability",
    title: "AI Observability",
    islandName: "Watchtower",
    pathfinderPhaseId: "dev-watchtower",
    summary:
      "You can't fix what you can't see. Trace every LLM call, tool call and retrieval, watch latency, tokens and cost, and keep good logs, so your AI goes from a black box to full visibility.",
    tools: ["LangSmith", "Langfuse", "Arize Phoenix", "Cloud observability (AWS / Azure / GCP)"],
    groups: [
      { title: "Traces", topics: ["traces & spans", "LLM & tool call tracing", "retrieval tracing"] },
      { title: "Metrics", topics: ["latency", "token usage & cost", "success & failure rates"] },
      { title: "Logs", topics: ["error & request logs", "tool logs", "audit logs"] },
      { title: "OpenTelemetry", topics: ["OpenTelemetry", "GenAI semantic conventions"] },
    ],
    levelTaglines: {
      beginner: "What happened on this one request?",
      intermediate: "Is it fast, affordable and working, for everyone?",
      advanced: "Can you replay it, prove who did it, and see it anywhere?",
    },
    icon: "watch",
    status: "live",
    lessonCount: 12,
  },
];

export const LIVE_TOPICS = TOPICS.filter((t) => t.status === "live");

export const topicById = (id: TopicId) => TOPICS.find((t) => t.id === id);

/** A level's question for this topic. LLM Fundamentals' own taglines are the defaults in `LEVELS`. */
export const levelTagline = (topic: TopicMeta, level: LevelId) =>
  topic.levelTaglines?.[level] ?? LEVELS.find((l) => l.id === level)!.tagline;
