import { ArrowLeft, Construction } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SubtopicGroups from "@/components/learn/SubtopicGroups";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import { LevelPill } from "@/components/ui/Pill";
import { LIVE_TOPICS } from "@/data/curriculum";
import { LEVELS } from "@/data/types";

// Only live topics exist; every other topic ID is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LIVE_TOPICS.map((t) => ({ topic: t.id }));
}

const liveTopic = (id: string) => LIVE_TOPICS.find((t) => t.id === id);

export async function generateMetadata({ params }: PageProps<"/learn/[topic]">): Promise<Metadata> {
  const topic = liveTopic((await params).topic);
  if (!topic) return {};
  return { title: topic.title, description: topic.summary, alternates: { canonical: `/learn/${topic.id}` } };
}

/** Placeholder hub: Phase 2 replaces the "on the way" card with levels, lessons and progress. */
export default async function TopicPage({ params }: PageProps<"/learn/[topic]">) {
  const topic = liveTopic((await params).topic);
  if (!topic) notFound();

  return (
    <Container className="py-8 sm:py-12">
      <Link href="/learn" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-medium text-soft hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" />
        AI Developer path
      </Link>
      <header className="mt-3">
        <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05] font-semibold tracking-tight">{topic.title}</h1>
        <p className="mt-2 font-mono text-xs text-soft">
          {topic.islandName}
          {topic.duration && ` · ${topic.duration}`}
          {topic.tools && ` · ${topic.tools.join(", ")}`}
        </p>
        <p className="mt-4 max-w-[68ch] text-lg leading-relaxed">{topic.summary}</p>
      </header>

      <Card className="mt-8 border-dashed p-5 sm:p-7">
        <h2 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
          <Construction aria-hidden className="size-6 text-intermediate-ink" />
          Lessons are on the way
        </h2>
        <p className="mt-2 max-w-[60ch] leading-relaxed text-soft">
          This topic is being built in three levels. Come back soon to play through them.
        </p>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {LEVELS.map((level) => (
            <li key={level.id} className="rounded-control border border-line p-4">
              <LevelPill level={level.id} />
              <p className="mt-2.5 leading-snug font-semibold">{level.tagline}</p>
            </li>
          ))}
        </ul>
      </Card>

      <section aria-labelledby="covers" className="mt-10">
        <h2 id="covers" className="mb-4 text-2xl font-semibold tracking-tight">
          What you&apos;ll cover
        </h2>
        <SubtopicGroups groups={topic.groups} />
      </section>
    </Container>
  );
}
