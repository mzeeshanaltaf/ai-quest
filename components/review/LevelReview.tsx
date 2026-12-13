"use client";

import { ArrowRight, RotateCcw, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import QuestionCard from "@/components/check/QuestionCard";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import type { ReviewId, ReviewQuestion } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { shuffleOptions } from "@/lib/checks";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import { reviewBreakdown } from "@/lib/review";
import { useProgress } from "@/store/progress";

export interface ReviewLesson {
  slug: string;
  title: string;
  href: string;
}

interface Props {
  reviewId: ReviewId;
  questions: ReviewQuestion[];
  lessons: ReviewLesson[];
  hubHref: string;
}

/** The questions are shuffled, so nothing renders until after mount. */
export default function LevelReview(props: Props) {
  const hydrated = useHydrated();
  const [attempt, setAttempt] = useState(0);
  if (!hydrated) return <p className="py-10 text-soft">Shuffling the questions…</p>;
  return <Run key={attempt} {...props} onRetake={() => setAttempt((n) => n + 1)} />;
}

function prepare(questions: ReviewQuestion[]): ReviewQuestion[] {
  const rng = seededRandom(freshSeed());
  return shuffle(questions, rng).map((q) => ({ ...q, ...shuffleOptions(q, rng) }) as ReviewQuestion);
}

function Run({ reviewId, questions, lessons, hubHref, onRetake }: Props & { onRetake: () => void }) {
  const [order] = useState(() => prepare(questions));
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState<ReadonlySet<string>>(new Set());
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const best = useProgress((s) => s.reviews[reviewId]);
  const topRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const question = order[index];
  const last = index === order.length - 1;

  // A new question or the result replaces the button that was pressed: move focus to it.
  useEffect(() => {
    if (!moved.current) return;
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ block: "start" });
  }, [index, finished]);

  const advance = () => {
    moved.current = true;
    if (!last) {
      setIndex(index + 1);
      setAnswered(false);
      return;
    }
    const result = reviewBreakdown(order, correct);
    useProgress.getState().recordReview(reviewId, result.score, result.total);
    setFinished(true);
  };

  if (finished) {
    const result = reviewBreakdown(order, correct);
    // Lessons in course order, not in the order their questions came up.
    const rows = lessons.flatMap((lesson) => {
      const score = result.lessons.find((l) => l.lesson === lesson.slug);
      return score ? [{ ...lesson, ...score }] : [];
    });
    return (
      <div ref={topRef} tabIndex={-1} className="scroll-mt-4 focus-visible:outline-none">
        <div role="status" className="rounded-card bg-brand-light/40 px-4 py-8 text-center motion-safe:animate-rise">
          <Trophy aria-hidden className="mx-auto size-9 text-brand-ink" />
          <p className="mt-2 text-5xl font-semibold tabular-nums">
            {result.score} / {result.total}
          </p>
          {best && (
            <p className="mt-2 text-soft tabular-nums">
              Your best: {best.best} of {best.total}
            </p>
          )}
        </div>
        <h2 className="mt-8 text-2xl font-semibold tracking-tight">By lesson</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.slug} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-control border border-line px-4 py-2">
              <span className="min-w-0 flex-1 basis-40 font-semibold">{row.title}</span>
              <span className="tabular-nums">
                {row.correct} of {row.total}
              </span>
              {row.correct < row.total ? (
                <Link href={row.href} className="inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-4">
                  Revisit
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              ) : (
                <span className="inline-flex min-h-11 items-center text-sm text-brand-ink">All right</span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={onRetake} variant="secondary">
            <RotateCcw aria-hidden className="size-4" />
            Take it again
          </Button>
          <Button href={hubHref}>
            Back to the topic
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} tabIndex={-1} className="scroll-mt-4 focus-visible:outline-none">
      <div className="flex items-center gap-3">
        <ProgressBar value={((index + (answered ? 1 : 0)) / order.length) * 100} label="Review progress" className="flex-1" />
        <p className="shrink-0 text-sm text-soft tabular-nums">
          Question {index + 1} of {order.length}
        </p>
      </div>
      <Card className="mt-4 border-none shadow-none">
        <QuestionCard
          key={question.id}
          question={question}
          mode="review"
          onFirstAnswer={(right) => right && setCorrect((set) => new Set(set).add(question.id))}
          onSolved={() => setAnswered(true)}
        />
      </Card>
      {answered && (
        <Button size="lg" className="mt-4" onClick={advance}>
          {last ? "See my score" : "Next question"}
          <ArrowRight aria-hidden className="size-5" />
        </Button>
      )}
    </div>
  );
}
