/**
 * Learner progress, persisted to localStorage. Anything that renders from this store must be
 * gated behind `useHydrated()`. Timestamps are created inside actions, never during render.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { KNOWN_IDS } from "@/data/knownIds";
import type { GameId, LessonId, ReviewId } from "@/data/types";
import {
  EXPORT_APP,
  PROGRESS_VERSION,
  defaultProgress,
  parseProgressExport,
  sanitizeProgress,
  type KnownIds,
  type LessonProgress,
  type ProgressData,
  type Settings,
} from "@/lib/progressSchema";
import { progressStorage } from "@/lib/safeStorage";
import { PROGRESS_STORAGE_KEY } from "@/lib/storageKeys";

export interface ProgressActions {
  /** A lesson step was reached. Keeps the furthest step and remembers the lesson. */
  markStep: (lessonId: LessonId, step: number) => void;
  /** Count a check's first try. Ignored once the lesson is complete, so replays don't change accuracy. */
  recordCheck: (lessonId: LessonId, firstTryCorrect: boolean) => void;
  /** Keeps the first completion date. */
  completeLesson: (lessonId: LessonId) => void;
  recordReview: (reviewId: ReviewId, score: number, total: number) => void;
  recordGame: (gameId: GameId, score: number, max: number) => void;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  /** Wipe everything except settings. */
  resetProgress: () => void;
  exportProgress: () => string;
  /** Replaces all progress with the file's content. */
  importProgress: (json: string) => { ok: true } | { ok: false; error: string };
}

export type ProgressState = ProgressData & ProgressActions;

const now = () => new Date().toISOString();

const startedLesson = (at: string): LessonProgress => ({
  stepReached: 0,
  startedAt: at,
  firstTryCorrect: 0,
  checksTotal: 0,
  updatedAt: at,
});

const pickData = (s: ProgressData): ProgressData => ({
  lessons: s.lessons,
  reviews: s.reviews,
  games: s.games,
  lastLesson: s.lastLesson,
  settings: s.settings,
});

export function createProgressStore(known: KnownIds = {}) {
  return create<ProgressState>()(
    persist<ProgressState, [], [], ProgressData>(
      (set, get) => {
        const updateLesson = (id: LessonId, change: (entry: LessonProgress, at: string) => Partial<LessonProgress>) => {
          const at = now();
          set((s) => {
            const entry = s.lessons[id] ?? startedLesson(at);
            return {
              lessons: { ...s.lessons, [id]: { ...entry, ...change(entry, at), updatedAt: at } },
              lastLesson: id,
            };
          });
        };

        return {
          ...defaultProgress(),
          markStep: (lessonId, step) =>
            updateLesson(lessonId, (entry) => ({ stepReached: Math.max(entry.stepReached, step) })),
          recordCheck: (lessonId, firstTryCorrect) => {
            if (get().lessons[lessonId]?.completedAt) return;
            updateLesson(lessonId, (entry) => ({
              checksTotal: entry.checksTotal + 1,
              firstTryCorrect: entry.firstTryCorrect + (firstTryCorrect ? 1 : 0),
            }));
          },
          completeLesson: (lessonId) => updateLesson(lessonId, (entry, at) => ({ completedAt: entry.completedAt ?? at })),
          recordReview: (reviewId, score, total) =>
            set((s) => {
              const prev = s.reviews[reviewId];
              // A best score only carries over while the review has the same length.
              const best = prev && prev.total === total ? Math.max(prev.best, score) : score;
              return { reviews: { ...s.reviews, [reviewId]: { best, total, lastScore: score, takenAt: now() } } };
            }),
          recordGame: (gameId, score, max) =>
            set((s) => {
              const prev = s.games[gameId];
              const best = prev && prev.max === max ? Math.max(prev.best, score) : score;
              const plays = (prev?.plays ?? 0) + 1;
              return { games: { ...s.games, [gameId]: { best, max, plays, updatedAt: now() } } };
            }),
          setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
          resetProgress: () => set((s) => ({ ...defaultProgress(), settings: s.settings })),
          exportProgress: () =>
            JSON.stringify(
              { app: EXPORT_APP, version: PROGRESS_VERSION, exportedAt: now(), data: pickData(get()) },
              null,
              2,
            ),
          importProgress: (json) => {
            const parsed = parseProgressExport(json, known);
            if (!parsed.ok) return parsed;
            set(parsed.data);
            return { ok: true };
          },
        };
      },
      {
        name: PROGRESS_STORAGE_KEY,
        version: PROGRESS_VERSION,
        storage: createJSONStorage(() => progressStorage.storage),
        // v1 is the first version; `merge` validates whatever is passed on.
        migrate: (persisted) => persisted as ProgressData,
        merge: (persisted, current) => ({ ...current, ...sanitizeProgress(persisted, known) }),
        partialize: pickData,
      },
    ),
  );
}

export const useProgress = createProgressStore(KNOWN_IDS);
