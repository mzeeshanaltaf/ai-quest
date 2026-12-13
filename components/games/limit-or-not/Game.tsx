"use client";

import { useState } from "react";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import type { GameProps } from "../kit/types";
import { BINS, CARDS } from "./config";
import { MAX_SCORE, sortScore } from "./logic";

export default function LimitOrNot({ onComplete }: GameProps) {
  const [order] = useState(() => shuffle(CARDS, seededRandom(freshSeed())));
  return (
    <BinSorter
      bins={BINS}
      cards={order}
      doneLabel="See your result"
      onDone={(placed) => onComplete({ score: sortScore(placed), max: MAX_SCORE })}
    />
  );
}
