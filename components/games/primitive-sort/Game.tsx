"use client";

import { useState } from "react";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import PickRounds from "../kit/PickRounds";
import { countRight } from "../kit/sorting";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BINS, CARDS, CONTROL_ROUNDS, MAX_SCORE } from "./logic";

export default function PrimitiveSort({ onComplete }: GameProps) {
  const [cards] = useState(() => shuffle(CARDS, seededRandom(freshSeed())));
  const [sorted, setSorted] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(sorted === null);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {sorted === null ? (
        <>
          <p className="text-[15px]">
            <span className="text-sm text-soft">Round 1 of 2.</span> You are designing Acme&apos;s MCP server. What should each of these be?
          </p>
          <BinSorter
            bins={BINS}
            cards={cards}
            question="Which primitive is this?"
            doneLabel="Start round 2"
            onDone={(placed) => setSorted(countRight(CARDS, placed))}
          />
        </>
      ) : (
        <PickRounds
          heading="Round 2 of 2"
          label="Question"
          doneLabel="See your result"
          rounds={CONTROL_ROUNDS.map((round) => ({
            id: round.id,
            options: round.options,
            answer: round.answer,
            question: "What is right?",
            prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{round.text}</p>,
          }))}
          onDone={(score) => onComplete({ score: sorted + score, max: MAX_SCORE })}
        />
      )}
    </div>
  );
}
