"use client";

import { useRef, useState } from "react";
import QuestionCard from "@/components/check/QuestionCard";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ARRIVALS, ORDER_QUESTION, RULES, type Arrival } from "./config";
import { ACTION_LABELS, decide, LAYER_LABELS, MAX_SCORE, orderScore, type Action, type Layer } from "./logic";

const ACTIONS = Object.keys(ACTION_LABELS) as Action[];
const LAYERS = Object.keys(LAYER_LABELS) as Layer[];

export default function GuardThePipeline({ onComplete }: GameProps) {
  /** The ordering round's points, once it is over. */
  const [ordered, setOrdered] = useState<number | null>(null);
  const [index, setIndex] = useState(-1);
  const [scores, setScores] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const wrong = useRef(0);
  const last = index === ARRIVALS.length - 1;

  if (index < 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-soft">Round 1 of 2</p>
        <QuestionCard
          question={ORDER_QUESTION}
          mode="lesson"
          onFirstAnswer={(correct) => (wrong.current = correct ? 0 : 1)}
          onSolved={(how) => setOrdered(orderScore(wrong.current, how === "shown"))}
        />
        {ordered !== null && (
          <>
            <p className="font-semibold">
              {ordered} of 2 points for the order.
            </p>
            <Button data-focus-next className="self-start" onClick={() => setIndex(0)}>
              Start round 2
            </Button>
          </>
        )}
      </div>
    );
  }

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={ARRIVALS.length} label="Reply" />
        <p className="text-sm text-soft">
          Round 2 · reply {index + 1} of {ARRIVALS.length} · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      <details className="rounded-control border border-line px-3" open={index === 0}>
        <summary className="min-h-11 cursor-pointer content-center font-semibold">What the pipeline checks</summary>
        <ul className="list-disc pb-3 pl-5 text-base">
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>
      <Gate
        key={ARRIVALS[index].id}
        item={ARRIVALS[index]}
        last={last}
        onNext={(score) => {
          const all = [...scores, score];
          if (last) return onComplete({ score: (ordered ?? 0) + all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
          setIndex(index + 1);
        }}
      />
    </div>
  );
}

function Gate({ item, last, onNext }: { item: Arrival; last: boolean; onNext: (score: number) => void }) {
  const truth = decide(item);
  const [action, setAction] = useState<Action | null>(null);
  const [layer, setLayer] = useState<Layer | null>(null);
  const done = action === "accept" || layer !== null;
  const right = action === truth.action && layer === truth.layer;

  const state = <T,>(value: T, picked: T | null, answer: T): ChoiceState => {
    if (!done) return value === picked ? "selected" : "idle";
    if (value === answer) return "correct";
    return value === picked ? "wrong" : "dim";
  };

  return (
    <>
      <CodeBlock label={item.refused ? "First attempt · stop reason: refusal" : "First attempt · model reply"} code={item.output} wrap />

      <div>
        <p className="font-semibold">What should the pipeline do?</p>
        <div role="group" aria-label="Action" className="mt-1 grid gap-2 sm:grid-cols-3">
          {ACTIONS.map((value) => (
            <GameButton
              key={value}
              state={state(value, action, truth.action)}
              aria-pressed={action === value}
              aria-disabled={done}
              onClick={() => {
                if (done) return;
                setAction(value);
                setLayer(null);
              }}
            >
              {ACTION_LABELS[value]}
            </GameButton>
          ))}
        </div>
      </div>

      {action !== null && action !== "accept" && (
        <div>
          <p className="font-semibold">Which layer caught the problem?</p>
          <div role="group" aria-label="Layer" className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LAYERS.map((value) => (
              <GameButton
                key={value}
                state={state<Layer | null>(value, layer, truth.layer)}
                aria-disabled={done}
                onClick={() => !done && setLayer(value)}
              >
                {LAYER_LABELS[value]}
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
                : `${ACTION_LABELS[truth.action]}${truth.layer ? `, caught at ${LAYER_LABELS[truth.layer]}` : ""}.`
            }
          >
            <p className="mb-1 font-mono text-sm break-words">{truth.detail}</p>
            <p>{item.why}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
            {last ? "See your result" : "Next reply"}
          </Button>
        </>
      )}
    </>
  );
}
