"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { callText } from "@/components/agents/describe";
import { TraceList } from "@/components/agents/TraceView";
import Button from "@/components/ui/Button";
import { SIMULATED_LABEL, type Step, type StopReason } from "@/lib/agents/types";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  BATCH,
  BUDGET_RANGE,
  handledCount,
  MAX_SCORE,
  NEXT_LABELS,
  nextEvent,
  NEXTS,
  pendingStep,
  PREDICTIONS,
  predictionTrace,
  runBatch,
  START_SETTINGS,
  STEP_RANGE,
  STUCK_CALLS,
  TEST_RUNS,
  type BatchRow,
  type Next,
  type Prediction,
  type Settings,
} from "./logic";

export default function LoopRunner({ onComplete }: GameProps) {
  const [predictions] = useState(() => shuffle(PREDICTIONS, seededRandom(freshSeed())));
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const tuning = index === predictions.length;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={predictions.length} label="Run" />
        <p className="text-sm text-soft">
          {tuning ? "Round 2 of 2 · set the limits" : `Round 1 of 2 · run ${index + 1} of ${predictions.length}`}
        </p>
      </div>
      {!tuning ? (
        <Predict
          key={predictions[index].id}
          prediction={predictions[index]}
          last={index === predictions.length - 1}
          onNext={(score) => {
            setScores([...scores, score]);
            setIndex(index + 1);
          }}
        />
      ) : (
        <Tune onDone={(score) => onComplete({ score: scores.reduce((a, b) => a + b, 0) + score, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

const pendingText = (step: Step) => (step.answer !== undefined ? `Answer: “${step.answer}”` : step.calls.map(callText).join(", "));

function Predict({ prediction, last, onNext }: { prediction: Prediction; last: boolean; onNext: (score: number) => void }) {
  const [picked, setPicked] = useState<Next | null>(null);
  const [trace] = useState(() => predictionTrace(prediction));
  const { at, limits, task } = prediction;
  const answer = nextEvent(trace, at);
  const pending = pendingStep(trace, at);
  const done = picked !== null;
  const right = picked === answer;

  const state = (next: Next): ChoiceState => {
    if (!done) return "idle";
    return next === answer ? "correct" : next === picked ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{task.goal}</p>
      <p className="font-mono text-sm">
        max_steps = {limits.maxSteps} · stop on a repeated call: {limits.stopOnRepeat ? "on" : "off"}
      </p>
      <TraceList steps={trace.steps.slice(0, at)} />
      {pending && (
        <div className="min-w-0 rounded-control border-2 border-dashed border-line-strong px-3 py-2">
          <p className="text-sm font-semibold text-soft">The model&apos;s next reply</p>
          <p className="font-mono text-xs leading-relaxed wrap-anywhere">{pendingText(pending)}</p>
        </div>
      )}
      <p className="font-semibold">What does the loop do next?</p>
      <div role="group" aria-label="What does the loop do next?" className="grid gap-2 sm:grid-cols-2">
        {NEXTS.map((next) => (
          <GameButton key={next} state={state(next)} aria-disabled={done} onClick={() => !done && setPicked(next)}>
            {NEXT_LABELS[next]}
          </GameButton>
        ))}
      </div>
      {done && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `It will: ${NEXT_LABELS[answer]}.`}>
            <p>{prediction.why}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
            {last ? "Start round 2" : "Next run"}
          </Button>
        </>
      )}
    </div>
  );
}

const STOPPED: Record<StopReason, string> = {
  "final-answer": "Finished with an answer",
  "max-steps": "Stopped: step limit",
  "token-budget": "Stopped: token budget",
  "repeated-call": "Stopped: repeated call",
  "awaiting-approval": "Paused: waiting for a person",
};

const number = (n: number) => n.toLocaleString("en-US");

function Tune({ onDone }: { onDone: (score: number) => void }) {
  const [settings, setSettings] = useState<Settings>(START_SETTINGS);
  const [rows, setRows] = useState<BatchRow[] | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === BATCH.length;

  const change = (patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    setRows(null);
  };

  const test = () => {
    const next = runBatch(settings);
    const handled = handledCount(next);
    setRows(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, handled));
    announce(
      `${handled} of ${BATCH.length} tasks handled well. ${next.map((r) => `${r.task.title}: ${STOPPED[r.trace.stopReason]} after ${r.calls} model calls.`).join(" ")}`,
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <p>
        One setting for all five tasks. A task that can finish must finish. A stuck task must be stopped within {STUCK_CALLS} model
        calls. 1 point per task, best of {TEST_RUNS} runs.
      </p>
      <ul className="flex flex-col gap-2 text-[15px]">
        {BATCH.map(({ task }) => (
          <li key={task.id}>
            <span className="block font-semibold">{task.title}</span>
            {task.goal}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Slider
          label="Maximum steps"
          value={settings.maxSteps}
          min={STEP_RANGE.min}
          max={STEP_RANGE.max}
          step={1}
          onChange={(maxSteps) => change({ maxSteps })}
        />
        <Slider
          label="Token budget per task"
          value={settings.tokenBudget}
          min={BUDGET_RANGE.min}
          max={BUDGET_RANGE.max}
          step={BUDGET_RANGE.step}
          display={`${number(settings.tokenBudget)} tokens`}
          onChange={(tokenBudget) => change({ tokenBudget })}
        />
        <GameButton
          state={settings.stopOnRepeat ? "selected" : "idle"}
          aria-pressed={settings.stopOnRepeat}
          className="self-start"
          onClick={() => change({ stopOnRepeat: !settings.stopOnRepeat })}
        >
          Stop on a repeated call: {settings.stopOnRepeat ? "on" : "off"}
        </GameButton>
        {/* Removed, not disabled, when there is nothing left to try: focus then moves to the result button. */}
        {!spent && !finished && (
          <Button className="self-start" onClick={test}>
            Run all 5 tasks
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of {BATCH.length}
        </p>
      </div>

      {rows && (
        <ul aria-label="Results" className="flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.task.id} className="flex items-start gap-2 rounded-control border border-line px-3 py-2">
              {row.handled ? (
                <Check aria-label="Handled well:" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
              ) : (
                <X aria-label="Not handled:" className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
              )}
              <span className="min-w-0 text-[15px]">
                <span className="font-semibold">{row.task.title}</span>
                <span className="block text-sm text-soft">
                  {STOPPED[row.trace.stopReason]} · {row.calls} model calls · about {number(row.trace.tokens)} tokens
                  {!row.canFinish && " · a stuck task"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {rows && !finished && !spent && (
        <p className="text-[15px]">Which limit would catch the tasks marked wrong, without cutting off the ones that need their steps?</p>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
    </div>
  );
}
