"use client";

import type { GameProps } from "../kit/types";
import Dial from "./Dial";

export default function TurnTheDialTopP({ onComplete }: GameProps) {
  return <Dial mode="top-p" onComplete={onComplete} />;
}
