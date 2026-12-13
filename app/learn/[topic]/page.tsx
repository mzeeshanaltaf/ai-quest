import { ArrowLeft, ArrowRight, Clock, Gamepad2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HubContinue, LessonStatusLabel, ReviewBest } from "@/components/learn/HubStatus";
import TopicComplete from "@/components/learn/TopicComplete";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import PathfinderLink from "@/components/ui/PathfinderLink";
import { LevelPill } from "@/components/ui/Pill";
import { levelTagline, LIVE_TOPICS, TOPICS } from "@/data/curriculum";
import { GAME_TITLES } from "@/data/games";
import { arcadeHref, lessonHref, levelLessons, reviewHref } from "@/data/topics";
import { loadLesson, REVIEWS } from "@/data/topics/loaders";
import { LEVELS, type LessonMeta, type TopicId } from "@/data/types";
import { LEVEL_COLORS } from "@/lib/palette";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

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

async function stepCount(topicId: TopicId, lesson: LessonMeta) {
  return lesson.available ? (await loadLesson(topicId, lesson.level, lesson.slug)).steps.length : 0;
}

export default async function TopicPage({ params }: PageProps<"/learn/[topic]">) {
  const topic = liveTopic((await params).topic);
  if (!topic) notFound();
  const upNext = TOPICS[TOPICS.findIndex((t) => t.id === topic.id) + 1];

  const levels = await Promise.all(
    LEVELS.map(async (level) => ({
      ...level,
      questions: REVIEWS[topic.id]?.[level.id],
      lessons: await Promise.all(
        levelLessons(topic.id, level.id).map(async (lesson) => ({ ...lesson, steps: await stepCount(topic.id, lesson) })),
      ),
    })),
  );

  const course = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: topic.title,
    description: topic.summary,
    url: `${SITE_URL}/learn/${topic.id}`,
    isAccessibleForFree: true,
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <Container className="py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(course).replace(/</g, "\\u003c") }} />
      <Link href="/learn"className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-medium text-soft hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" />
        AI Developer path
      </Link>
      <header className="mt-3">
        <h1 className="text-[clamp(34px,5vw,52px)] leading-[1.05] font-semibold tracking-tight">{topic.title}</h1>
        <p className="mt-2 font-mono text-xs text-soft">{[topic.duration, topic.tools?.join(", ")].filter(Boolean).join(" · ")}</p>
        <p className="mt-4 max-w-[68ch] text-lg leading-relaxed">{topic.summary}</p>
        <PathfinderLink islandName={topic.islandName} />
      </header>

      <Card className="mt-6 p-5">
        <HubContinue topicId={topic.id} reviewLevels={levels.filter((l) => l.questions).map((l) => l.id)} />
      </Card>

      <TopicComplete
        topicId={topic.id}
        title={topic.title}
        upNext={upNext && { title: upNext.title, href: upNext.status === "live" ? `/learn/${upNext.id}` : null }}
      />

      {levels.map((level) => {
        const colors = LEVEL_COLORS[level.id];
        return (
          <section key={level.id} aria-labelledby={`level-${level.id}`} className="mt-12">
            <LevelPill level={level.id} />
            <h2 id={`level-${level.id}`} className="mt-3 text-[clamp(24px,3vw,32px)] leading-tight font-semibold tracking-tight">
              {levelTagline(topic, level.id)}
            </h2>
            <ol className="mt-5 flex flex-col gap-3">
              {level.lessons.map((lesson) => {
                const body = (
                  <>
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full font-semibold tabular-nums"
                      style={{ background: colors.light, color: colors.ink }}
                    >
                      {lesson.order}
                    </span>
                    <span className="min-w-0 flex-1 basis-56">
                      <span className="block text-lg leading-snug font-semibold">{lesson.title}</span>
                      <span className="block text-[15px] leading-relaxed text-soft">{lesson.summary}</span>
                      {lesson.available && (
                        <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-soft">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock aria-hidden className="size-3.5" />
                            {lesson.minutes} min
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Gamepad2 aria-hidden className="size-3.5" />
                            {GAME_TITLES[lesson.gameId]}
                          </span>
                        </span>
                      )}
                    </span>
                  </>
                );
                return (
                  <li key={lesson.id}>
                    {lesson.available ? (
                      <Link
                        href={lessonHref(lesson)}
                        className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-white p-4 shadow-soft transition-colors hover:border-line-strong hover:bg-mist/60"
                      >
                        {body}
                        <LessonStatusLabel lessonId={lesson.id} stepCount={lesson.steps} />
                      </Link>
                    ) : (
                      <div className="flex flex-wrap items-center gap-4 rounded-card border border-dashed border-line p-4">
                        {body}
                        <span className="text-sm text-soft">Coming in a later update</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>

            {level.questions ? (
              <Card className="mt-3 flex flex-wrap items-center justify-between gap-4 p-4" style={{ borderColor: colors.base }}>
                <div>
                  <h3 className="text-lg font-semibold">{level.label} review</h3>
                  <p className="text-[15px] text-soft">
                    {level.questions.length} questions. Recommended after the {level.lessons.length} lessons.
                  </p>
                  <ReviewBest reviewId={`${topic.id}/${level.id}`} />
                </div>
                <Button href={reviewHref(topic.id, level.id)} variant="secondary">
                  Take the review
                  <ArrowRight aria-hidden className="size-4" />
                </Button>
              </Card>
            ) : (
              <p className="mt-3 rounded-card border border-dashed border-line p-4 text-[15px] text-soft">
                The {level.label} review arrives with its lessons.
              </p>
            )}
          </section>
        );
      })}

      <Card className="mt-12 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-xl font-semibold tracking-tight">Arcade</h2>
          <p className="text-[15px] text-soft">Replay any mini-game and try to beat your best score.</p>
        </div>
        <Button href={arcadeHref(topic.id)} variant="secondary">
          <Gamepad2 aria-hidden className="size-4" />
          Open the arcade
        </Button>
      </Card>
    </Container>
  );
}
