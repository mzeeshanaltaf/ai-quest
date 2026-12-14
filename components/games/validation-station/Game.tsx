"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import { fieldLine, formatErrors, formatInstance, toPython } from "@/lib/pydanticSim";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ARRIVALS, MODEL, SLIPS, type Arrival, type Slip } from "./config";
import { MAX_SCORE, OUTCOME_LABELS, verdict, type Outcome } from "./logic";

const OUTCOMES = Object.keys(OUTCOME_LABELS) as Outcome[];

export default function ValidationStation({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const total = ARRIVALS.length + SLIPS.length;
  const last = index === total - 1;
  const second = index >= ARRIVALS.length;

  const next = (score: number) => {
    const all = [...scores, score];
    if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    setScores(all);
    setIndex(index + 1);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={total} label="Item" />
        <p className="text-sm text-soft">
          {second ? `Round 2 · slip ${index - ARRIVALS.length + 1} of ${SLIPS.length}` : `Round 1 · reply ${index + 1} of ${ARRIVALS.length}`}
        </p>
      </div>
      <p className="text-sm text-soft">Simulated: Pydantic runs in Python. This is a browser imitation of its checks.</p>
      {second ? (
        <Repair key={index} slip={SLIPS[index - ARRIVALS.length]} last={last} onNext={next} />
      ) : (
        <>
          <CodeBlock label="The model" code={toPython(MODEL)} />
          <Predict key={index} item={ARRIVALS[index]} onNext={next} />
        </>
      )}
    </div>
  );
}

function Predict({ item, onNext }: { item: Arrival; onNext: (score: number) => void }) {
  const truth = verdict(item.raw);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [field, setField] = useState<string | null>(null);
  const done = field !== null || (outcome !== null && outcome !== "fails");
  const right = outcome === truth.outcome && field === truth.field;
  const { result } = truth;

  const state = <T,>(value: T, picked: T | null, answer: T): ChoiceState => {
    if (!done) return value === picked ? "selected" : "idle";
    if (value === answer) return "correct";
    return value === picked ? "wrong" : "dim";
  };

  return (
    <>
      <CodeBlock label="model_validate_json gets" code={item.raw} wrap />

      <div role="group" aria-label="Your prediction" className="grid gap-2 sm:grid-cols-3">
        {OUTCOMES.map((value) => (
          <GameButton
            key={value}
            state={state(value, outcome, truth.outcome)}
            aria-pressed={outcome === value}
            aria-disabled={done}
            onClick={() => {
              if (done) return;
              setOutcome(value);
              setField(null);
            }}
          >
            {OUTCOME_LABELS[value]}
          </GameButton>
        ))}
      </div>

      {outcome === "fails" && (
        <div>
          <p className="font-semibold">Which field fails?</p>
          <div role="group" aria-label="Field" className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MODEL.fields.map(({ name }) => (
              <GameButton
                key={name}
                state={state<string | null>(name, field, truth.field)}
                aria-disabled={done}
                className="font-mono text-sm break-all"
                onClick={() => !done && setField(name)}
              >
                {name}
              </GameButton>
            ))}
          </div>
        </div>
      )}

      {done && (
        <>
          <Feedback
            tone={right ? "good" : "bad"}
            title={
              right
                ? "Right. 1 point."
                : truth.field
                  ? `It fails on ${truth.field}.`
                  : `It ${OUTCOME_LABELS[truth.outcome].toLowerCase()}.`
            }
          >
            <p>{item.why}</p>
          </Feedback>
          <CodeBlock
            label={result.ok ? "Python gets" : "ValidationError"}
            code={result.ok ? formatInstance(MODEL, result.value) : formatErrors(MODEL, result.errors)}
            wrap
          />
          {result.ok && result.conversions.length > 0 && (
            <p className="text-sm">
              Converted: {result.conversions.map((c) => `${c.field} from ${c.from} to ${c.to}`).join(", ")}.
            </p>
          )}
          {result.ok && result.ignored.length > 0 && <p className="text-sm">Dropped without an error: {result.ignored.join(", ")}.</p>}
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
            Next
          </Button>
        </>
      )}
    </>
  );
}

function Repair({ slip, last, onNext }: { slip: Slip; last: boolean; onNext: (score: number) => void }) {
  const [score, setScore] = useState<number | null>(null);
  return (
    <>
      <p className="text-lg leading-snug font-semibold">A bad value slipped through. {slip.story}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <CodeBlock label="Declared as" code={fieldLine(slip.field)} />
        <CodeBlock label="The value that got in" code={slip.bad} />
      </div>
      <PickOne
        label="Which declaration would have caught it, and still accept good values?"
        options={slip.options.map((o) => ({ text: fieldLine(o.field), why: o.why }))}
        answer={slip.answer}
        onPick={(correct) => setScore(Number(correct))}
      />
      {score !== null && (
        <Button data-focus-next className="self-start" onClick={() => onNext(score)}>
          {last ? "See your result" : "Next slip"}
        </Button>
      )}
    </>
  );
}
