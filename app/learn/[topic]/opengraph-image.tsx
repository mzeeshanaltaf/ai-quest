/** Card for a topic's hub, and by inheritance its reviews and arcade. */
import { notFound } from "next/navigation";
import { LIVE_TOPICS } from "@/data/curriculum";
import { lessonsFor } from "@/data/topics";
import { shareCard, SHARE_SIZE } from "@/lib/shareCard";

export const alt = "A topic on AI Quest";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return LIVE_TOPICS.map((t) => ({ topic: t.id }));
}

export default async function Image({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: topicId } = await params;
  const topic = LIVE_TOPICS.find((t) => t.id === topicId);
  if (!topic) notFound();
  return shareCard({
    eyebrow: "AI Developer path",
    title: topic.title,
    body: `${lessonsFor(topic.id).length} short lessons with animations, mini-games and quick checks.`,
  });
}
