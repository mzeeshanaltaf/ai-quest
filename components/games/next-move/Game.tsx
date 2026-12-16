"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import { callText, resultText } from "@/components/agents/describe";
import StepRows, { TraceList, TraceRow } from "@/components/agents/TraceView";
import Button from "@/components/ui/Button";
import { runTask } from "@/data/topics/ai-agents/tasks";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { consequence, decisions, FLAWS, MAX_SCORE, type Decision, type Distractor, type Flaw, type Move } from "./logic";

type Option = { move: Move; right: boolean; wrong?: Distractor };

export default function NextMove({ onComplete }: GameProps) {
  const [rounds] = useState(() => {
    const rng = seededRandom(freshSeed());
    return decisions().map((decision) => ({
      decision,
      options: shuffle<Option>(
        [{ move: decision.right, right: true }, ...decision.wrong.map((wrong) => ({ move: wrong, right: false, wrong }))],
        rng,
      ),
    }));
  });
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const total = rounds.length + FLAWS.length;
  const playing = index < rounds.length;

  const next = (score: number) => {
    const all = [...results, score];
    if (index === total - 1) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    setResults(all);
    setIndex(index + 1);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results} total={total} label="Move" />
        <p className="text-sm text-soft">
          {playing ? `Round 1 of 2 · move ${index + 1} of ${rounds.length}` : `Round 2 of 2 · trace ${index - rounds.length + 1} of ${FLAWS.length}`}
        </p>
      </div>
      {playing ? (
        <Choose key={index} {...rounds[index]} lastMove={index === rounds.length - 1} onNext={next} />
      ) : (
        <Spot key={index} flaw={FLAWS[index - rounds.length]} last={index === total - 1} onNext={next} />
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

const moveText = (move: Move) => (move.call ? callText(move.call) : `Answer: “${move.answer}”`);

function Choose({
  decision,
  options,
  lastMove,
  onNext,
}: {
  decision: Decision;
  options: Option[];
  lastMove: boolean;
  onNext: (score: number) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const chosen = done ? options[picked] : null;
  const result = chosen && !chosen.right ? consequence(chosen.move) : null;

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{decision.task.goal}</p>
      {decision.before.length > 0 ? <TraceList steps={decision.before} /> : <p className="text-[15px] text-soft">Nothing has happened yet.</p>}
      <p className="font-semibold">You are the model. What next?</p>
      <div role="group" aria-label="What next?" className="flex flex-col gap-2">
        {options.map((option, i) => {
          const tone = !done
            ? "border-line bg-white hover:border-line-strong hover:bg-mist"
            : option.right
              ? "border-brand-dark bg-brand-light"
              : i === picked
                ? "border-[#e0606a] bg-[#ffe9e8]"
                : "border-line bg-white text-soft";
          return (
            <button
              key={i}
              type="button"
              aria-disabled={done}
              onClick={() => !done && setPicked(i)}
              className={`flex min-h-12 items-start gap-2 rounded-control border-2 px-3 py-2 text-left aria-disabled:cursor-default ${tone}`}
            >
              {done && option.right && <Check aria-label="Correct:" className="mt-1 size-4 shrink-0 text-brand-ink" />}
              {done && !option.right && i === picked && <X aria-label="Wrong:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />}
              <span className="min-w-0">
                <span className="block text-[15px] leading-snug">{option.move.thought}</span>
                <span className="mt-0.5 block font-mono text-xs leading-relaxed font-semibold wrap-anywhere">{moveText(option.move)}</span>
              </span>
            </button>
          );
        })}
      </div>

      {chosen && !chosen.right && (
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-soft">What would have happened</p>
          {result ? (
            <>
              <TraceRow kind={result.ok ? "observation" : "error"}>{resultText(result)}</TraceRow>
              <p className="text-sm font-semibold">One more step spent.</p>
            </>
          ) : (
            <p className="flex items-center gap-1.5 text-sm font-semibold text-[#a5262f]">
              <TriangleAlert aria-hidden className="size-4 shrink-0" />
              Sent to the user as the answer, not checked.
            </p>
          )}
        </div>
      )}

      {chosen && (
        <>
          <Feedback tone={chosen.right ? "good" : "bad"} title={chosen.right ? "Right. 1 point." : "Not the best move."}>
            <p>{chosen.right ? "That is what moves the task on from what has been observed." : chosen.wrong!.why}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(chosen.right))}>
            {lastMove ? "Start round 2" : "Carry on"}
          </Button>
        </>
      )}
    </div>
  );
}

function Spot({ flaw, last, onNext }: { flaw: Flaw; last: boolean; onNext: (score: number) => void }) {
  const [trace] = useState(() => runTask(flaw.task));
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const right = picked === flaw.bad;

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{flaw.task.goal}</p>
      <p className="font-semibold">Tap the step that went wrong.</p>
      <ol className="flex flex-col gap-2">
        {trace.steps.map((step, i) => {
          const bad = done && i === flaw.bad;
          const missed = done && i === picked && !bad;
          return (
            <li key={i}>
              <button
                type="button"
                aria-disabled={done}
                onClick={() => !done && setPicked(i)}
                className={`flex w-full min-w-0 flex-col gap-1.5 rounded-card border-2 p-2 text-left aria-disabled:cursor-default ${
                  bad ? "border-[#e0606a] bg-[#ffe9e8]" : missed ? "border-ink bg-mist" : "border-line hover:border-line-strong"
                }`}
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  {bad && <X aria-hidden className="size-4 shrink-0 text-[#a5262f]" />}
                  Step {i + 1}
                  {bad && " · went wrong here"}
                  {missed && " · your pick"}
                </span>
                <StepRows step={step} />
              </button>
            </li>
          );
        })}
      </ol>
      {done && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `It was step ${flaw.bad + 1}.`}>
            <p>{flaw.why}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
            {last ? "See your result" : "Next trace"}
          </Button>
        </>
      )}
    </div>
  );
}
