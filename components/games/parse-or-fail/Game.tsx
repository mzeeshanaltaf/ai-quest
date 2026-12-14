"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { EXPECTED, FAILURES, LEVEL_LABELS, SAMPLES, type Failure, type Level, type Sample } from "./config";
import { CAUSE_LABELS, CAUSES, judge, MAX_SCORE, split, VERDICT_LABELS, type Cause, type Verdict } from "./logic";

const LEVELS = Object.keys(LEVEL_LABELS) as Level[];
const VERDICTS = Object.keys(VERDICT_LABELS) as Verdict[];

export default function ParseOrFail({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const total = SAMPLES.length + FAILURES.length;
  const last = index === total - 1;
  const second = index >= SAMPLES.length;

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
          {second ? `Round 2 · failure ${index - SAMPLES.length + 1} of ${FAILURES.length}` : `Round 1 · output ${index + 1} of ${SAMPLES.length}`}{" "}
          · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      {second ? (
        <Fix key={index} item={FAILURES[index - SAMPLES.length]} last={last} onNext={next} />
      ) : (
        <Output key={index} item={SAMPLES[index]} onNext={next} />
      )}
    </div>
  );
}

function Output({ item, onNext }: { item: Sample; onNext: (score: number) => void }) {
  const truth = judge(item.raw);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [cause, setCause] = useState<Cause | null>(null);
  const done = verdict === "fits" || cause !== null;
  const right = verdict === truth.verdict && cause === truth.cause;

  const state = <T,>(value: T, picked: T | null, answer: T): ChoiceState => {
    if (!done) return value === picked ? "selected" : "idle";
    if (value === answer) return "correct";
    return value === picked ? "wrong" : "dim";
  };

  return (
    <>
      <div className="rounded-control bg-mist px-3 py-2 text-sm">
        <p className="font-semibold">Expected, checked with a subset of JSON Schema</p>
        <ul>
          {EXPECTED.map((line) => (
            <li key={line} className="break-words">
              {line}
            </li>
          ))}
        </ul>
      </div>

      <CodeBlock label="Model output" wrap>
        {done
          ? split(item.raw, truth.marks).map((part, i) =>
              part.marked ? (
                <mark key={i} className="rounded-sm bg-[#ffd2cf] text-ink underline decoration-[#a5262f] decoration-wavy">
                  {part.text}
                </mark>
              ) : (
                part.text
              ),
            )
          : item.raw}
      </CodeBlock>

      <div role="group" aria-label="Verdict" className="grid gap-2 sm:grid-cols-3">
        {VERDICTS.map((value) => (
          <GameButton
            key={value}
            state={state(value, verdict, truth.verdict)}
            aria-pressed={verdict === value}
            aria-disabled={done}
            onClick={() => {
              if (done) return;
              setVerdict(value);
              setCause(null);
            }}
          >
            {VERDICT_LABELS[value]}
          </GameButton>
        ))}
      </div>

      {verdict !== null && verdict !== "fits" && (
        <div>
          <p className="font-semibold">What is the cause?</p>
          <div role="group" aria-label="Cause" className="mt-1 grid gap-2 sm:grid-cols-2">
            {CAUSES[verdict].map((value) => (
              <GameButton
                key={value}
                state={state(value, cause, truth.cause)}
                aria-disabled={done}
                className="font-medium"
                onClick={() => !done && setCause(value)}
              >
                {CAUSE_LABELS[value]}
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
                : `It ${truth.verdict === "fits" ? "parses and fits" : `${VERDICT_LABELS[truth.verdict].toLowerCase()}: ${CAUSE_LABELS[truth.cause!].toLowerCase()}`}.`
            }
          >
            {truth.message && <p className="mb-1 font-mono text-sm break-words">{truth.message}</p>}
            <p>{item.why}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
            Next
          </Button>
        </>
      )}
    </>
  );
}

function Fix({ item, last, onNext }: { item: Failure; last: boolean; onNext: (score: number) => void }) {
  const [score, setScore] = useState<number | null>(null);
  return (
    <>
      <p className="text-lg leading-snug font-semibold">{item.story}</p>
      <CodeBlock label="Model output" code={item.raw} wrap />
      <PickOne
        label="What is the cheapest step that would have prevented it?"
        options={LEVELS.map((level) => ({ text: LEVEL_LABELS[level], why: level === item.answer ? item.why : item.nope[level]! }))}
        answer={LEVELS.indexOf(item.answer)}
        onPick={(correct) => setScore(Number(correct))}
      />
      {score !== null && (
        <Button data-focus-next className="self-start" onClick={() => onNext(score)}>
          {last ? "See your result" : "Next failure"}
        </Button>
      )}
    </>
  );
}
