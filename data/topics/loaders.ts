/**
 * Lesson MDX and review questions, by topic. Server only: importing this from a client component
 * would pull the lesson content into the browser bundle.
 */
import type { ComponentType } from "react";
import type { StepInfo } from "@/lib/lessonFlow";
import type { LevelId, ReviewQuestion, TopicId } from "../types";
import { ADVANCED_REVIEW as AGENTS_ADVANCED_REVIEW } from "./ai-agents/reviews/advanced";
import { BEGINNER_REVIEW as AGENTS_BEGINNER_REVIEW } from "./ai-agents/reviews/beginner";
import { INTERMEDIATE_REVIEW as AGENTS_INTERMEDIATE_REVIEW } from "./ai-agents/reviews/intermediate";
import { BEGINNER_REVIEW as APP_BEGINNER_REVIEW } from "./ai-app-engineering/reviews/beginner";
import { ADVANCED_REVIEW as APP_ADVANCED_REVIEW } from "./ai-app-engineering/reviews/advanced";
import { INTERMEDIATE_REVIEW as APP_INTERMEDIATE_REVIEW } from "./ai-app-engineering/reviews/intermediate";
import { BEGINNER_REVIEW as EVAL_BEGINNER_REVIEW } from "./ai-eval-security/reviews/beginner";
import { INTERMEDIATE_REVIEW as EVAL_INTERMEDIATE_REVIEW } from "./ai-eval-security/reviews/intermediate";
import { ADVANCED_REVIEW as EVAL_ADVANCED_REVIEW } from "./ai-eval-security/reviews/advanced";
import { ADVANCED_REVIEW as OBS_ADVANCED_REVIEW } from "./ai-observability/reviews/advanced";
import { BEGINNER_REVIEW as OBS_BEGINNER_REVIEW } from "./ai-observability/reviews/beginner";
import { INTERMEDIATE_REVIEW as OBS_INTERMEDIATE_REVIEW } from "./ai-observability/reviews/intermediate";
import { ADVANCED_REVIEW } from "./llm-fundamentals/reviews/advanced";
import { BEGINNER_REVIEW } from "./llm-fundamentals/reviews/beginner";
import { INTERMEDIATE_REVIEW } from "./llm-fundamentals/reviews/intermediate";
import { ADVANCED_REVIEW as PROMPT_ADVANCED_REVIEW } from "./prompt-engineering/reviews/advanced";
import { BEGINNER_REVIEW as PROMPT_BEGINNER_REVIEW } from "./prompt-engineering/reviews/beginner";
import { INTERMEDIATE_REVIEW as PROMPT_INTERMEDIATE_REVIEW } from "./prompt-engineering/reviews/intermediate";
import { ADVANCED_REVIEW as RAG_ADVANCED_REVIEW } from "./rag/reviews/advanced";
import { BEGINNER_REVIEW as RAG_BEGINNER_REVIEW } from "./rag/reviews/beginner";
import { INTERMEDIATE_REVIEW as RAG_INTERMEDIATE_REVIEW } from "./rag/reviews/intermediate";

export interface LessonModule {
  default: ComponentType;
  /** Added by lib/mdx/remark-step-index.mjs. */
  steps: StepInfo[];
}

/** Keyed by `level/slug`. */
type Loaders = Record<string, () => Promise<unknown>>;

