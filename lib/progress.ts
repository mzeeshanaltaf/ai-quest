/** Derived progress values: pure functions over a topic's lesson list and the saved records. */
import type { LessonId, LessonMeta, LevelId, TopicId } from "@/data/types";
import { LEVELS } from "@/data/types";
import type { LessonProgress } from "./progressSchema";

export type LessonRef = Pick<LessonMeta, "id" | "level" | "order" | "available">;

type Records = Partial<Record<LessonId, LessonProgress>>;

export type LessonStatus = "not-started" | "in-progress" | "completed";

export interface Progress {
  completed: number;
  total: number;
  /** 0–100, rounded. */
  percent: number;
}

export function lessonStatus(records: Records, id: LessonId): LessonStatus {
  const entry = records[id];
  if (!entry) return "not-started";
  return entry.completedAt ? "completed" : "in-progress";
}

export function toProgress(completed: number, total: number): Progress {
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
}

export function topicProgress(lessons: readonly LessonRef[], records: Records): Progress {
  return toProgress(lessons.filter((l) => records[l.id]?.completedAt).length, lessons.length);
}

export function levelProgress(lessons: readonly LessonRef[], records: Records, level: LevelId): Progress {
  return topicProgress(
    lessons.filter((l) => l.level === level),
    records,
  );
}

/** Completed lessons of a topic, for places that have no lesson list, only a planned lesson count. */
export function completedInTopic(records: Records, topicId: TopicId): number {
  return Object.entries(records).filter(([id, entry]) => id.startsWith(`${topicId}/`) && entry?.completedAt).length;
}

const levelIndex = (level: LevelId) => LEVELS.findIndex((l) => l.id === level);

const inOrder = (lessons: readonly LessonRef[]) =>
  [...lessons].sort((a, b) => levelIndex(a.level) - levelIndex(b.level) || a.order - b.order);

/** The first available lesson that isn't complete, or null. A suggestion only: nothing is locked. */
export function suggestedNext(lessons: readonly LessonRef[], records: Records): LessonId | null {
  return inOrder(lessons).find((l) => l.available && !records[l.id]?.completedAt)?.id ?? null;
}

/**
 * Where "Continue" goes: the last lesson if unfinished, otherwise the next unfinished one after it,
 * otherwise the first unfinished one. Null when there is nothing left.
 */
export function continueTarget(
  lessons: readonly LessonRef[],
  records: Records,
  lastLesson: LessonId | null,
): LessonId | null {
  const ordered = inOrder(lessons);
  const from = ordered.findIndex((l) => l.id === lastLesson);
  if (from >= 0) {
    const next = ordered.slice(from).find((l) => l.available && !records[l.id]?.completedAt);
    if (next) return next.id;
  }
  return suggestedNext(lessons, records);
}
