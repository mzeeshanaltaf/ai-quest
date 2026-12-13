"use client";

/** The parts of the topic hub that read saved progress. Each shows the empty state until hydrated. */
import { ArrowRight, CircleCheck, CircleDashed, CircleDot } from "lucide-react";
import Button from "@/components/ui/Button";
import ProgressRing from "@/components/ui/ProgressRing";
import { lessonHref, lessonsFor, reviewHref } from "@/data/topics";
import type { LessonId, LevelId, ReviewId, TopicId } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { continueTarget, lessonStatus, topicProgress } from "@/lib/progress";
import { useProgress } from "@/store/progress";

/** The progress ring and the Start / Continue button. */
export function HubContinue({ topicId, reviewLevels }: { topicId: TopicId; reviewLevels: LevelId[] }) {
  const hydrated = useHydrated();
  const records = useProgress((s) => s.lessons);
  const lastLesson = useProgress((s) => s.lastLesson);
  const reviews = useProgress((s) => s.reviews);

  const lessons = lessonsFor(topicId);
  const saved = hydrated ? records : {};
  const progress = topicProgress(lessons, saved);
  const targetId = continueTarget(lessons, saved, hydrated ? lastLesson : null);
  const target = lessons.find((l) => l.id === targetId);
  const started = lessons.some((l) => saved[l.id]);
  // Everything written is done: point at a review that hasn't been taken.
  const review = reviewLevels.find((level) => !(hydrated && reviews[`${topicId}/${level}`])) ?? reviewLevels[0];

  return (
    <div className="flex items-center gap-4">
      <ProgressRing value={progress.percent} label="Topic progress" size={72} stroke={8} />
      <div className="min-w-0">
        <p className="text-sm text-soft tabular-nums">
          {progress.completed} of {progress.total} lessons complete
        </p>
        <Button href={target ? lessonHref(target) : reviewHref(topicId, review)} size="lg" className="mt-1.5">
          {!target ? "Take a review" : started ? `Continue: ${target.title}` : "Start the first lesson"}
          <ArrowRight aria-hidden className="size-5 shrink-0" />
        </Button>
      </div>
    </div>
  );
}

export function LessonStatusLabel({ lessonId, stepCount }: { lessonId: LessonId; stepCount: number }) {
  const hydrated = useHydrated();
  const records = useProgress((s) => s.lessons);
  const saved = hydrated ? records : {};
  const status = lessonStatus(saved, lessonId);
  const base = "inline-flex items-center gap-1.5 text-sm whitespace-nowrap";

  if (status === "completed") {
    return (
      <span className={`${base} font-semibold text-brand-ink`}>
        <CircleCheck aria-hidden className="size-4" />
        Done
      </span>
    );
  }
  if (status === "in-progress") {
    const step = Math.min(stepCount, (saved[lessonId]?.stepReached ?? 0) + 1);
    return (
      <span className={`${base} font-semibold text-intermediate-ink`}>
        <CircleDot aria-hidden className="size-4" />
        Step {step} of {stepCount}
      </span>
    );
  }
  return (
    <span className={`${base} text-soft`}>
      <CircleDashed aria-hidden className="size-4" />
      Not started
    </span>
  );
}

export function ReviewBest({ reviewId }: { reviewId: ReviewId }) {
  const hydrated = useHydrated();
  const review = useProgress((s) => s.reviews[reviewId]);
  if (!hydrated || !review) return null;
  return (
    <p className="font-semibold text-brand-ink tabular-nums">
      Best score: {review.best} of {review.total}
    </p>
  );
}
