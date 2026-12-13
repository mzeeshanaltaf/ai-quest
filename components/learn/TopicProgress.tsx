"use client";

import ProgressBar from "@/components/ui/ProgressBar";
import type { TopicId } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { completedInTopic, toProgress } from "@/lib/progress";
import { useProgress } from "@/store/progress";

/** A topic's lesson progress bar. Shows zero until the saved progress can be read. */
export default function TopicProgress({ topicId, title, total }: { topicId: TopicId; title: string; total: number }) {
  const hydrated = useHydrated();
  const completed = useProgress((s) => completedInTopic(s.lessons, topicId));
  const progress = toProgress(hydrated ? completed : 0, total);

  return (
    <div>
      <ProgressBar value={progress.percent} label={`${title} progress`} />
      <p className="mt-1.5 text-sm text-soft tabular-nums">
        {progress.completed} of {progress.total} lessons complete
      </p>
    </div>
  );
}
