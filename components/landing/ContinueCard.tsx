"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ProgressBar from "@/components/ui/ProgressBar";
import { LIVE_TOPICS } from "@/data/curriculum";
import { lessonHref, lessonsFor } from "@/data/topics";
import { useHydrated } from "@/hooks/useHydrated";
import { continueTarget, isComplete, topicProgress } from "@/lib/progress";
import { useProgress } from "@/store/progress";

/** "Continue where you left off". Renders nothing until there is saved progress. */
export default function ContinueCard() {
  const hydrated = useHydrated();
  const records = useProgress((s) => s.lessons);
  const lastLesson = useProgress((s) => s.lastLesson);

  if (!hydrated || Object.keys(records).length === 0) return null;

  const topic = LIVE_TOPICS.find((t) => lastLesson?.startsWith(`${t.id}/`)) ?? LIVE_TOPICS[0];
  const lessons = lessonsFor(topic.id);
  const progress = topicProgress(lessons, records);
  const targetId = continueTarget(lessons, records, lastLesson);
  const target = lessons.find((l) => l.id === targetId);

  return (
    <Link
      href={target ? lessonHref(target) : `/learn/${topic.id}`}
      className="group mt-6 flex max-w-md items-center gap-4 rounded-card border border-brand-dark/40 bg-brand-light/40 p-4 transition-colors hover:border-brand-dark motion-safe:animate-rise"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-brand-ink">
          {/* No target and not complete: every written lesson is done, with more to come. */}
          {target ? "Continue where you left off" : isComplete(progress) ? "Topic complete" : "All caught up for now"}
        </span>
        <span className="block font-semibold">{target ? target.title : topic.title}</span>
        <ProgressBar value={progress.percent} label={`${topic.title} progress`} className="mt-2" />
        <span className="mt-1.5 block text-sm text-soft tabular-nums">
          {progress.completed} of {progress.total} lessons complete
        </span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform motion-safe:group-hover:translate-x-1" />
    </Link>
  );
}