const LESSON_LOADERS: Record<TopicId, Loaders> = {
  "llm-fundamentals": {
    "beginner/what-llms-are": () => import("@/content/llm-fundamentals/beginner/01-what-llms-are.mdx"),
    "beginner/tokens": () => import("@/content/llm-fundamentals/beginner/02-tokens.mdx"),
    "beginner/tokenization": () => import("@/content/llm-fundamentals/beginner/03-tokenization.mdx"),
    "beginner/context-window": () => import("@/content/llm-fundamentals/beginner/04-context-window.mdx"),
    "beginner/hallucination": () => import("@/content/llm-fundamentals/beginner/05-hallucination.mdx"),
    "intermediate/inference": () => import("@/content/llm-fundamentals/intermediate/06-inference.mdx"),
    "intermediate/embeddings": () => import("@/content/llm-fundamentals/intermediate/07-embeddings.mdx"),
    "intermediate/temperature": () => import("@/content/llm-fundamentals/intermediate/08-temperature.mdx"),
    "intermediate/top-p": () => import("@/content/llm-fundamentals/intermediate/09-top-p.mdx"),
    "intermediate/model-limitations": () => import("@/content/llm-fundamentals/intermediate/10-model-limitations.mdx"),
    "intermediate/llm-apis": () => import("@/content/llm-fundamentals/intermediate/11-llm-apis.mdx"),
    "advanced/transformer": () => import("@/content/llm-fundamentals/advanced/12-transformer.mdx"),
    "advanced/open-models": () => import("@/content/llm-fundamentals/advanced/13-open-models.mdx"),
    "advanced/multimodal": () => import("@/content/llm-fundamentals/advanced/14-multimodal.mdx"),
    "advanced/model-selection": () => import("@/content/llm-fundamentals/advanced/15-model-selection.mdx"),
  },
  "prompt-engineering": {
    "beginner/user-prompts": () => import("@/content/prompt-engineering/beginner/01-user-prompts.mdx"),
    "beginner/system-instructions": () => import("@/content/prompt-engineering/beginner/02-system-instructions.mdx"),
    "beginner/few-shot-prompting": () => import("@/content/prompt-engineering/beginner/03-few-shot-prompting.mdx"),
    "beginner/prompt-templates": () => import("@/content/prompt-engineering/beginner/04-prompt-templates.mdx"),
    "intermediate/structured-outputs": () => import("@/content/prompt-engineering/intermediate/05-structured-outputs.mdx"),
    "intermediate/json-schema": () => import("@/content/prompt-engineering/intermediate/06-json-schema.mdx"),
    "intermediate/pydantic": () => import("@/content/prompt-engineering/intermediate/07-pydantic.mdx"),
    "intermediate/output-validation": () => import("@/content/prompt-engineering/intermediate/08-output-validation.mdx"),
    "advanced/context-engineering": () => import("@/content/prompt-engineering/advanced/09-context-engineering.mdx"),
    "advanced/prompt-versioning": () => import("@/content/prompt-engineering/advanced/10-prompt-versioning.mdx"),
    "advanced/business-logic": () => import("@/content/prompt-engineering/advanced/11-business-logic.mdx"),
    "advanced/support-assistant": () => import("@/content/prompt-engineering/advanced/12-support-assistant.mdx"),
  },
  rag: {
    "beginner/rag-pipeline": () => import("@/content/rag/beginner/01-rag-pipeline.mdx"),
    "beginner/chunking": () => import("@/content/rag/beginner/02-chunking.mdx"),
    "beginner/embeddings": () => import("@/content/rag/beginner/03-embeddings.mdx"),
    "beginner/similarity-search": () => import("@/content/rag/beginner/04-similarity-search.mdx"),
    "beginner/grounding": () => import("@/content/rag/beginner/05-grounding.mdx"),
    "intermediate/parsing-ocr": () => import("@/content/rag/intermediate/06-parsing-ocr.mdx"),
    "intermediate/metadata": () => import("@/content/rag/intermediate/07-metadata.mdx"),
    "intermediate/vector-databases": () => import("@/content/rag/intermediate/08-vector-databases.mdx"),
    "intermediate/vector-search": () => import("@/content/rag/intermediate/09-vector-search.mdx"),
    "intermediate/metadata-filtering": () => import("@/content/rag/intermediate/10-metadata-filtering.mdx"),
    "advanced/hybrid-search": () => import("@/content/rag/advanced/11-hybrid-search.mdx"),
    "advanced/reranking": () => import("@/content/rag/advanced/12-reranking.mdx"),
    "advanced/citations": () => import("@/content/rag/advanced/13-citations.mdx"),
    "advanced/retrieval-evaluation": () => import("@/content/rag/advanced/14-retrieval-evaluation.mdx"),
    "advanced/knowledge-assistant": () => import("@/content/rag/advanced/15-knowledge-assistant.mdx"),
  },
  "ai-agents": {
    "beginner/tool-calling": () => import("@/content/ai-agents/beginner/01-tool-calling.mdx"),
    "beginner/function-calling": () => import("@/content/ai-agents/beginner/02-function-calling.mdx"),
    "beginner/agent-loops": () => import("@/content/ai-agents/beginner/03-agent-loops.mdx"),
    "beginner/react": () => import("@/content/ai-agents/beginner/04-react.mdx"),
    "beginner/state": () => import("@/content/ai-agents/beginner/05-state.mdx"),
    "intermediate/planning": () => import("@/content/ai-agents/intermediate/06-planning.mdx"),
    "intermediate/memory": () => import("@/content/ai-agents/intermediate/07-memory.mdx"),
    "intermediate/workflow-patterns": () => import("@/content/ai-agents/intermediate/08-workflow-patterns.mdx"),
    "intermediate/routing": () => import("@/content/ai-agents/intermediate/09-routing.mdx"),
    "intermediate/retries": () => import("@/content/ai-agents/intermediate/10-retries.mdx"),
    "intermediate/human-approval": () => import("@/content/ai-agents/intermediate/11-human-approval.mdx"),
    "advanced/langgraph": () => import("@/content/ai-agents/advanced/12-langgraph.mdx"),
    "advanced/openai-agents-sdk": () => import("@/content/ai-agents/advanced/13-openai-agents-sdk.mdx"),
    "advanced/mcp": () => import("@/content/ai-agents/advanced/14-mcp.mdx"),
    "advanced/mcp-primitives": () => import("@/content/ai-agents/advanced/15-mcp-primitives.mdx"),
    "advanced/research-agent": () => import("@/content/ai-agents/advanced/16-research-agent.mdx"),
  },
  "ai-app-engineering": {
    "beginner/api-design": () => import("@/content/ai-app-engineering/beginner/01-api-design.mdx"),
    "beginner/streaming-responses": () => import("@/content/ai-app-engineering/beginner/02-streaming-responses.mdx"),
    "beginner/error-handling": () => import("@/content/ai-app-engineering/beginner/03-error-handling.mdx"),
    "beginner/authentication": () => import("@/content/ai-app-engineering/beginner/04-authentication.mdx"),
    "beginner/authorization": () => import("@/content/ai-app-engineering/beginner/05-authorization.mdx"),
    "intermediate/async-processing": () => import("@/content/ai-app-engineering/intermediate/06-async-processing.mdx"),
    "intermediate/background-jobs": () => import("@/content/ai-app-engineering/intermediate/07-background-jobs.mdx"),
    "intermediate/caching": () => import("@/content/ai-app-engineering/intermediate/08-caching.mdx"),
    "intermediate/semantic-caching": () => import("@/content/ai-app-engineering/intermediate/09-semantic-caching.mdx"),
    "intermediate/rate-limiting": () => import("@/content/ai-app-engineering/intermediate/10-rate-limiting.mdx"),
    "advanced/multi-tenancy": () => import("@/content/ai-app-engineering/advanced/11-multi-tenancy.mdx"),
    "advanced/model-routing": () => import("@/content/ai-app-engineering/advanced/12-model-routing.mdx"),
    "advanced/llm-gateways": () => import("@/content/ai-app-engineering/advanced/13-llm-gateways.mdx"),
    "advanced/cost-optimization": () => import("@/content/ai-app-engineering/advanced/14-cost-optimization.mdx"),
    "advanced/production-saas": () => import("@/content/ai-app-engineering/advanced/15-production-saas.mdx"),
  },
  "ai-eval-security": {
    "beginner/test-datasets": () => import("@/content/ai-eval-security/beginner/01-test-datasets.mdx"),
    "beginner/llm-as-a-judge": () => import("@/content/ai-eval-security/beginner/02-llm-as-a-judge.mdx"),
    "beginner/prompt-injection": () => import("@/content/ai-eval-security/beginner/03-prompt-injection.mdx"),
    "beginner/jailbreaks": () => import("@/content/ai-eval-security/beginner/04-jailbreaks.mdx"),
    "beginner/guardrails": () => import("@/content/ai-eval-security/beginner/05-guardrails.mdx"),
    "intermediate/hallucination-testing": () => import("@/content/ai-eval-security/intermediate/06-hallucination-testing.mdx"),
    "intermediate/rag-evaluation": () => import("@/content/ai-eval-security/intermediate/07-rag-evaluation.mdx"),
    "intermediate/indirect-prompt-injection": () => import("@/content/ai-eval-security/intermediate/08-indirect-prompt-injection.mdx"),
    "intermediate/sensitive-data-leakage": () => import("@/content/ai-eval-security/intermediate/09-sensitive-data-leakage.mdx"),
    "intermediate/authorization": () => import("@/content/ai-eval-security/intermediate/10-authorization.mdx"),
    "intermediate/tenant-isolation": () => import("@/content/ai-eval-security/intermediate/11-tenant-isolation.mdx"),
    "advanced/agent-task-success": () => import("@/content/ai-eval-security/advanced/12-agent-task-success.mdx"),
    "advanced/tool-call-accuracy": () => import("@/content/ai-eval-security/advanced/13-tool-call-accuracy.mdx"),
    "advanced/trajectory-evaluation": () => import("@/content/ai-eval-security/advanced/14-trajectory-evaluation.mdx"),
    "advanced/tool-abuse": () => import("@/content/ai-eval-security/advanced/15-tool-abuse.mdx"),
    "advanced/least-privilege": () => import("@/content/ai-eval-security/advanced/16-least-privilege.mdx"),
    "advanced/regression-testing": () => import("@/content/ai-eval-security/advanced/17-regression-testing.mdx"),
  },
  "ai-observability": {
    "beginner/traces-and-spans": () => import("@/content/ai-observability/beginner/01-traces-and-spans.mdx"),
    "beginner/llm-tool-call-tracing": () => import("@/content/ai-observability/beginner/02-llm-tool-call-tracing.mdx"),
    "beginner/retrieval-tracing": () => import("@/content/ai-observability/beginner/03-retrieval-tracing.mdx"),
    "beginner/error-request-logs": () => import("@/content/ai-observability/beginner/04-error-request-logs.mdx"),
    "intermediate/latency": () => import("@/content/ai-observability/intermediate/05-latency.mdx"),
    "intermediate/token-usage-cost": () => import("@/content/ai-observability/intermediate/06-token-usage-cost.mdx"),
    "intermediate/success-failure-rates": () => import("@/content/ai-observability/intermediate/07-success-failure-rates.mdx"),
    "intermediate/opentelemetry": () => import("@/content/ai-observability/intermediate/08-opentelemetry.mdx"),
    "advanced/genai-semantic-conventions": () => import("@/content/ai-observability/advanced/09-genai-semantic-conventions.mdx"),
    "advanced/tool-logs": () => import("@/content/ai-observability/advanced/10-tool-logs.mdx"),
    "advanced/audit-logs": () => import("@/content/ai-observability/advanced/11-audit-logs.mdx"),
    "advanced/full-visibility": () => import("@/content/ai-observability/advanced/12-full-visibility.mdx"),
  },
};

