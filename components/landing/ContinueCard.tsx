"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ProgressBar from "@/components/ui/ProgressBar";
import { LIVE_TOPICS } from "@/data/curriculum";
import { useHydrated } from "@/hooks/useHydrated";
import { completedInTopic, toProgress } from "@/lib/progress";
import { useProgress } from "@/store/progress";

/** "Continue where you left off". Renders nothing until there is saved progress. */
export default function ContinueCard() {
  const hydrated = useHydrated();
  const lessons = useProgress((s) => s.lessons);
  const lastLesson = useProgress((s) => s.lastLesson);

  if (!hydrated || Object.keys(lessons).length === 0) return null;

  const topic = LIVE_TOPICS.find((t) => lastLesson?.startsWith(`${t.id}/`)) ?? LIVE_TOPICS[0];
  const progress = toProgress(completedInTopic(lessons, topic.id), topic.lessonCount ?? 0);

  return (
    <Link
      href={`/learn/${topic.id}`}
      className="group mt-6 flex max-w-md items-center gap-4 rounded-card border border-brand-dark/40 bg-brand-light/40 p-4 transition-colors hover:border-brand-dark motion-safe:animate-rise"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-brand-ink">Continue where you left off</span>
        <span className="block font-semibold">{topic.title}</span>
        <ProgressBar value={progress.percent} label={`${topic.title} progress`} className="mt-2" />
        <span className="mt-1.5 block text-sm text-soft tabular-nums">
          {progress.completed} of {progress.total} lessons complete
        </span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform motion-safe:group-hover:translate-x-1" />
    </Link>
  );
}
