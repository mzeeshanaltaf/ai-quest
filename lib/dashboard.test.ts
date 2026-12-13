// @vitest-environment jsdom
/** The dashboard's selectors, and export/import against the real IDs. */
import { beforeEach, describe, expect, it } from "vitest";
import { KNOWN_IDS } from "@/data/knownIds";
import { lessonsFor, levelLessons } from "@/data/topics";
import { createProgressStore } from "@/store/progress";
import { exportFileName, firstTryAccuracy, isComplete, summarizeProgress, topicProgress } from "./progress";
import { parseProgressExport, type LessonProgress } from "./progressSchema";

const lessons = lessonsFor("llm-fundamentals");
const at = "2026-12-13T10:00:00.000Z";
const record = (firstTryCorrect: number, checksTotal: number, completedAt?: string): LessonProgress => ({
  stepReached: 3,
  startedAt: at,
  updatedAt: at,
  firstTryCorrect,
  checksTotal,
  ...(completedAt ? { completedAt } : {}),
});

beforeEach(() => localStorage.clear());

describe("firstTryAccuracy", () => {
  it("adds up checks across lessons, and is null with none answered", () => {
    const records = {
      "llm-fundamentals/beginner/tokens": record(2, 3, at),
      "llm-fundamentals/beginner/tokenization": record(1, 1),
      "llm-fundamentals/advanced/transformer": record(0, 2),
    };
    expect(firstTryAccuracy(levelLessons("llm-fundamentals", "beginner"), records)).toEqual({ correct: 3, total: 4, percent: 75 });
    expect(firstTryAccuracy(lessons, records)).toEqual({ correct: 3, total: 6, percent: 50 });
    expect(firstTryAccuracy(lessons, {}).percent).toBeNull();
  });
});

describe("isComplete", () => {
  it("needs all 15 lessons", () => {
    const all = Object.fromEntries(lessons.map((l) => [l.id, record(1, 1, at)]));
    expect(isComplete(topicProgress(lessons, all))).toBe(true);
    delete all[lessons[14].id];
    expect(isComplete(topicProgress(lessons, all))).toBe(false);
    expect(isComplete(topicProgress([], {}))).toBe(false);
  });
});

describe("summarizeProgress", () => {
  it("counts what is saved", () => {
    expect(summarizeProgress({ lessons: {}, reviews: {}, games: {} }).isEmpty).toBe(true);
    const summary = summarizeProgress({
      lessons: { "llm-fundamentals/beginner/tokens": record(0, 0, at), "llm-fundamentals/beginner/tokenization": record(0, 0) },
      reviews: {},
      games: { "token-ninja": { best: 1, max: 8, plays: 1, updatedAt: at } },
    });
    expect(summary).toEqual({ lessonsCompleted: 1, lessonsInProgress: 1, reviews: 0, games: 1, isEmpty: false });
  });
});

describe("export file", () => {
  it("is named after the local date", () => {
    expect(exportFileName(new Date(2026, 0, 5))).toBe("ai-quest-progress-2026-01-05.json");
  });

  it("restores everything exactly after a reset, Advanced entries included", () => {
    const store = createProgressStore(KNOWN_IDS);
    for (const lesson of lessons) {
      store.getState().markStep(lesson.id, 4);
      store.getState().recordCheck(lesson.id, true);
      store.getState().completeLesson(lesson.id);
      store.getState().recordGame(lesson.gameId, 1, 8);
    }
    store.getState().recordReview("llm-fundamentals/advanced", 9, 10);
    store.getState().setSetting("reducedMotion", "on");

    const snapshot = () => {
      const { lessons: l, reviews, games, lastLesson, settings } = store.getState();
      return { lessons: l, reviews, games, lastLesson, settings };
    };
    const before = snapshot();
    const json = store.getState().exportProgress();
    store.getState().resetProgress();
    expect(store.getState().importProgress(json)).toEqual({ ok: true });
    expect(snapshot()).toEqual(before);
    expect(Object.keys(before.games)).toHaveLength(15);
  });

  it("drops unknown IDs and rejects an old version", () => {
    const data = { lessons: { "llm-fundamentals/beginner/gone": record(0, 0) }, games: {}, reviews: {} };
    const parsed = parseProgressExport(JSON.stringify({ app: "ai-quest", version: 1, data }), KNOWN_IDS);
    expect(parsed.ok && parsed.data.lessons).toEqual({});

    const old = parseProgressExport(JSON.stringify({ app: "ai-quest", version: 0, data }), KNOWN_IDS);
    expect(old).toEqual({ ok: false, error: "This file comes from a different version of AI Quest." });
  });
});

describe("two live topics", () => {
  const prompt = lessonsFor("prompt-engineering");
  const first = prompt[0];

  it("counts both towards the path, and keeps each topic's own total", () => {
    const records = { [lessons[0].id]: record(1, 1, at), [first.id]: record(0, 1, at) };
    expect(topicProgress([...lessons, ...prompt], records)).toMatchObject({ completed: 2, total: 27 });
    expect(topicProgress(lessons, records)).toMatchObject({ completed: 1, total: 15 });
    expect(topicProgress(prompt, records)).toMatchObject({ completed: 1, total: 12 });
  });

  it("restores both topics after a reset", () => {
    const store = createProgressStore(KNOWN_IDS);
    for (const lesson of [lessons[0], first]) {
      store.getState().markStep(lesson.id, 4);
      store.getState().completeLesson(lesson.id);
      store.getState().recordGame(lesson.gameId, 3, 10);
    }
    store.getState().recordReview("llm-fundamentals/beginner", 7, 10);
    store.getState().recordReview("prompt-engineering/beginner", 8, 10);

    const snapshot = () => {
      const { lessons: l, reviews, games, lastLesson } = store.getState();
      return { lessons: l, reviews, games, lastLesson };
    };
    const before = snapshot();
    const json = store.getState().exportProgress();
    store.getState().resetProgress();
    expect(store.getState().importProgress(json)).toEqual({ ok: true });
    expect(snapshot()).toEqual(before);
    expect(Object.keys(before.lessons)).toHaveLength(2);
    expect(Object.keys(before.reviews)).toHaveLength(2);
    expect(before.lastLesson).toBe(first.id);
  });
});
