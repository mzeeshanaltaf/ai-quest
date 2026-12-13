import { describe, expect, it } from "vitest";
import type { LessonId } from "@/data/types";
import {
  completedInTopic,
  continueTarget,
  lessonStatus,
  levelProgress,
  suggestedNext,
  topicProgress,
  type LessonRef,
} from "./progress";
import type { LessonProgress } from "./progressSchema";

const lesson = (level: LessonRef["level"], slug: string, order: number, available = true): LessonRef => ({
  id: `t/${level}/${slug}`,
  level,
  order,
  available,
});

// Deliberately out of order: selectors sort by level, then order.
const LESSONS = [
  lesson("intermediate", "c", 3),
  lesson("beginner", "b", 2),
  lesson("advanced", "d", 4, false),
  lesson("beginner", "a", 1),
];
const [C, B, D, A] = LESSONS.map((l) => l.id);

const at = "2026-12-13T10:00:00.000Z";
const entry = (done: boolean): LessonProgress => ({
  stepReached: 1,
  startedAt: at,
  ...(done ? { completedAt: at } : {}),
  firstTryCorrect: 0,
  checksTotal: 0,
  updatedAt: at,
});
const records = (done: LessonId[], started: LessonId[] = []) =>
  Object.fromEntries([...done.map((id) => [id, entry(true)]), ...started.map((id) => [id, entry(false)])]);

describe("status and percentages", () => {
  it("reports lesson status", () => {
    const r = records([A], [B]);
    expect([lessonStatus(r, A), lessonStatus(r, B), lessonStatus(r, C)]).toEqual([
      "completed",
      "in-progress",
      "not-started",
    ]);
  });

  it("computes topic and level progress", () => {
    const r = records([A], [B]);
    expect(topicProgress(LESSONS, r)).toEqual({ completed: 1, total: 4, percent: 25 });
    expect(levelProgress(LESSONS, r, "beginner")).toEqual({ completed: 1, total: 2, percent: 50 });
    expect(topicProgress([], r)).toEqual({ completed: 0, total: 0, percent: 0 });
  });

  it("counts completed lessons by topic", () => {
    expect(completedInTopic(records([A, B, "other/beginner/a"], [C]), "t")).toBe(2);
  });
});

describe("suggestedNext", () => {
  it("is the first unfinished, available lesson in order", () => {
    expect(suggestedNext(LESSONS, {})).toBe(A);
    expect(suggestedNext(LESSONS, records([A]))).toBe(B);
    expect(suggestedNext(LESSONS, records([B]))).toBe(A);
  });

  it("skips lessons with no content and returns null when done", () => {
    expect(suggestedNext(LESSONS, records([A, B, C]))).toBeNull();
    expect(D).toBeDefined();
  });
});

describe("continueTarget", () => {
  it("resumes an unfinished last lesson", () => {
    expect(continueTarget(LESSONS, records([], [C]), C)).toBe(C);
  });

  it("moves on from a finished one", () => {
    expect(continueTarget(LESSONS, records([B]), B)).toBe(C);
  });

  it("wraps back to earlier unfinished lessons", () => {
    expect(continueTarget(LESSONS, records([C]), C)).toBe(A);
  });

  it("falls back to the suggestion, or null when everything is done", () => {
    expect(continueTarget(LESSONS, {}, null)).toBe(A);
    expect(continueTarget(LESSONS, records([A, B, C]), C)).toBeNull();
  });
});
