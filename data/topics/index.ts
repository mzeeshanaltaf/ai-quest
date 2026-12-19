/** Topic registry: lesson metadata by topic. A new live topic is added here and in `loaders.ts`. */
import type { LessonMeta, LevelId, TopicId } from "../types";
import { AI_AGENTS } from "./ai-agents";
import { AI_APP_ENGINEERING } from "./ai-app-engineering";
import { AI_EVAL_SECURITY } from "./ai-eval-security";
import { AI_OBSERVABILITY } from "./ai-observability";
import { LLM_FUNDAMENTALS } from "./llm-fundamentals";
import { PROMPT_ENGINEERING } from "./prompt-engineering";
import { RAG } from "./rag";

export const TOPIC_LESSONS: Record<TopicId, readonly LessonMeta[]> = {
  "llm-fundamentals": LLM_FUNDAMENTALS,
  "prompt-engineering": PROMPT_ENGINEERING,
  rag: RAG,
  "ai-agents": AI_AGENTS,
  "ai-app-engineering": AI_APP_ENGINEERING,
  "ai-eval-security": AI_EVAL_SECURITY,
  "ai-observability": AI_OBSERVABILITY,
};

export const lessonsFor = (topicId: TopicId): readonly LessonMeta[] => TOPIC_LESSONS[topicId] ?? [];

export const levelLessons = (topicId: TopicId, level: LevelId) => lessonsFor(topicId).filter((l) => l.level === level);

export const findLesson = (topicId: TopicId, level: string, slug: string) =>
  lessonsFor(topicId).find((l) => l.level === level && l.slug === slug);

export const lessonById = (id: string) =>
  Object.values(TOPIC_LESSONS)
    .flat()
    .find((l) => l.id === id);

export const lessonHref = (lesson: LessonMeta) => `/learn/${lesson.id}`;

export const reviewHref = (topicId: TopicId, level: LevelId) => `/learn/${topicId}/${level}/review`;

/** The topic's arcade, optionally with one game open. */
export const arcadeHref = (topicId: TopicId, gameId?: string) =>
  `/learn/${topicId}/arcade${gameId ? `?game=${gameId}` : ""}`;
