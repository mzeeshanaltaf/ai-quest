/**
 * Lesson MDX and review questions, by topic. Server only: importing this from a client component
 * would pull the lesson content into the browser bundle.
 */
import type { ComponentType } from "react";
import type { StepInfo } from "@/lib/lessonFlow";
import type { LevelId, ReviewQuestion, TopicId } from "../types";
import { BEGINNER_REVIEW } from "./llm-fundamentals/reviews/beginner";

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
  },
};

export async function loadLesson(topicId: TopicId, level: LevelId, slug: string): Promise<LessonModule> {
  const load = LESSON_LOADERS[topicId]?.[`${level}/${slug}`];
  if (!load) throw new Error(`No lesson file for ${topicId}/${level}/${slug}`);
  return (await load()) as LessonModule;
}

export const REVIEWS: Record<TopicId, Partial<Record<LevelId, ReviewQuestion[]>>> = {
  "llm-fundamentals": { beginner: BEGINNER_REVIEW },
};
