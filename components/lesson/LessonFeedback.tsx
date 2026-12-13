"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { LessonId } from "@/data/types";
import { createFeedback, FEEDBACK_REASONS, type Rating } from "@/lib/feedback";

const chip =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-white px-4 text-[15px] font-medium transition-colors hover:bg-mist aria-pressed:border-brand-dark aria-pressed:bg-brand-light";

/** "Was this lesson helpful?" at the end of a lesson, with an optional reason. */
export default function LessonFeedback({ lessonId }: { lessonId: LessonId }) {
  const [feedback] = useState(() => createFeedback(lessonId));
  const [rating, setRating] = useState<Rating | null>(null);
  const [done, setDone] = useState(false);
  const thanks = useRef<HTMLParagraphElement>(null);

  // The reason chips disappear once one is picked; keep the keyboard's place.
  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  // A rating with no reason still goes out when the reader moves on or closes the tab.
  useEffect(() => {
    const onHide = () => feedback.send();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      feedback.send();
    };
  }, [feedback]);

  const rate = (next: Rating) => {
    feedback.rate(next);
    setRating(next);
  };

  return (
    <div className="mt-6 border-t border-brand-dark/30 pt-5">
      <div role="group" aria-labelledby="lesson-feedback" className="flex flex-wrap items-center gap-3">
        <p id="lesson-feedback" className="font-semibold">
          Was this lesson helpful?
        </p>
        <button type="button" className={chip} aria-pressed={rating === "up"} disabled={done} onClick={() => rate("up")}>
          <ThumbsUp aria-hidden className="size-4" />
          Yes
        </button>
        <button type="button" className={chip} aria-pressed={rating === "down"} disabled={done} onClick={() => rate("down")}>
          <ThumbsDown aria-hidden className="size-4" />
          No
        </button>
      </div>

      {rating && !done && (
        <div role="group" aria-label="Reason (optional)" className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-soft">Why? (optional)</span>
          {FEEDBACK_REASONS.map((reason) => (
            <button
              key={reason.id}
              type="button"
              className={chip}
              onClick={() => {
                feedback.send(reason.id);
                setDone(true);
              }}
            >
              {reason.label}
            </button>
          ))}
        </div>
      )}

      <p ref={thanks} tabIndex={-1} role="status" className="mt-2 rounded text-sm text-soft">
        {rating ? "Thanks for the feedback." : ""}
      </p>
    </div>
  );
}
