import { notFound } from "next/navigation";
import { LIVE_TOPICS } from "@/data/curriculum";
import { findLesson, lessonsFor } from "@/data/topics";
import { LEVELS } from "@/data/types";
import { LEVEL_COLORS } from "@/lib/palette";
import { shareCard, SHARE_SIZE } from "@/lib/shareCard";

export const alt = "A lesson on AI Quest";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return LIVE_TOPICS.flatMap((topic) =>
    lessonsFor(topic.id)
      .filter((l) => l.available)
      .map((l) => ({ topic: topic.id, level: l.level, lesson: l.slug })),
  );
}

export default async function Image({ params }: { params: Promise<{ topic: string; level: string; lesson: string }> }) {
  const { topic: topicId, level: levelId, lesson: slug } = await params;
  const topic = LIVE_TOPICS.find((t) => t.id === topicId);
  const lesson = findLesson(topicId, levelId, slug);
  const level = LEVELS.find((l) => l.id === levelId);
  if (!topic || !lesson || !level) notFound();
  const colors = LEVEL_COLORS[level.id];
  return shareCard({
    eyebrow: `${topic.title} · ${level.label}`,
    title: lesson.title,
    body: lesson.summary,
    accent: colors.base,
    accentInk: colors.ink,
  });
}
