"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import ExtractLines from "@/components/rag/Extract";
import Button from "@/components/ui/Button";
import type { Round } from "@/data/topics/rag/extractions";
import { announce } from "@/lib/announce";
import { CLEAN_STEPS, type CleanStep } from "@/lib/rag/clean";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { evaluate, MAX_SCORE, roundScore, ROUNDS, RUNS_BEFORE_MOVING_ON } from "./logic";

export default function CleanTheExtract({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const index = scores.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === ROUNDS.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 2)} total={ROUNDS.length} />
        <p className="text-sm text-soft">
          Document {index + 1} of {ROUNDS.length}
        </p>
      </div>
      <Page
        key={ROUNDS[index].id}
        round={ROUNDS[index]}
        last={last}
        onNext={(score) => {
          const all = [...scores, score];
          if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
        }}
      />
    </div>
  );
}

function Page({ round, last, onNext }: { round: Round; last: boolean; onNext: (score: number) => void }) {
  const [steps, setSteps] = useState<ReadonlySet<CleanStep>>(new Set());
  const [runs, setRuns] = useState(0);
  /** The tools as they were at the last check, or `null` once they have changed. */
  const [checked, setChecked] = useState<ReadonlySet<CleanStep> | null>(null);
  const { lines, results, passed } = evaluate(round, steps);
  const current = checked === steps;
  const solved = current && passed;
  const scan = round.extraction.kind === "scan";

  const toggle = (step: CleanStep) => {
    if (solved) return;
    const next = new Set(steps);
    if (!next.delete(step)) next.add(step);
    setSteps(next);
  };

  const check = () => {
    setRuns(runs + 1);
    setChecked(steps);
    announce(`${results.filter((r) => r.ok).length} of ${results.length} checks pass.`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-lg font-semibold">{round.title}</p>
        <p className="text-[15px] text-soft">{round.brief} Choose only the tools this one needs.</p>
      </div>

      <div role="group" aria-label="Cleaning tools" className="grid gap-2 sm:grid-cols-2">
        {CLEAN_STEPS.map((step) => (
          <GameButton
            key={step.id}
            state={steps.has(step.id) ? "selected" : "idle"}
            aria-pressed={steps.has(step.id)}
            aria-disabled={solved}
            onClick={() => toggle(step.id)}
          >
            {step.label}
          </GameButton>
        ))}
      </div>

      <div>
        <p className="font-semibold">
          Extracted text
          {scan && steps.has("ocr") && <span className="ml-2 text-sm font-normal text-soft">Simulated OCR</span>}
        </p>
        {/* Focusable, so a keyboard can scroll it. */}
        <div tabIndex={0} aria-label="Extracted text" role="region" className="mt-1 max-h-80 overflow-y-auto rounded-control bg-mist p-3 font-mono text-[13px] leading-relaxed">
          <ExtractLines lines={lines} />
        </div>
      </div>

      {current && (
        <ul className="flex flex-col gap-1.5">
          {results.map((r) => (
            <li key={r.label} className={`flex items-start gap-2 rounded-control border px-3 py-2 text-[15px] ${r.ok ? "border-brand-dark bg-brand-light/40" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
              {r.ok ? (
                <Check aria-label="Passes:" className="mt-1 size-4 shrink-0 text-brand-ink" />
              ) : (
                <X aria-label="Fails:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
              )}
              <span className="min-w-0">{r.label}</span>
            </li>
          ))}
        </ul>
      )}

      {solved && (
        <Feedback tone="good" title={runs === 1 ? "Clean on the first run. 2 points." : "Clean. 1 point."}>
          {round.why}
        </Feedback>
      )}

      <div className="flex flex-wrap gap-3">
        {!solved && (
          <Button data-focus-next onClick={check}>
            Check the output
          </Button>
        )}
        {solved ? (
          <Button data-focus-next onClick={() => onNext(roundScore(runs, true))}>
            {last ? "See your result" : "Next document"}
          </Button>
        ) : (
          runs >= RUNS_BEFORE_MOVING_ON && (
            <Button variant="secondary" onClick={() => onNext(0)}>
              Move on without it
            </Button>
          )
        )}
      </div>
    </div>
  );
}
