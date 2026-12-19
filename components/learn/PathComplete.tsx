"use client";

/**
 * The end of the AI Developer path: what the last topic's "Topic complete" card says instead of
 * naming a next topic, and the quiet card `/learn` shows once all seven topics are done.
 */
import { ArrowUpRight, Flag } from "lucide-react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import { LIVE_TOPICS, TOPICS } from "@/data/curriculum";
import { lessonsFor } from "@/data/topics";
import { useHydrated } from "@/hooks/useHydrated";
import { isComplete, topicProgress } from "@/lib/progress";
import { PATHFINDER_URL } from "@/lib/seo";
import { useProgress } from "@/store/progress";

const link = "inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4";

/** The topics of the path with lessons still to finish. `null` until progress has loaded. */
function useUnfinishedTopics() {
  const hydrated = useHydrated();
  const records = useProgress((s) => s.lessons);
  if (!hydrated) return null;
  return LIVE_TOPICS.filter((t) => !isComplete(topicProgress(lessonsFor(t.id), records)));
}

/** True only when every topic of the path is written and finished. */
const pathDone = (unfinished: readonly unknown[]) => unfinished.length === 0 && LIVE_TOPICS.length === TOPICS.length;

function Elsewhere({ learn }: { learn?: boolean }) {
  return (
    <p className="mt-2 flex flex-wrap gap-x-5">
      {learn && (
        <Link href="/learn" className={link}>
          The whole path
        </Link>
      )}
      <Link href="/progress" className={link}>
        Your progress
      </Link>
      <a href={PATHFINDER_URL} target="_blank" rel="noopener" className={link}>
        Other paths on Pathfinder
        <ArrowUpRight aria-hidden className="size-4" />
      </a>
    </p>
  );
}

/** Inside the last topic's "Topic complete" card. */
export function EndOfPath() {
  const unfinished = useUnfinishedTopics();
  if (!unfinished) return null;
  if (pathDone(unfinished)) {
    return (
      <div className="mt-4">
        <p className="flex items-center gap-2 text-lg font-semibold">
          <Flag aria-hidden className="size-5 text-brand-ink" />
          The AI Developer path is complete
        </p>
        <p>All {TOPICS.length} topics, from your first token to watching a product in production.</p>
        <Elsewhere learn />
      </div>
    );
  }
  return (
    <div className="mt-4">
      <p className="font-semibold">That was the last topic of the AI Developer path.</p>
      <p className="mt-1">Still to finish:</p>
      <ul className="flex flex-wrap gap-x-5">
        {unfinished.map((t) => (
          <li key={t.id}>
            <Link href={`/learn/${t.id}`} className={link}>
              {t.title}
            </Link>
          </li>
        ))}
      </ul>
      <Elsewhere learn />
    </div>
  );
}

/** On `/learn`, once everything is done. Nothing otherwise. */
export default function PathComplete() {
  const unfinished = useUnfinishedTopics();
  if (!unfinished || !pathDone(unfinished)) return null;
  return (
    <Card className="mt-6 border-brand-dark bg-brand-light/30 p-5 sm:p-7">
      <h2 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
        <Flag aria-hidden className="size-6 text-brand-ink" />
        Path complete
      </h2>
      <p className="mt-1">You finished all {TOPICS.length} topics of the AI Developer path. Every lesson and game stays open.</p>
      <Elsewhere />
    </Card>
  );
}