/** Which lessons have a file registered, for the tests. */
export const loaderKeys = (topicId: TopicId) => Object.keys(LESSON_LOADERS[topicId] ?? {});

export async function loadLesson(topicId: TopicId, level: LevelId, slug: string): Promise<LessonModule> {
  const load = LESSON_LOADERS[topicId]?.[`${level}/${slug}`];
  if (!load) throw new Error(`No lesson file for ${topicId}/${level}/${slug}`);
  return (await load()) as LessonModule;
}

export const REVIEWS: Record<TopicId, Partial<Record<LevelId, ReviewQuestion[]>>> = {
  "llm-fundamentals": { beginner: BEGINNER_REVIEW, intermediate: INTERMEDIATE_REVIEW, advanced: ADVANCED_REVIEW },
  "prompt-engineering": { beginner: PROMPT_BEGINNER_REVIEW, intermediate: PROMPT_INTERMEDIATE_REVIEW, advanced: PROMPT_ADVANCED_REVIEW },
  rag: { beginner: RAG_BEGINNER_REVIEW, intermediate: RAG_INTERMEDIATE_REVIEW, advanced: RAG_ADVANCED_REVIEW },
  "ai-agents": { beginner: AGENTS_BEGINNER_REVIEW, intermediate: AGENTS_INTERMEDIATE_REVIEW, advanced: AGENTS_ADVANCED_REVIEW },
  "ai-app-engineering": { beginner: APP_BEGINNER_REVIEW, intermediate: APP_INTERMEDIATE_REVIEW, advanced: APP_ADVANCED_REVIEW },
  "ai-eval-security": { beginner: EVAL_BEGINNER_REVIEW, intermediate: EVAL_INTERMEDIATE_REVIEW, advanced: EVAL_ADVANCED_REVIEW },
  "ai-observability": { beginner: OBS_BEGINNER_REVIEW, intermediate: OBS_INTERMEDIATE_REVIEW, advanced: OBS_ADVANCED_REVIEW },
};
