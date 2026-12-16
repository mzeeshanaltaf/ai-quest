"use client";

import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import PickRounds from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { designRounds, MAX_SCORE, shapeRounds } from "./logic";

export default function PatternPicker({ onComplete }: GameProps) {
  const [shapes] = useState(shapeRounds);
  const [designs] = useState(designRounds);
  const [picked, setPicked] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(picked);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {picked === null ? (
        <PickRounds
          key="shapes"
          heading="Round 1 of 2"
          label="Task"
          doneLabel="Start round 2"
          rounds={shapes.map(({ task, options, answer }) => ({
            id: task.id,
            options,
            answer,
            question: "What is the simplest shape that works?",
            prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{task.text}</p>,
          }))}
          onDone={setPicked}
        />
      ) : (
        <PickRounds
          key="designs"
          heading="Round 2 of 2"
          label="Design"
          doneLabel="See your result"
          rounds={designs.map(({ question, options, answer, runs }) => ({
            id: question.id,
            options,
            answer,
            question: "Which design?",
            prompt: (
              <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
                <p className="font-semibold">{question.prompt}</p>
                <ul className="mt-1 text-[15px]">
                  {question.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
            ),
            reveal: (
              <div className="rounded-control bg-mist px-3 py-2">
                <p className="text-sm font-semibold">On the clock (made-up times and costs)</p>
                <ul className="mt-1 flex flex-col gap-1.5 text-sm">
                  {runs.map(({ design, run }) => (
                    <li key={design.id}>
                      <span className="flex flex-wrap items-center gap-x-2">
                        <span className="font-semibold">{design.label}</span>
                        <span className="tabular-nums">
                          {run.seconds} s · {run.cost}¢
                        </span>
                      </span>
                      {run.early.length > 0 && (
                        <span className="flex items-center gap-1 text-[#a5262f]">
                          <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
                          Broken: step 3 starts too early
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ),
          }))}
          onDone={(score) => onComplete({ score: picked + score, max: MAX_SCORE })}
        />
      )}
    </div>
  );
}
