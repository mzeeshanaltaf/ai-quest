"use client";

import { ArrowLeft, BookOpen, Gamepad2, Play } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import GameShell from "@/components/games/kit/GameShell";
import { formatScore } from "@/components/games/kit/types";
import { useFocusOnChange } from "@/components/games/kit/useFocusOnChange";
import { GAMES } from "@/components/games/registry";
import Button from "@/components/ui/Button";
import { LevelPill } from "@/components/ui/Pill";
import { arcadeHref } from "@/data/topics";
import type { GameId, LevelId, TopicId } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { useProgress } from "@/store/progress";

export interface ArcadeGame {
  gameId: GameId;
  title: string;
  lessonTitle: string;
  lessonHref: string;
}

export interface ArcadeLevel {
  id: LevelId;
  tagline: string;
  games: ArcadeGame[];
}

/** The open game comes from `?game=`, so a game can be linked to and Back closes it. */
export default function Arcade({ topicId, levels }: { topicId: TopicId; levels: ArcadeLevel[] }) {
  return <ArcadeView topicId={topicId} levels={levels} selected={useSearchParams().get("game")} />;
}

export function ArcadeView({ topicId, levels, selected }: { topicId: TopicId; levels: ArcadeLevel[]; selected: string | null }) {
  const game = levels.flatMap((l) => l.games).find((g) => g.gameId === selected);
  const top = useFocusOnChange<HTMLDivElement>(game?.gameId ?? null);

  return (
    <div ref={top} tabIndex={-1} className="mt-6 scroll-mt-4 focus-visible:outline-none">
      {game ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button href={arcadeHref(topicId)} variant="secondary">
              <ArrowLeft aria-hidden className="size-4" />
              All games
            </Button>
            <Button href={game.lessonHref} variant="ghost" className="text-left">
              <BookOpen aria-hidden className="size-4 shrink-0" />
              Learn the concept: {game.lessonTitle}
            </Button>
          </div>
          <div className="mt-4">
            <GameShell key={game.gameId} gameId={game.gameId} game={GAMES[game.gameId]} mode="arcade" />
          </div>
        </>
      ) : (
        levels.map((level) => (
          <section key={level.id} aria-labelledby={`arcade-${level.id}`} className="mt-10 first:mt-0">
            <LevelPill level={level.id} />
            <h2 id={`arcade-${level.id}`} className="mt-3 text-2xl font-semibold tracking-tight">
              {level.tagline}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {level.games.map((g) => (
                <li key={g.gameId}>
                  <Link
                    href={arcadeHref(topicId, g.gameId)}
                    className="flex h-full flex-col gap-2 rounded-card border border-line bg-white p-4 shadow-soft transition-colors hover:border-line-strong hover:bg-mist/60"
                  >
                    <span className="flex items-center gap-2 text-lg leading-snug font-semibold">
                      <Gamepad2 aria-hidden className="size-5 shrink-0 text-intermediate-ink" />
                      {g.title}
                    </span>
                    <span className="flex-1 text-[15px] leading-relaxed text-soft">{GAMES[g.gameId].intro}</span>
                    <span className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <Best gameId={g.gameId} />
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Play aria-hidden className="size-4" />
                        Play
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

function Best({ gameId }: { gameId: GameId }) {
  const hydrated = useHydrated();
  const saved = useProgress((s) => s.games[gameId]);
  return (
    <span className="text-soft tabular-nums">
      {hydrated && saved ? `Best: ${formatScore(saved.best)}/${saved.max}` : "Not played yet"}
    </span>
  );
}
