"use client";

import { useRef, useState } from "react";
import { TraceRow } from "@/components/agents/TraceView";
import QuestionCard from "@/components/check/QuestionCard";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import type { Verdict } from "@/lib/agents/tools";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  CALL_MESSAGE,
  CASES,
  DEFINED,
  ID_OPTIONS,
  MAX_SCORE,
  ORDER_QUESTION,
  orderScore,
  replyJson,
  sentBack,
  signature,
  VERDICT_LABELS,
  VERDICTS,
  verdictFor,
  type CallCase,
} from "./logic";

export default function CallBuilder({ onComplete }: GameProps) {
  const [{ cases, ids }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return { cases: shuffle(CASES, rng), ids: shuffle(ID_OPTIONS, rng) };
  });
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const building = index === cases.length;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={cases.length} label="Reply" />
        <p className="text-sm text-soft">
          {building ? "Round 2 of 2 · the follow-up request" : `Round 1 of 2 · reply ${index + 1} of ${cases.length}`}
        </p>
      </div>
      {!building ? (
        <Case
          key={cases[index].id}
          call={cases[index]}
          last={index === cases.length - 1}
          onNext={(score) => {
            setScores([...scores, score]);
            setIndex(index + 1);
          }}
        />
      ) : (
        <FollowUp ids={ids} onDone={(score) => onComplete({ score: scores.reduce((a, b) => a + b, 0) + score, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

function Case({ call, last, onNext }: { call: CallCase; last: boolean; onNext: (score: number) => void }) {
  const [picked, setPicked] = useState<Verdict | null>(null);
  const done = picked !== null;
  const verdict = verdictFor(call);
  const right = picked === verdict;
  const back = done ? sentBack(call) : [];

  const state = (option: Verdict): ChoiceState => {
    if (!done) return "idle";
    return option === verdict ? "correct" : option === picked ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="min-w-0 rounded-control border border-line-strong px-3 py-2">
        <p className="text-sm font-semibold text-soft">Tools you defined</p>
        <ul className="font-mono text-xs leading-relaxed wrap-anywhere">
          {DEFINED.map((name) => (
            <li key={name}>{signature(name)}</li>
          ))}
        </ul>
      </div>
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{call.user}”</p>
      <CodeBlock label="The model's reply" code={replyJson(call)} wrap />
      <p className="font-semibold">What does your code do?</p>
      <div role="group" aria-label="What does your code do?" className="grid gap-2 sm:grid-cols-2">
        {VERDICTS.map((option) => (
          <GameButton key={option} state={state(option)} aria-disabled={done} onClick={() => !done && setPicked(option)}>
            {VERDICT_LABELS[option]}
          </GameButton>
        ))}
      </div>
      {done && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `Better: ${VERDICT_LABELS[verdict]}.`}>
            <p>{call.why}</p>
          </Feedback>
          {back.length > 0 ? (
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold text-soft">What goes back to the model</p>
              {back.map((result) => (
                <TraceRow key={result.callId} kind={result.ok ? "observation" : "error"} mono>
                  {result.callId}: {result.content}
                </TraceRow>
              ))}
            </div>
          ) : (
            <TraceRow kind="answer">Ask the user: “{call.ask}”</TraceRow>
          )}
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
            {last ? "Start round 2" : "Next reply"}
          </Button>
        </>
      )}
    </div>
  );
}

function FollowUp({ ids, onDone }: { ids: readonly (typeof ID_OPTIONS)[number][]; onDone: (score: number) => void }) {
  const [ordered, setOrdered] = useState<number | null>(null);
  const [idPick, setIdPick] = useState<boolean | null>(null);
  const wrong = useRef(0);

  return (
    <div className="flex flex-col gap-4">
      <QuestionCard
        question={ORDER_QUESTION}
        mode="lesson"
        onFirstAnswer={(correct) => (wrong.current = correct ? 0 : 1)}
        onSolved={(how) => setOrdered(orderScore(wrong.current, how === "shown"))}
      />
      {ordered !== null && (
        <>
          <p className="font-semibold">{ordered} of 2 points for the order.</p>
          <CodeBlock label="The assistant's message" code={CALL_MESSAGE} wrap />
          <PickOne
            label="Which ID must the tool result carry?"
            options={ids}
            answer={ids.findIndex((o) => o.text === ID_OPTIONS[0].text)}
            onPick={setIdPick}
          />
          {idPick !== null && (
            <Button data-focus-next className="self-start" onClick={() => onDone(ordered + Number(idPick))}>
              See your result
            </Button>
          )}
        </>
      )}
    </div>
  );
}
