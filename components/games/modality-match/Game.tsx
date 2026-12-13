"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { INPUTS, OUTPUTS, TASKS, type Input, type Output } from "./config";
import { inputRight, isRight, MAX_SCORE, needsGeneration } from "./logic";

export default function ModalityMatch({ onComplete }: GameProps) {
  const [order] = useState(() => shuffle(TASKS, seededRandom(freshSeed())));
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState<Input | null>(null);
  const [output, setOutput] = useState<Output | null>(null);
  const [generates, setGenerates] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const top = useFocusOnChange<HTMLDivElement>(index);

  const task = order[index];
  const last = index === order.length - 1;
  const ready = input !== null && output !== null && generates !== null;
  const right = ready && isRight(task, { input, output, generates });

  const check = () => {
    if (!ready || checked) return;
    setChecked(true);
    setScores((all) => [...all, right ? 1 : 0]);
  };

  const next = () => {
    if (last) {
      onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MAX_SCORE });
      return;
    }
    setIndex(index + 1);
    setInput(null);
    setOutput(null);
    setGenerates(null);
    setChecked(false);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores} total={order.length} label="Task" />
        <p className="text-sm text-soft tabular-nums">
          Task {index + 1} of {order.length}
        </p>
      </div>

      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-center text-lg leading-snug font-semibold">
        {task.text}
      </p>

      <Row
        legend="What goes in?"
        options={INPUTS}
        value={input}
        onChange={setInput}
        checked={checked}
        isAnswer={(id) => inputRight(task, id)}
      />
      <Row
        legend="What comes out?"
        options={OUTPUTS}
        value={output}
        onChange={setOutput}
        checked={checked}
        isAnswer={(id) => id === task.output}
      />
      <Row
        legend="Does the model have to generate images or audio?"
        options={[
          { id: true, label: "Yes" },
          { id: false, label: "No" },
        ]}
        value={generates}
        onChange={setGenerates}
        checked={checked}
        isAnswer={(id) => id === needsGeneration(task)}
      />

      {!checked ? (
        <Button className="self-start" onClick={check} disabled={!ready}>
          Check my answer
        </Button>
      ) : (
        <>
          <div>
            <Feedback tone={right ? "good" : "bad"} title={right ? "All three right. 1 point." : "Not all three"}>
              {task.why}
            </Feedback>
          </div>
          <Button data-focus-next className="self-start" onClick={next}>
            {last ? "See your result" : "Next task"}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </>
      )}
    </div>
  );
}

/** One question of the three: a row of choices, marked once the task is checked. */
function Row<T extends string | boolean>({
  legend,
  options,
  value,
  onChange,
  checked,
  isAnswer,
}: {
  legend: string;
  options: { id: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  checked: boolean;
  isAnswer: (id: T) => boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const chosen = option.id === value;
          const state: ChoiceState = !checked
            ? chosen
              ? "selected"
              : "idle"
            : isAnswer(option.id)
              ? "correct"
              : chosen
                ? "wrong"
                : "dim";
          return (
            <GameButton
              key={option.label}
              state={state}
              aria-pressed={chosen}
              aria-disabled={checked}
              onClick={() => !checked && onChange(option.id)}
            >
              {option.label}
            </GameButton>
          );
        })}
      </div>
    </fieldset>
  );
}
