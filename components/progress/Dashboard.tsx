"use client";

/** `/progress`: everything saved in this browser. Renders only once that can be read. */
import { ArrowRight, Gamepad2 } from "lucide-react";
import Link from "next/link";
import { formatScore } from "@/components/games/kit/types";
import { LessonStatusLabel } from "@/components/learn/HubStatus";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { LevelPill } from "@/components/ui/Pill";
import ProgressBar from "@/components/ui/ProgressBar";
import ProgressRing from "@/components/ui/ProgressRing";
import { LIVE_TOPICS, TOPICS } from "@/data/curriculum";
import { GAME_TITLES } from "@/data/games";
import { arcadeHref, lessonHref, lessonsFor } from "@/data/topics";
import { LEVELS, type LessonId, type TopicMeta } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { continueTarget, firstTryAccuracy, levelProgress, summarizeProgress, topicProgress } from "@/lib/progress";
import { LEVEL_COLORS } from "@/lib/palette";
import { useProgress } from "@/store/progress";
import DataControls from "./DataControls";
import MotionSetting from "./MotionSetting";

export default function Dashboard({ stepCounts }: { stepCounts: Record<LessonId, number> }) {
  const hydrated = useHydrated();
  const lessons = useProgress((s) => s.lessons);
  const reviews = useProgress((s) => s.reviews);
  const games = useProgress((s) => s.games);

  if (!hydrated) return <p className="mt-8 text-soft">Reading your progress…</p>;

  const { isEmpty } = summarizeProgress({ lessons, reviews, games });
  const path = topicProgress(
    LIVE_TOPICS.flatMap((t) => lessonsFor(t.id)),
    lessons,
  );

  return (
    <>
      {isEmpty ? (
        <Card className="mt-8 flex flex-col items-center border-dashed px-6 py-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">Nothing here yet</h2>
          <p className="mt-2 max-w-md leading-relaxed text-soft">
            Finish a step, play a game or take a review and it shows up here. If you have a progress file from before, import it
            below.
          </p>
          <Button href={`/learn/${LIVE_TOPICS[0].id}`} size="lg" className="mt-6">
            Start learning
            <ArrowRight aria-hidden className="size-5" />
          </Button>
        </Card>
      ) : (
        <>
          <Card className="mt-8 flex flex-wrap items-center gap-4 p-5">
            <ProgressRing value={path.percent} label="AI Developer path progress" size={84} stroke={9} />
            <div className="min-w-0 flex-1 basis-52">
              <h2 className="text-xl font-semibold tracking-tight">AI Developer path</h2>
              <p className="text-soft tabular-nums">
                {path.completed} of {path.total} lessons complete.{" "}
                {LIVE_TOPICS.length === TOPICS.length
                  ? `All ${TOPICS.length} topics are open.`
                  : `${LIVE_TOPICS.length} of ${TOPICS.length} topics ${LIVE_TOPICS.length === 1 ? "is" : "are"} open so far.`}
              </p>
            </div>
          </Card>
          {LIVE_TOPICS.map((topic) => (
            <TopicReport key={topic.id} topic={topic} stepCounts={stepCounts} />
          ))}
        </>
      )}
      <DataControls />
      <MotionSetting />
    </>
  );
}

function TopicReport({ topic, stepCounts }: { topic: TopicMeta; stepCounts: Record<LessonId, number> }) {
  const records = useProgress((s) => s.lessons);
  const lastLesson = useProgress((s) => s.lastLesson);
  const reviews = useProgress((s) => s.reviews);
  const games = useProgress((s) => s.games);

  const lessons = lessonsFor(topic.id);
  const progress = topicProgress(lessons, records);
  const target = lessons.find((l) => l.id === continueTarget(lessons, records, lastLesson));
  const started = lessons.some((l) => records[l.id]);

  return (
    <section aria-labelledby={`topic-${topic.id}`} className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1 basis-60">
          <h2 id={`topic-${topic.id}`} className="text-2xl font-semibold tracking-tight">
            {topic.title} <span className="text-soft tabular-nums">· {progress.percent}%</span>
          </h2>
          <ProgressBar value={progress.percent} label={`${topic.title} progress`} className="mt-2" />
          <p className="mt-1.5 text-sm text-soft tabular-nums">
            {progress.completed} of {progress.total} lessons complete
          </p>
        </div>
        <Button href={target ? lessonHref(target) : `/learn/${topic.id}`}>
          {target ? `${started ? "Continue" : "Start"}: ${target.title}` : "Back to the topic"}
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </Button>
      </div>

      <ul className="mt-5 grid gap-3 sm:grid-cols-3">
        {LEVELS.map((level) => {
          const inLevel = lessons.filter((l) => l.level === level.id);
          const done = levelProgress(lessons, records, level.id);
          const accuracy = firstTryAccuracy(inLevel, records);
          const review = reviews[`${topic.id}/${level.id}`];
          const written = inLevel.some((l) => l.available);
          return (
            <li key={level.id}>
              <Card className="h-full p-4">
                <LevelPill level={level.id} />
                <ProgressBar
                  value={done.percent}
                  label={`${level.label} progress`}
                  color={LEVEL_COLORS[level.id].dark}
                  className="mt-3"
                />
                <dl className="mt-3 flex flex-col gap-1 text-[15px]">
                  <Stat label="Lessons" value={`${done.completed} of ${done.total}`} />
                  <Stat label="Right first try" value={accuracy.percent === null ? "–" : `${accuracy.percent}%`} />
                  <Stat label="Best review" value={review ? `${review.best} of ${review.total}` : written ? "Not taken" : "–"} />
                </dl>
                {!written && <p className="mt-2 text-sm text-soft">Coming in a later update</p>}
              </Card>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-8 text-lg font-semibold">Lessons</h3>
      <ol className="mt-3 flex flex-col gap-2">
        {lessons.map((lesson) => {
          const body = (
            <>
              <span className="w-6 text-soft tabular-nums">{lesson.order}</span>
              <span className="min-w-0 flex-1 basis-40 font-semibold">{lesson.title}</span>
            </>
          );
          const row = "flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 rounded-control border px-4 py-2";
          return (
            <li key={lesson.id}>
              {lesson.available ? (
                <Link href={lessonHref(lesson)} className={`${row} border-line hover:border-line-strong hover:bg-mist`}>
                  {body}
                  <LessonStatusLabel lessonId={lesson.id} stepCount={stepCounts[lesson.id] ?? 0} />
                </Link>
              ) : (
                <div className={`${row} border-dashed border-line`}>
                  {body}
                  <span className="text-sm text-soft">Coming in a later update</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">Games</h3>
        <Link href={arcadeHref(topic.id)} className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">
          <Gamepad2 aria-hidden className="size-4" />
          Open the arcade
        </Link>
      </div>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {lessons
          .filter((l) => l.available)
          .map((lesson) => {
            const game = games[lesson.gameId];
            return (
              <li key={lesson.gameId}>
                <Link
                  href={arcadeHref(topic.id, lesson.gameId)}
                  className="flex h-full min-h-12 flex-wrap items-center justify-between gap-x-3 rounded-control border border-line px-4 py-2 hover:border-line-strong hover:bg-mist"
                >
                  <span className="font-semibold">{GAME_TITLES[lesson.gameId]}</span>
                  <span className="text-sm text-soft tabular-nums">
                    {game
                      ? `Best ${formatScore(game.best)}/${game.max} · ${game.plays} ${game.plays === 1 ? "play" : "plays"}`
                      : "Not played"}
                  </span>
                </Link>
              </li>
            );
          })}
      </ul>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-soft">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
