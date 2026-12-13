import type { ComponentType } from "react";

export interface GameResult {
  score: number;
  max: number;
}

export interface GameProps {
  onComplete: (result: GameResult) => void;
  mode: "lesson" | "arcade";
}

export interface GameDefinition {
  /** One or two sentences: the goal. */
  intro: string;
  howTo: string[];
  /** Best possible score. */
  max: number;
  Component: ComponentType<GameProps>;
  /** Optional free-play area shown under the result. */
  AfterPlay?: ComponentType;
}

/** 4.5 → "4½". */
export function formatScore(score: number): string {
  const whole = Math.floor(score);
  const half = score - whole >= 0.5;
  if (!half) return String(whole);
  return whole === 0 ? "½" : `${whole}½`;
}
