"use client";

import { useState } from "react";
import Feedback from "./Feedback";
import GameButton from "./GameButton";

export interface Option {
  text: string;
  /** Why it is right, or why it isn't. */
  why: string;
}

/** One question, one try: the pick is marked, explained and reported once. */
export default function PickOne({
  label,
  options,
  answer,
  onPick,
}: {
  /** The question, shown above the options. */
  label: string;
  options: readonly Option[];
  answer: number;
  onPick: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === answer;

  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold">{label}</p>
      <div role="group" aria-label={label} className="flex flex-col gap-2">
        {options.map((option, i) => (
          <GameButton
            key={option.text}
            state={picked === null ? "idle" : i === answer ? "correct" : i === picked ? "wrong" : "dim"}
            aria-disabled={picked !== null}
            className="w-full justify-start text-left font-medium"
            onClick={() => {
              if (picked !== null) return;
              setPicked(i);
              onPick(i === answer);
            }}
          >
            {option.text}
          </GameButton>
        ))}
      </div>
      {picked !== null && (
        <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : "Not the best one."}>
          {!right && <p className="mb-1">{options[picked].why}</p>}
          <p>{options[answer].why}</p>
        </Feedback>
      )}
    </div>
  );
}
