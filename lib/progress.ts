/** Derived progress values: pure functions over a topic's lesson list and the saved records. */
import type { LessonId, LessonMeta, LevelId } from "@/data/types";
import { LEVELS } from "@/data/types";
import type { LessonProgress, ProgressData } from "./progressSchema";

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

export const isComplete = ({ completed, total }: Progress) => total > 0 && completed === total;

export interface Accuracy {
  correct: number;
  total: number;
  /** 0–100, rounded, or null when no check has been answered. */
  percent: number | null;
}

/** Checks answered right on the first try, across the given lessons. */
export function firstTryAccuracy(lessons: readonly LessonRef[], records: Records): Accuracy {
  let correct = 0;
  let total = 0;
  for (const { id } of lessons) {
    correct += records[id]?.firstTryCorrect ?? 0;
    total += records[id]?.checksTotal ?? 0;
  }
  return { correct, total, percent: total ? Math.round((correct / total) * 100) : null };
}

/** What a set of saved progress holds, for the import preview and the empty state. */
export function summarizeProgress(data: Pick<ProgressData, "lessons" | "reviews" | "games">) {
  const lessons = Object.values(data.lessons);
  const completed = lessons.filter((l) => l.completedAt).length;
  return {
    lessonsCompleted: completed,
    lessonsInProgress: lessons.length - completed,
    reviews: Object.keys(data.reviews).length,
    games: Object.keys(data.games).length,
    isEmpty: lessons.length === 0 && Object.keys(data.reviews).length === 0 && Object.keys(data.games).length === 0,
  };
}

/** `ai-quest-progress-2026-12-13.json`, using the local date. */
export function exportFileName(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `ai-quest-progress-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}.json`;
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
