// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { parseProgressExport } from "@/lib/progressSchema";
import { PROGRESS_STORAGE_KEY } from "@/lib/storageKeys";
import { createProgressStore } from "./progress";

const TOKENS = "llm-fundamentals/beginner/tokens";
const BEGINNER = "llm-fundamentals/beginner";

const saved = () => JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) ?? "null");
const save = (state: unknown) => localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ state, version: 1 }));

beforeEach(() => localStorage.clear());

describe("lesson actions", () => {
  it("keeps the furthest step and remembers the lesson", () => {
    const store = createProgressStore();
    store.getState().markStep(TOKENS, 3);
    store.getState().markStep(TOKENS, 1);
    const s = store.getState();
    expect(s.lessons[TOKENS].stepReached).toBe(3);
    expect(s.lastLesson).toBe(TOKENS);
    expect(Date.parse(s.lessons[TOKENS].startedAt)).not.toBeNaN();
  });

  it("counts first tries, but not on a replay of a completed lesson", () => {
    const store = createProgressStore();
    store.getState().recordCheck(TOKENS, true);
    store.getState().recordCheck(TOKENS, false);
    store.getState().completeLesson(TOKENS);
    const completedAt = store.getState().lessons[TOKENS].completedAt;
    store.getState().recordCheck(TOKENS, true);
    store.getState().completeLesson(TOKENS);
    expect(store.getState().lessons[TOKENS]).toMatchObject({ checksTotal: 2, firstTryCorrect: 1, completedAt });
  });
});

describe("scores", () => {
  it("keeps the best review and game score", () => {
    const store = createProgressStore();
    store.getState().recordReview(BEGINNER, 8, 10);
    store.getState().recordReview(BEGINNER, 6, 10);
    store.getState().recordGame("token-ninja", 3, 8);
    store.getState().recordGame("token-ninja", 6.5, 8);
    store.getState().recordGame("token-ninja", 2, 8);
    expect(store.getState().reviews[BEGINNER]).toMatchObject({ best: 8, total: 10, lastScore: 6 });
    expect(store.getState().games["token-ninja"]).toMatchObject({ best: 6.5, max: 8, plays: 3 });
  });
});

describe("persistence", () => {
  it("survives a reload, saving data only", () => {
    const first = createProgressStore();
    first.getState().completeLesson(TOKENS);
    first.getState().setSetting("reducedMotion", "on");

    expect(Object.keys(saved().state).sort()).toEqual(["games", "lastLesson", "lessons", "reviews", "settings"]);
    const second = createProgressStore();
    expect(second.getState().lessons[TOKENS].completedAt).toBeDefined();
    expect(second.getState().settings).toEqual({ reducedMotion: "on", sound: true });
  });

  it("drops unknown IDs and malformed entries on load", () => {
    const entry = {
      stepReached: 1,
      startedAt: "2026-12-13T10:00:00.000Z",
      firstTryCorrect: 0,
      checksTotal: 0,
      updatedAt: "2026-12-13T10:00:00.000Z",
    };
    save({
      lessons: { [TOKENS]: entry, "llm-fundamentals/beginner/renamed": entry, broken: { stepReached: "x" } },
      reviews: { "gone/beginner": { best: 1, total: 10, lastScore: 1, takenAt: entry.updatedAt } },
      games: { "token-ninja": null },
      lastLesson: "llm-fundamentals/beginner/renamed",
      settings: { reducedMotion: "sometimes" },
    });
    const store = createProgressStore({ lessons: new Set([TOKENS]), reviews: new Set([BEGINNER]) });
    const s = store.getState();
    expect(Object.keys(s.lessons)).toEqual([TOKENS]);
    expect(s.reviews).toEqual({});
    expect(s.games).toEqual({});
    expect(s.lastLesson).toBeNull();
    expect(s.settings).toEqual({ reducedMotion: "system", sound: true });
  });

  it("starts fresh when the saved value is not progress", () => {
    save("nonsense");
    expect(createProgressStore().getState().lessons).toEqual({});
  });
});

describe("export, reset and import", () => {
  it("round-trips", () => {
    const store = createProgressStore();
    store.getState().completeLesson(TOKENS);
    store.getState().recordReview(BEGINNER, 9, 10);
    store.getState().recordGame("token-ninja", 5, 8);
    store.getState().setSetting("sound", false);
    const { lessons, reviews, games, lastLesson } = store.getState();
    const json = store.getState().exportProgress();

    store.getState().resetProgress();
    expect(store.getState().lessons).toEqual({});
    expect(store.getState().lastLesson).toBeNull();
    expect(store.getState().settings.sound).toBe(false);

    expect(store.getState().importProgress(json)).toEqual({ ok: true });
    expect(store.getState()).toMatchObject({ lessons, reviews, games, lastLesson });
  });

  it.each([
    ["not json", "{"],
    ["another app", JSON.stringify({ app: "other", version: 1, data: {} })],
    ["another version", JSON.stringify({ app: "ai-quest", version: 99, data: {} })],
  ])("rejects %s without touching progress", (_name, json) => {
    const store = createProgressStore();
    store.getState().completeLesson(TOKENS);
    const result = store.getState().importProgress(json);
    expect(result.ok).toBe(false);
    expect(store.getState().lessons[TOKENS]).toBeDefined();
  });

  it("can preview a file without applying it", () => {
    const source = createProgressStore();
    source.getState().completeLesson(TOKENS);
    const parsed = parseProgressExport(source.getState().exportProgress());
    expect(parsed.ok && Object.keys(parsed.data.lessons)).toEqual([TOKENS]);
  });
});
