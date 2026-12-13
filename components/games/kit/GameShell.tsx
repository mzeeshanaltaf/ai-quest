"use client";

import { ArrowRight, Gamepad2, RotateCcw, Trophy } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { GAME_TITLES } from "@/data/games";
import type { GameId } from "@/data/types";
import { useHydrated } from "@/hooks/useHydrated";
import { useKeepFocus } from "@/hooks/useKeepFocus";
import { announce } from "@/lib/announce";
import { useProgress } from "@/store/progress";
import { formatScore, type GameDefinition, type GameProps, type GameResult } from "./types";

/** Intro, how to play, the game, then the result and best score. Every game runs inside it. */
export default function GameShell({
  gameId,
  game,
  mode,
  onFinished,
  onContinue,
}: {
  gameId: GameId;
  game: GameDefinition;
  mode: GameProps["mode"];
  /** The game was played to the end. */
  onFinished?: () => void;
  /** Lesson mode: what the result screen's Continue does. */
  onContinue?: () => void;
}) {
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<"intro" | "playing" | "result">("intro");
  const [result, setResult] = useState<(GameResult & { newBest: boolean }) | null>(null);
  const hydrated = useHydrated();
  const saved = useProgress((s) => s.games[gameId]);
  const rootRef = useRef<HTMLDivElement>(null);
  const keepFocus = useKeepFocus<HTMLDivElement>();
  // One level below the heading above it: a lesson step, or the arcade page.
  const Heading = mode === "lesson" ? "h3" : "h2";
  const title = GAME_TITLES[gameId];
  const { Component, AfterPlay } = game;

  const complete = useCallback(
    ({ score, max }: GameResult) => {
      const { games, recordGame } = useProgress.getState();
      const previous = games[gameId];
      recordGame(gameId, score, max);
      setResult({ score, max, newBest: previous !== undefined && previous.max === max && score > previous.best });
      setPhase("result");
      announce(`${title} finished. Score ${formatScore(score)} of ${max}.`);
      onFinished?.();
    },
    [gameId, onFinished, title],
  );

  const start = () => {
    setRun((n) => n + 1);
    setPhase("playing");
  };

  // Keep keyboard focus inside the game when a screen replaces the button that was pressed.
  useEffect(() => {
    if (phase !== "intro") rootRef.current?.focus({ preventScroll: true });
  }, [phase, run]);

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      className="rounded-card border-2 border-intermediate bg-white p-4 shadow-soft focus-visible:outline-none sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading className="flex items-center gap-2 text-lg font-semibold">
          <Gamepad2 aria-hidden className="size-5 text-intermediate-ink" />
          {title}
        </Heading>
        {hydrated && saved && (
          <p className="text-sm text-soft tabular-nums">
            Best: {formatScore(saved.best)}/{saved.max}
          </p>
        )}
      </div>

      {phase === "intro" && (
        <div className="mt-3">
          <p>{game.intro}</p>
          <ul className="mt-2 list-disc pl-5 text-base text-soft">
            {game.howTo.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <Button size="lg" className="mt-4" onClick={start}>
            Start the game
          </Button>
        </div>
      )}

      {phase === "playing" && (
        <div ref={keepFocus} tabIndex={-1} className="mt-4 focus-visible:outline-none">
          <Component key={run} mode={mode} onComplete={complete} />
        </div>
      )}

      {phase === "result" && result && (
        <div className="mt-4">
          <div className="rounded-card bg-intermediate-light/50 px-4 py-6 text-center motion-safe:animate-rise">
            <Trophy aria-hidden className="mx-auto size-8 text-intermediate-ink" />
            <p className="mt-2 text-4xl font-semibold tabular-nums">
              {formatScore(result.score)} / {result.max}
            </p>
            <p className="mt-1 text-soft">
              {result.newBest
                ? "A new best score!"
                : saved
                  ? `Your best is ${formatScore(saved.best)} of ${saved.max}.`
                  : "Score saved."}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={start}>
              <RotateCcw aria-hidden className="size-4" />
              Play again
            </Button>
            {mode === "lesson" && onContinue && (
              <Button onClick={onContinue}>
                Continue the lesson
                <ArrowRight aria-hidden className="size-4" />
              </Button>
            )}
          </div>
          {AfterPlay && (
            <div className="mt-6 border-t border-line pt-4">
              <AfterPlay />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
