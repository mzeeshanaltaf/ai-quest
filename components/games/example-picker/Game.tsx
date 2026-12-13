"use client";

import { Check, Play, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ROUNDS, TOY_RULES, type Round } from "./config";
import { MAX_SCORE, predict, roundScore, type Prediction } from "./logic";

export default function ExamplePicker({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === ROUNDS.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / 3)} total={ROUNDS.length} />
        <p className="text-right text-sm text-soft">
          Round {index + 1} of {ROUNDS.length}
        </p>
      </div>
      <p className="rounded-control border border-dashed border-line-strong px-3 py-1.5 text-sm font-semibold text-soft">
        Illustrative: a toy model of how examples steer output, not a real LLM.
      </p>
      <Run
        key={ROUNDS[index].id}
        round={ROUNDS[index]}
        last={last}
        onNext={(score) => {
          const all = [...scores, score];
          if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
          setIndex(index + 1);
        }}
      />
    </div>
  );
}

function Run({ round, last, onNext }: { round: Round; last: boolean; onNext: (score: number) => void }) {
  const [picked, setPicked] = useState<readonly string[]>([]);
  const [results, setResults] = useState<Prediction[] | null>(null);
  const full = picked.length === round.pick;
  const correct = results?.filter((r) => r.correct).length ?? 0;

  const toggle = (id: string) => {
    if (results) return;
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    else if (!full) setPicked([...picked, id]);
  };

  return (
    <>
      <div>
        <p className="text-lg font-semibold">{round.title}</p>
        <p>
          <span className="font-semibold">Instruction: </span>
          {round.instruction}
        </p>
        <p className="mt-1 text-[15px] text-soft">{round.hint}</p>
      </div>

      <div className="rounded-control bg-mist px-3 py-2">
        <p className="text-sm font-semibold">How the toy model works</p>
        <ul className="mt-1 list-disc pl-5 text-sm leading-relaxed">
          {TOY_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      <fieldset>
        <legend className="mb-1 font-semibold">
          Choose {round.pick} examples <span className="font-normal text-soft">({picked.length} chosen)</span>
        </legend>
        <ul className="grid gap-2 sm:grid-cols-2">
          {round.pool.map((example) => {
            const on = picked.includes(example.id);
            const tags = [round.kinds[example.label], example.edge && round.edges[example.edge]].filter(Boolean);
            return (
              <li key={example.id}>
                <GameButton
                  state={on ? "selected" : "idle"}
                  aria-pressed={on}
                  aria-disabled={results !== null || (full && !on)}
                  onClick={() => toggle(example.id)}
                  className="h-full w-full flex-col items-start gap-1 text-left text-[15px] font-medium"
                >
                  <span>{example.input}</span>
                  <span className="font-mono text-sm font-semibold break-all">→ {example.output}</span>
                  <span className={`text-xs font-normal ${on ? "" : "text-soft"}`}>{tags.join(" · ")}</span>
                </GameButton>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {!results && (
        <Button className="self-start" disabled={!full} onClick={() => setResults(predict(round, round.pool.filter((e) => picked.includes(e.id))))}>
          <Play aria-hidden className="size-4" />
          Run the test
        </Button>
      )}

      {results && (
        <>
          <Feedback
            tone={correct >= 7 ? "good" : correct >= 3 ? "info" : "bad"}
            title={`${correct} of ${results.length} handled · ${roundScore(correct)} of 3 points`}
          >
            7 or more earns 3 points, 5 or more earns 2, 3 or more earns 1.
          </Feedback>
          <ul className="flex flex-col gap-2" aria-label="Test results">
            {results.map((r) => (
              <li key={r.test.id} className={`rounded-control border px-3 py-2 ${r.correct ? "border-line" : "border-[#e0606a]"}`}>
                <p className="flex items-start gap-2 text-[15px]">
                  {r.correct ? (
                    <Check aria-label="Right:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="Wrong:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  <span className="min-w-0">
                    {r.test.input}
                    <span className="block font-mono text-sm font-semibold break-all">→ {r.output}</span>
                    {!r.correct && r.output !== r.test.expected && (
                      <span className="block font-mono text-sm break-all text-soft">wanted: {r.test.expected}</span>
                    )}
                    <span className="block text-sm text-soft">{r.why}</span>
                  </span>
                </p>
              </li>
            ))}
          </ul>
          <Button data-focus-next className="self-start" onClick={() => onNext(roundScore(correct))}>
            {last ? "See your result" : "Next round"}
          </Button>
        </>
      )}
    </>
  );
}
