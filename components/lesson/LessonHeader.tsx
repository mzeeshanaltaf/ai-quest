import { Clock } from "lucide-react";
import PathfinderLink from "@/components/ui/PathfinderLink";
import Pill, { LevelPill } from "@/components/ui/Pill";
import type { LessonMeta, TopicMeta } from "@/data/types";

export default function LessonHeader({ topic, lesson }: { topic: TopicMeta; lesson: LessonMeta }) {
  return (
    <header>
      <div className="flex flex-wrap items-center gap-2">
        <LevelPill level={lesson.level} />
        <span className="inline-flex items-center gap-1.5 text-sm text-soft">
          <Clock aria-hidden className="size-4" />
          {lesson.minutes} min
        </span>
        {lesson.roadmapTopics.map((name) => (
          <Pill key={name}>{name}</Pill>
        ))}
      </div>
      <h1 className="mt-3 text-[clamp(30px,5vw,46px)] leading-[1.08] font-semibold tracking-tight text-balance">
        {lesson.title}
      </h1>
      <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-soft">{lesson.summary}</p>
      <PathfinderLink islandName={topic.islandName} />
    </header>
  );
}
