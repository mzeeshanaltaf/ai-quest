"use client";

import { useState, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import PickOne, { type Option } from "./PickOne";
import ProgressDots from "./ProgressDots";
import { useFocusOnChange } from "./useFocusOnChange";

export interface PickRound {
  id: string;
  /** What the question is about. */
  prompt: ReactNode;
  question: string;
  options: readonly Option[];
  answer: number;
  /** Shown once answered. */
  reveal?: ReactNode;
}

/** A run of one-try questions, one at a time, 1 point each. `onDone` gets the total. */
export default function PickRounds({
  rounds,
  label,
  heading,
  doneLabel,
  onDone,
}: {
  rounds: readonly PickRound[];
  /** What each one is, for example "Request". */
  label: string;
  /** Which part of the game this is, for example "Round 1 of 2". */
  heading: string;
  doneLabel: string;
  onDone: (score: number) => void;
}) {
  const [scores, setScores] = useState<number[]>([]);
  const [right, setRight] = useState<boolean | null>(null);
  const index = scores.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const round = rounds[index];
  const last = index === rounds.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={rounds.length} label={label} />
        <p className="text-sm text-soft">
          {heading} · {label.toLowerCase()} {index + 1} of {rounds.length}
        </p>
      </div>
      {round.prompt}
      <PickOne key={round.id} label={round.question} options={round.options} answer={round.answer} onPick={setRight} />
      {right !== null && (
        <>
          {round.reveal}
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...scores, Number(right)];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setScores(all);
              setRight(null);
            }}
          >
            {last ? doneLabel : "Next"}
          </Button>
        </>
      )}
    </div>
  );
}
