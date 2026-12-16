"use client";

import { useState } from "react";
import StateCard from "@/components/agents/StateCard";
import StepRows from "@/components/agents/TraceView";
import Button from "@/components/ui/Button";
import { initialState } from "@/lib/agents/state";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  CRASH_AFTER,
  ledgerTotal,
  MAX_SCORE,
  options,
  refundRun,
  resumeAfter,
  SITUATIONS,
  stateAfter,
  STEP_QUESTIONS,
  type Situation,
} from "./logic";

export default function StateKeeper({ onComplete }: GameProps) {
  const [{ trace, shuffled, situations }] = useState(() => {
    const rng = seededRandom(freshSeed());
    const run = refundRun();
    return {
      trace: run,
      shuffled: STEP_QUESTIONS.map((_, i) => {
        const all = options(run, i);
        return { all: shuffle(all, rng), right: all[0] };
      }),
      situations: SITUATIONS.map((s) => {
        const mixed = shuffle(s.options, rng);
        return { ...s, options: mixed, answer: mixed.indexOf(s.options[s.answer]) };
      }),
    };
  });
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const total = STEP_QUESTIONS.length + situations.length;
  const tracking = index < STEP_QUESTIONS.length;

  const next = (score: number) => {
    const all = [...results, score];
    if (index === total - 1) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    setResults(all);
    setIndex(index + 1);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results} total={total} label="Question" />
        <p className="text-sm text-soft">
          {tracking
            ? `Round 1 of 2 · step ${index + 1} of ${STEP_QUESTIONS.length}`
            : `Round 2 of 2 · situation ${index - STEP_QUESTIONS.length + 1} of ${situations.length}`}
        </p>
      </div>
      {tracking ? (
        <Update
          key={index}
          goal={trace.state.goal}
          step={trace.steps[index]}
          before={index === 0 ? initialState(trace.state.goal, trace.state.todo) : stateAfter(trace, index - 1)}
          after={stateAfter(trace, index)}
          choices={shuffled[index].all}
          right={shuffled[index].right}
          why={STEP_QUESTIONS[index].why}
          last={index === STEP_QUESTIONS.length - 1}
          onNext={next}
        />
      ) : (
        <Fix
          key={index}
          situation={situations[index - STEP_QUESTIONS.length]}
          last={index === total - 1}
          onNext={next}
        />
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

type State = ReturnType<typeof stateAfter>;

function Update({
  goal,
  step,
  before,
  after,
  choices,
  right,
  why,
  last,
  onNext,
}: {
  goal: string;
  step: ReturnType<typeof refundRun>["steps"][number];
  before: State;
  after: State;
  choices: readonly string[];
  right: string;
  why: string;
  last: boolean;
  onNext: (score: number) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const done = picked !== null;
  // The to-do list starts unticked, whatever the finished run's copy says.
  const shown = done ? after : before;

  const state = (choice: string): ChoiceState => {
    if (!done) return "idle";
    return choice === right ? "correct" : choice === picked ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{goal}</p>
      <StateCard state={shown} />
      <StepRows step={step} />
      <p className="font-semibold">Which update does your code make?</p>
      <div role="group" aria-label="Which update does your code make?" className="flex flex-col gap-2">
        {choices.map((choice) => (
          <GameButton
            key={choice}
            state={state(choice)}
            aria-disabled={done}
            className="w-full justify-start text-left font-mono text-sm wrap-anywhere"
            onClick={() => !done && setPicked(choice)}
          >
            {choice}
          </GameButton>
        ))}
      </div>
      {done && (
        <>
          <Feedback tone={picked === right ? "good" : "bad"} title={picked === right ? "Right. 1 point." : "Not what the result says."}>
            <p>{why}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(picked === right))}>
            {last ? "Start round 2" : "Next step"}
          </Button>
        </>
      )}
    </div>
  );
}

/** What the engine shows about a situation once it has been answered. */
function Evidence({ id }: { id: string }) {
  if (id === "restart") {
    const { resumed } = resumeAfter(CRASH_AFTER);
    return (
      <p className="text-[15px]">
        Resumed from the checkpoint, the run finishes with refund_status = {resumed.state.refundStatus}, email_sent ={" "}
        {String(resumed.state.emailSent)} and {resumed.world.refunds.length} refund in the ledger.
      </p>
    );
  }
  if (id === "disagree") return <p className="font-mono text-sm">Refunds ledger total for this run: ${ledgerTotal()}</p>;
  return null;
}

function Fix({ situation, last, onNext }: { situation: Situation; last: boolean; onNext: (score: number) => void }) {
  const [picked, setPicked] = useState<boolean | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{situation.situation}</p>
      <PickOne label="What is the fix?" options={situation.options} answer={situation.answer} onPick={setPicked} />
      {picked !== null && (
        <>
          <Evidence id={situation.id} />
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(picked))}>
            {last ? "See your result" : "Next situation"}
          </Button>
        </>
      )}
    </div>
  );
}
