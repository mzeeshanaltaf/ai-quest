"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import { TraceRow } from "@/components/agents/TraceView";
import { callText, resultText } from "@/components/agents/describe";
import Button from "@/components/ui/Button";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { MAX_SCORE, PAIRS, PICK_LABELS, PICKS, REQUESTS, runCall, runPick, type DescriptionPair, type Pick, type StaffRequest } from "./logic";

const ROUNDS = REQUESTS.length + PAIRS.length;

export default function ToolOrTalk({ onComplete }: GameProps) {
  const [requests] = useState(() => shuffle(REQUESTS, seededRandom(freshSeed())));
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const first = index < requests.length;

  const next = (score: number) => {
    const all = [...results, score];
    if (index === ROUNDS - 1) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    setResults(all);
    setIndex(index + 1);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results} total={ROUNDS} />
        <p className="text-sm text-soft">
          {first ? `Round 1 of 2 · request ${index + 1} of ${requests.length}` : `Round 2 of 2 · pair ${index - requests.length + 1} of ${PAIRS.length}`}
        </p>
      </div>
      {first ? (
        <RequestCase key={requests[index].id} request={requests[index]} onNext={next} />
      ) : (
        <PairCase
          key={PAIRS[index - requests.length].id}
          pair={PAIRS[index - requests.length]}
          last={index === ROUNDS - 1}
          onNext={next}
        />
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

function RequestCase({ request, onNext }: { request: StaffRequest; onNext: (score: number) => void }) {
  const [picked, setPicked] = useState<Pick | null>(null);
  const done = picked !== null;
  const right = picked === request.answer;
  const outcome = done ? runPick(request, picked) : null;

  const state = (pick: Pick): ChoiceState => {
    if (!done) return "idle";
    return pick === request.answer ? "correct" : pick === picked ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{request.text}</p>
      <p className="font-semibold">What should the model do?</p>
      <div role="group" aria-label="What should the model do?" className="grid gap-2 sm:grid-cols-2">
        {PICKS.map((pick) => (
          <GameButton
            key={pick}
            state={state(pick)}
            aria-disabled={done}
            className={pick === "answer" || pick === "none" ? "" : "font-mono text-sm"}
            onClick={() => !done && setPicked(pick)}
          >
            {PICK_LABELS[pick]}
          </GameButton>
        ))}
      </div>

      {outcome?.kind === "tool" && (
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-soft">Your code ran the call</p>
          <TraceRow kind="action" mono>
            {callText(outcome.call)}
          </TraceRow>
          <TraceRow kind={outcome.result.ok ? "observation" : "error"}>{resultText(outcome.result)}</TraceRow>
          {outcome.sent && !right && (
            <p className="flex items-start gap-1.5 text-sm font-semibold text-[#a5262f]">
              <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              That email is gone. Nobody asked for one, and it can&apos;t be unsent.
            </p>
          )}
        </div>
      )}
      {outcome?.kind === "talk" && (
        <div className="flex flex-col gap-1">
          <TraceRow kind="answer">“{outcome.text}”</TraceRow>
          {outcome.unchecked && (
            <p className="flex items-center gap-1.5 text-sm font-semibold text-[#a5262f]">
              <TriangleAlert aria-hidden className="size-4 shrink-0" />
              Not checked: nothing was looked up or done.
            </p>
          )}
        </div>
      )}

      {done && (
        <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `Better: ${PICK_LABELS[request.answer]}.`}>
          <p>{request.why}</p>
        </Feedback>
      )}
      {done && (
        <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
          Next
        </Button>
      )}
    </div>
  );
}

function PairCase({ pair, last, onNext }: { pair: DescriptionPair; last: boolean; onNext: (score: number) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const right = picked === pair.answer;

  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold">{pair.title}. Which leads the model to call it correctly?</p>
      <div className="flex flex-col gap-3">
        {pair.options.map((option, i) => (
          <div key={i} className="flex min-w-0 flex-col gap-2 rounded-card border border-line p-3">
            <p className="text-[15px]">
              <span className="font-mono text-sm font-semibold">{option.name}</span>: {option.description}
            </p>
            <GameButton
              state={!done ? "idle" : i === pair.answer ? "correct" : i === picked ? "wrong" : "dim"}
              aria-disabled={done}
              className="self-start"
              onClick={() => !done && setPicked(i)}
            >
              Pick description {i + 1}
            </GameButton>
            {done && (
              <ul aria-label={`What happened with description ${i + 1}`} className="flex flex-col gap-2">
                {pair.requests.map((request, j) => {
                  const result = runCall(option.calls[j]);
                  const good = i === pair.answer;
                  return (
                    <li key={request} className="flex flex-col gap-1">
                      <p className="flex items-start gap-1.5 text-sm font-semibold">
                        {good ? (
                          <Check aria-label="Handled well:" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                        ) : (
                          <X aria-label="Handled badly:" className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                        )}
                        “{request}”
                      </p>
                      <TraceRow kind="action" mono>
                        {callText(option.calls[j])}
                      </TraceRow>
                      <TraceRow kind={result.ok ? "observation" : "error"}>{resultText(result)}</TraceRow>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>
      {done && (
        <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `Description ${pair.answer + 1} works better.`}>
          <p>{pair.why}</p>
        </Feedback>
      )}
      {done && (
        <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
          {last ? "See your result" : "Next pair"}
        </Button>
      )}
    </div>
  );
}
