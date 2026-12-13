"use client";

import ProgressBar from "@/components/ui/ProgressBar";
import { lessonsFor } from "@/data/topics";
import type { TopicId } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { topicProgress } from "@/lib/progress";
import { useProgress } from "@/store/progress";

/** A topic's lesson progress bar. Shows zero until the saved progress can be read. */
export default function TopicProgress({ topicId, title }: { topicId: TopicId; title: string }) {
  const hydrated = useHydrated();
  const lessons = useProgress((s) => s.lessons);
  const progress = topicProgress(lessonsFor(topicId), hydrated ? lessons : {});

  return (
    <div>
      <ProgressBar value={progress.percent} label={`${title} progress`} />
      <p className="mt-1.5 text-sm text-soft tabular-nums">
        {progress.completed} of {progress.total} lessons complete · {progress.percent}%
      </p>
    </div>
  );
}
