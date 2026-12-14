"use client";

import { useState } from "react";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import type { GameProps } from "../kit/types";
import { BINS, CARDS } from "./config";
import { MAX_SCORE, sortScore } from "./logic";

export default function PromptOrCode({ onComplete }: GameProps) {
  const [order] = useState(() => shuffle(CARDS, seededRandom(freshSeed())));
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-soft">Each card is something Acme&apos;s assistant must do. Who should be responsible for it?</p>
      <BinSorter
        bins={BINS}
        cards={order}
        question="Who handles this requirement?"
        doneLabel="See your result"
        onDone={(placed) => onComplete({ score: sortScore(placed), max: MAX_SCORE })}
      />
    </div>
  );
}
