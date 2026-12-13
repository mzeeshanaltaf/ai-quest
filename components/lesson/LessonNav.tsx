import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { lessonHref } from "@/data/topics";
import type { LessonMeta, TopicMeta } from "@/data/types";

const CARD = "flex min-h-16 flex-col justify-center rounded-card border border-line px-4 py-3 hover:border-line-strong hover:bg-mist";

export default function LessonNav({ topic, previous, next }: { topic: TopicMeta; previous?: LessonMeta; next?: LessonMeta }) {
  return (
    <nav aria-label="Lessons" className="mt-10 border-t border-line pt-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {previous ? (
          <Link href={lessonHref(previous)} className={CARD}>
            <span className="flex items-center gap-1.5 text-sm text-soft">
              <ArrowLeft aria-hidden className="size-4" />
              Previous
            </span>
            <span className="font-semibold">{previous.title}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link href={lessonHref(next)} className={`${CARD} sm:items-end sm:text-right`}>
            <span className="flex items-center gap-1.5 text-sm text-soft">
              Next
              <ArrowRight aria-hidden className="size-4" />
            </span>
            <span className="font-semibold">{next.title}</span>
          </Link>
        )}
      </div>
      <Link href={`/learn/${topic.id}`} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded text-sm font-medium text-soft hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" />
        All {topic.title} lessons
      </Link>
    </nav>
  );
}
