"use client";

import type { GameProps } from "../kit/types";
import Dial from "./Dial";

export default function TurnTheDial({ onComplete }: GameProps) {
  return <Dial mode="temperature" onComplete={onComplete} />;
}
