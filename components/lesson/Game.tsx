"use client";

import GameShell from "@/components/games/kit/GameShell";
import { GAMES } from "@/components/games/registry";
import type { GameId } from "@/data/types";
import { useLesson, useStep } from "./context";

/** A lesson's game. Loaded only once its step is on screen. */
export default function Game({ id }: { id: GameId }) {
  const { resolve } = useLesson();
  const { index, revealed } = useStep();
  const game = GAMES[id];
  if (!game) throw new Error(`Unknown game "${id}"`);
  if (!revealed) return null;
  return (
    <GameShell
      gameId={id}
      game={game}
      mode="lesson"
      onFinished={() => resolve(index)}
    />
  );
}
