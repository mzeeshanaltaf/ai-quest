/**
 * The shape of saved progress, and the validation that both `persist` and import run it through.
 * Every entry carries a timestamp so accounts and sync can merge by time later.
 */
import type { GameId, LessonId, ReviewId } from "@/data/types";

export interface LessonProgress {
  stepReached: number;
  startedAt: string;
  completedAt?: string;
  firstTryCorrect: number;
  checksTotal: number;
  updatedAt: string;
}

export interface ReviewProgress {
  best: number;
  total: number;
  lastScore: number;
  takenAt: string;
}

export interface GameProgress {
  best: number;
  max: number;
  plays: number;
  updatedAt: string;
}

export interface Settings {
  reducedMotion: "system" | "on" | "off";
  sound: boolean;
}

export interface ProgressData {
  lessons: Record<LessonId, LessonProgress>;
  reviews: Record<ReviewId, ReviewProgress>;
  games: Record<GameId, GameProgress>;
  lastLesson: LessonId | null;
  settings: Settings;
}

/** IDs that still exist. A missing set means "not known yet", so entries of that kind are all kept. */
export interface KnownIds {
  lessons?: ReadonlySet<string>;
  reviews?: ReadonlySet<string>;
  games?: ReadonlySet<string>;
}

export const PROGRESS_VERSION = 1;

export const defaultProgress = (): ProgressData => ({
  lessons: {},
  reviews: {},
  games: {},
  lastLesson: null,
  settings: { reducedMotion: "system", sound: true },
});

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

function parseLesson(v: unknown): LessonProgress | null {
  if (!isObject(v)) return null;
  const { stepReached, startedAt, completedAt, firstTryCorrect, checksTotal, updatedAt } = v;
  if (!isCount(stepReached) || !isCount(firstTryCorrect) || !isCount(checksTotal)) return null;
  if (!isDate(startedAt) || !isDate(updatedAt)) return null;
  return {
    stepReached,
    startedAt,
    ...(isDate(completedAt) ? { completedAt } : {}),
    firstTryCorrect,
    checksTotal,
    updatedAt,
  };
}

function parseReview(v: unknown): ReviewProgress | null {
  if (!isObject(v)) return null;
  const { best, total, lastScore, takenAt } = v;
  if (!isCount(best) || !isCount(total) || !isCount(lastScore) || !isDate(takenAt)) return null;
  return { best, total, lastScore, takenAt };
}

function parseGame(v: unknown): GameProgress | null {
  if (!isObject(v)) return null;
  const { best, max, plays, updatedAt } = v;
  if (!isCount(best) || !isCount(max) || !isCount(plays) || !isDate(updatedAt)) return null;
  return { best, max, plays, updatedAt };
}

function parseRecord<T>(v: unknown, known: ReadonlySet<string> | undefined, parse: (entry: unknown) => T | null) {
  const out: Record<string, T> = {};
  if (!isObject(v)) return out;
  for (const [id, raw] of Object.entries(v)) {
    if (known && !known.has(id)) continue;
    const entry = parse(raw);
    if (entry) out[id] = entry;
  }
  return out;
}

/** Turns untrusted saved data into valid progress: bad entries and unknown IDs are dropped. */
export function sanitizeProgress(raw: unknown, known: KnownIds = {}): ProgressData {
  const base = defaultProgress();
  if (!isObject(raw)) return base;
  const settings = isObject(raw.settings) ? raw.settings : {};
  const { reducedMotion, sound } = settings;
  const lastLesson = raw.lastLesson;
  return {
    lessons: parseRecord(raw.lessons, known.lessons, parseLesson),
    reviews: parseRecord(raw.reviews, known.reviews, parseReview),
    games: parseRecord(raw.games, known.games, parseGame),
    lastLesson:
      typeof lastLesson === "string" && (!known.lessons || known.lessons.has(lastLesson))
        ? (lastLesson as LessonId)
        : null,
    settings: {
      reducedMotion:
        reducedMotion === "on" || reducedMotion === "off" || reducedMotion === "system"
          ? reducedMotion
          : base.settings.reducedMotion,
      sound: typeof sound === "boolean" ? sound : base.settings.sound,
    },
  };
}

export type ParsedExport = { ok: true; data: ProgressData; exportedAt: string | null } | { ok: false; error: string };

export const EXPORT_APP = "ai-quest";

/** Reads an export file without applying it, so an import can be previewed. */
export function parseProgressExport(json: string, known: KnownIds = {}): ParsedExport {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { ok: false, error: "This file isn't valid JSON." };
  }
  if (!isObject(raw) || raw.app !== EXPORT_APP || !isObject(raw.data)) {
    return { ok: false, error: "This isn't an AI Quest progress file." };
  }
  if (raw.version !== PROGRESS_VERSION) {
    return { ok: false, error: "This file comes from a different version of AI Quest." };
  }
  return {
    ok: true,
    data: sanitizeProgress(raw.data, known),
    exportedAt: isDate(raw.exportedAt) ? raw.exportedAt : null,
  };
}
