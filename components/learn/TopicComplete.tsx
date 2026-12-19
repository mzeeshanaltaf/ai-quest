"use client";

/** Shown on the topic hub once every lesson is complete. The path's last topic has no "Up next". */
import { motion } from "motion/react";
import { Trophy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Card from "@/components/ui/Card";
import { EndOfPath } from "./PathComplete";
import { lessonsFor, levelLessons } from "@/data/topics";
import { LEVELS, type TopicId } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";
import { firstTryAccuracy, isComplete, topicProgress } from "@/lib/progress";
import { tint } from "@/lib/palette";
import { useProgress } from "@/store/progress";

export default function TopicComplete({
  topicId,
  title,
  upNext,
}: {
  topicId: TopicId;
  title: string;
  /** `href` is null while that topic is still to come. Left out for the last topic of the path. */
  upNext?: { title: string; href: string | null };
}) {
  const hydrated = useHydrated();
  const records = useProgress((s) => s.lessons);
  const lessons = lessonsFor(topicId);

  if (!hydrated || !isComplete(topicProgress(lessons, records))) return null;
  const overall = firstTryAccuracy(lessons, records);

  return (
    <Card className="relative mt-6 overflow-hidden border-brand-dark bg-brand-light/30 p-5 sm:p-7">
      <Confetti />
      <h2 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
        <Trophy aria-hidden className="size-6 text-brand-ink" />
        Topic complete
      </h2>
      <p className="mt-1 text-lg">
        You finished all {lessons.length} lessons of {title}.
      </p>
      {overall.percent !== null && (
        <>
          <p className="mt-3">
            Right on the first try:{" "}
            <strong className="font-semibold tabular-nums">
              {overall.correct} of {overall.total} checks ({overall.percent}%)
            </strong>
          </p>
          <ul className="mt-1 flex flex-wrap gap-x-5 text-[15px] text-soft tabular-nums">
            {LEVELS.map((level) => {
              const { percent } = firstTryAccuracy(levelLessons(topicId, level.id), records);
              return (
                <li key={level.id}>
                  {level.label}: {percent === null ? "–" : `${percent}%`}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!upNext ? (
        <EndOfPath />
      ) : (
        <p className="mt-4 font-semibold">
          Up next:{" "}
          {upNext.href ? (
            <Link href={upNext.href} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {upNext.title}
            </Link>
          ) : (
            <>
              {upNext.title}
              <span className="font-normal text-soft"> (coming soon)</span>
            </>
          )}
        </p>
      )}
    </Card>
  );
}

const PIECES = 24;

/** One light burst from the top of the card. Nothing with reduced motion. */
function Confetti() {
  const still = useReducedMotionPref();
  const [done, setDone] = useState(false);
  if (still || done) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: PIECES }, (_, i) => {
        const x = (i / (PIECES - 1) - 0.5) * 560;
        const lift = 20 + ((i * 37) % 60);
        return (
          <motion.span
            key={i}
            className="absolute top-8 left-1/2 block h-2.5 w-1.5 rounded-sm"
            style={{ background: tint(i).dark }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x, y: [0, -lift, 130 + ((i * 53) % 90)], opacity: [1, 1, 0], rotate: (i % 2 ? 1 : -1) * 280 }}
            transition={{ duration: 1.6, delay: (i % 5) * 0.05, ease: "easeOut" }}
            onAnimationComplete={i === PIECES - 1 ? () => setDone(true) : undefined}
          />
        );
      })}
    </span>
  );
}
