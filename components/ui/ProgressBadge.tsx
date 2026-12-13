"use client";

import { LIVE_TOPICS } from "@/data/curriculum";
import { lessonsFor } from "@/data/topics";
import { useHydrated } from "@/hooks/useHydrated";
import { topicProgress } from "@/lib/progress";
import { useProgress } from "@/store/progress";

/** How much of the open topics is done, beside the header's Progress link. Empty until then. */
export default function ProgressBadge() {
  const hydrated = useHydrated();
  const records = useProgress((s) => s.lessons);
  if (!hydrated) return null;
  const { completed, percent } = topicProgress(
    LIVE_TOPICS.flatMap((t) => lessonsFor(t.id)),
    records,
  );
  if (completed === 0) return null;
  return (
    <span className="ml-1 rounded-full bg-brand-light px-1.5 py-0.5 text-xs font-semibold text-brand-ink tabular-nums">
      {percent}%<span className="sr-only"> complete</span>
    </span>
  );
}
