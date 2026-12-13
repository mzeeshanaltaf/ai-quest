import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LevelReview from "@/components/review/LevelReview";
import Container from "@/components/ui/Container";
import { LevelPill } from "@/components/ui/Pill";
import { LIVE_TOPICS } from "@/data/curriculum";
import { lessonHref, levelLessons, reviewHref } from "@/data/topics";
import { REVIEWS } from "@/data/topics/loaders";
import { LEVELS } from "@/data/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return LIVE_TOPICS.flatMap((topic) =>
    LEVELS.filter((level) => REVIEWS[topic.id]?.[level.id]).map((level) => ({ topic: topic.id, level: level.id })),
  );
}

type Props = PageProps<"/learn/[topic]/[level]/review">;

async function resolve(params: Props["params"]) {
  const { topic: topicId, level: levelId } = await params;
  const topic = LIVE_TOPICS.find((t) => t.id === topicId);
  const level = LEVELS.find((l) => l.id === levelId);
  const questions = level && REVIEWS[topicId]?.[level.id];
  return topic && level && questions ? { topic, level, questions } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  const { topic, level, questions } = found;
  return {
    title: `${level.label} review · ${topic.title}`,
    description: `${questions.length} questions to check what you learned in ${topic.title}, ${level.label}.`,
    alternates: { canonical: reviewHref(topic.id, level.id) },
  };
}

export default async function ReviewPage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { topic, level, questions } = found;
  const lessons = levelLessons(topic.id, level.id).map((l) => ({ slug: l.slug, title: l.title, href: lessonHref(l) }));

  return (
    <Container className="py-6 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/learn/${topic.id}`}
          className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-medium text-soft hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {topic.title}
        </Link>
        <header className="mt-2 mb-6">
          <LevelPill level={level.id} />
          <h1 className="mt-3 text-[clamp(30px,5vw,44px)] leading-[1.08] font-semibold tracking-tight">{level.label} review</h1>
          <p className="mt-2 text-lg text-soft">
            {questions.length} questions, one try each. It never locks anything.
          </p>
        </header>
        <LevelReview
          reviewId={`${topic.id}/${level.id}`}
          questions={questions}
          lessons={lessons}
          hubHref={`/learn/${topic.id}`}
        />
      </div>
    </Container>
  );
}
