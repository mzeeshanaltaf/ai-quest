import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LessonHeader from "@/components/lesson/LessonHeader";
import LessonNav from "@/components/lesson/LessonNav";
import LessonPlayer, { type NextUp } from "@/components/lesson/LessonPlayer";
import LessonVideo from "@/components/lesson/LessonVideo";
import Container from "@/components/ui/Container";
import { LIVE_TOPICS } from "@/data/curriculum";
import { findLesson, lessonHref, lessonsFor, reviewHref } from "@/data/topics";
import { loadLesson, REVIEWS } from "@/data/topics/loaders";
import { LEVELS } from "@/data/types";
import { videoFor } from "@/data/videos";

// Only written lessons exist; everything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LIVE_TOPICS.flatMap((topic) =>
    lessonsFor(topic.id)
      .filter((l) => l.available)
      .map((l) => ({ topic: topic.id, level: l.level, lesson: l.slug })),
  );
}

type Props = PageProps<"/learn/[topic]/[level]/[lesson]">;

async function resolve(params: Props["params"]) {
  const { topic: topicId, level, lesson: slug } = await params;
  const topic = LIVE_TOPICS.find((t) => t.id === topicId);
  const lesson = findLesson(topicId, level, slug);
  return topic && lesson?.available ? { topic, lesson } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  const { topic, lesson } = found;
  return {
    title: `${lesson.title} · ${topic.title}`,
    description: lesson.summary,
    alternates: { canonical: lessonHref(lesson) },
  };
}

export default async function LessonPage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { topic, lesson } = found;

  const { default: Content, steps } = await loadLesson(topic.id, lesson.level, lesson.slug);

  const video = videoFor(lesson.id);

  const available = lessonsFor(topic.id).filter((l) => l.available);
  const position = available.findIndex((l) => l.id === lesson.id);
  const previous = available[position - 1];
  const following = available[position + 1];

  // Finishing a level points at its review; otherwise at the next lesson.
  const level = LEVELS.find((l) => l.id === lesson.level)!;
  const lastOfLevel = following?.level !== lesson.level;
  const next: NextUp =
    lastOfLevel && REVIEWS[topic.id]?.[lesson.level]
      ? { href: reviewHref(topic.id, lesson.level), label: `Take the ${level.label} review` }
      : following
        ? { href: lessonHref(following), label: `Next: ${following.title}` }
        : { href: `/learn/${topic.id}`, label: "Back to the topic" };

  return (
    <Container className="py-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/learn/${topic.id}`}
          className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-medium text-soft hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {topic.title}
        </Link>
        <div className="mt-2 mb-4">
          <LessonHeader topic={topic} lesson={lesson} />
        </div>
        {/* The keys reset the video and the player when moving between lessons. */}
        {video && (
          <div className="mb-4">
            <LessonVideo key={`video-${lesson.id}`} lessonId={lesson.id} title={lesson.title} video={video} />
          </div>
        )}
        <LessonPlayer key={lesson.id} lessonId={lesson.id} steps={steps} next={next}>
          <Content />
        </LessonPlayer>
        <LessonNav topic={topic} previous={previous} next={following} />
      </div>
    </Container>
  );
}
