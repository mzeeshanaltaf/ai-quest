/**
 * The `lesson-feedback` event: `{ lessonId, rating: "up" | "down", reason }`. One event per rating,
 * so it is held until a reason is picked or the reader leaves; `reason` is "none" without one.
 */
import type { LessonId } from "@/data/types";
import { track } from "./analytics";

export const FEEDBACK_EVENT = "lesson-feedback";

export const FEEDBACK_REASONS = [
  { id: "too-easy", label: "Too easy" },
  { id: "too-hard", label: "Too hard" },
  { id: "confusing", label: "Confusing" },
  { id: "loved-game", label: "Loved the game" },
] as const;

export type Rating = "up" | "down";
export type FeedbackReason = (typeof FEEDBACK_REASONS)[number]["id"];

export function createFeedback(lessonId: LessonId) {
  let pending: Rating | null = null;

  const send = (reason: FeedbackReason | "none" = "none") => {
    if (!pending) return;
    track(FEEDBACK_EVENT, { lessonId, rating: pending, reason });
    pending = null;
  };

  return {
    rate: (rating: Rating) => {
      pending = rating;
    },
    send,
  };
}
