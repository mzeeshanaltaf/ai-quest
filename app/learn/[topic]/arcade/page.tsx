import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Arcade, { ArcadeView, type ArcadeLevel } from "@/components/arcade/Arcade";
import Container from "@/components/ui/Container";
import { levelTagline, LIVE_TOPICS } from "@/data/curriculum";
import { GAME_TITLES } from "@/data/games";
import { arcadeHref, lessonHref, levelLessons } from "@/data/topics";
import { LEVELS } from "@/data/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return LIVE_TOPICS.map((t) => ({ topic: t.id }));
}

const liveTopic = (id: string) => LIVE_TOPICS.find((t) => t.id === id);

export async function generateMetadata({ params }: PageProps<"/learn/[topic]/arcade">): Promise<Metadata> {
  const topic = liveTopic((await params).topic);
  if (!topic) return {};
  return {
    title: `Arcade · ${topic.title}`,
    description: `Replay every ${topic.title} mini-game and beat your best score.`,
    alternates: { canonical: arcadeHref(topic.id) },
  };
}

export default async function ArcadePage({ params }: PageProps<"/learn/[topic]/arcade">) {
  const topic = liveTopic((await params).topic);
  if (!topic) notFound();

  // A level whose lessons aren't written yet has no games, so it is left out.
  const levels: ArcadeLevel[] = LEVELS.map((level) => ({
    id: level.id,
    tagline: levelTagline(topic, level.id),
    games: levelLessons(topic.id, level.id)
      .filter((l) => l.available)
      .map((l) => ({ gameId: l.gameId, title: GAME_TITLES[l.gameId], lessonTitle: l.title, lessonHref: lessonHref(l) })),
  })).filter((level) => level.games.length > 0);

  return (
    <Container className="py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/learn/${topic.id}`}
          className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-medium text-soft hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {topic.title}
        </Link>
        <h1 className="mt-3 text-[clamp(34px,5vw,52px)] leading-[1.05] font-semibold tracking-tight">Arcade</h1>
        <p className="mt-3 max-w-[68ch] text-lg leading-relaxed">
          Every mini-game in {topic.title}, ready to replay. Scores here count towards your bests.
        </p>
        <Suspense fallback={<ArcadeView topicId={topic.id} levels={levels} selected={null} />}>
          <Arcade topicId={topic.id} levels={levels} />
        </Suspense>
      </div>
    </Container>
  );
}
