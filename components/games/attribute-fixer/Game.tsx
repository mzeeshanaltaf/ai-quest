"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BROKEN_SPANS, MAX_SCORE, NAME_ROUNDS, PROBLEM_COUNT, PROBLEM_LABEL, ROWS, scoreProblems, WHY } from "./logic";

const LABEL = "Illustrative: the services and their names are made up. The checks are computed from the conventions.";

const rounds = (): PickRound[] =>
  shuffle(NAME_ROUNDS, seededRandom(freshSeed())).map((r) => ({
    id: r.id,
    prompt: (
      <div className="rounded-card border-2 border-ink bg-advanced-light/40 px-4 py-3">
        <p className="font-mono text-sm wrap-anywhere">
          {r.adHoc} = {r.value}
        </p>
        <p className="text-base">It means {r.meaning}.</p>
      </div>
    ),
    question: "What should it be called?",
    options: r.options.map((name) => ({ text: name, why: name === r.answer ? r.why : name.startsWith("gen_ai.") ? "That name isn't in the conventions." : "Not the name for this." })),
    answer: r.options.indexOf(r.answer),
  }));

function Validate({ onDone }: { onDone: (score: number) => void }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const top = useFocusOnChange<HTMLDivElement>(checked);
  const full = picked.size >= PROBLEM_COUNT;
  const score = scoreProblems(picked);

  const toggle = (id: string) => {
    if (checked) return;
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else if (!full) next.add(id);
    else return announce(`You have picked ${PROBLEM_COUNT}. Unpick one first.`);
    setPicked(next);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">Round 2 of 2 · validate the spans</p>
      <p>
        These three spans hold {PROBLEM_COUNT} problems between them. These services have not turned message capture on. Pick the {PROBLEM_COUNT} rows that are wrong, then check.
      </p>
      {BROKEN_SPANS.map((span) => (
        <fieldset key={span.id} className="flex flex-col gap-1.5 rounded-card border border-line p-3">
          <legend className="px-1 font-semibold">
            {span.label}: <span className="font-mono text-sm wrap-anywhere">{span.name}</span>
          </legend>
          {ROWS.filter((r) => r.spanId === span.id).map((row) => {
            const chosen = picked.has(row.id);
            const state = !checked ? (chosen ? "selected" : "idle") : row.problem ? "correct" : chosen ? "wrong" : "dim";
            return (
              <div key={row.id} className="flex flex-col gap-1">
                <GameButton state={state} aria-pressed={chosen} aria-disabled={checked} className="w-full justify-start text-left font-mono text-sm font-medium wrap-anywhere" onClick={() => toggle(row.id)}>
                  {row.text}
                </GameButton>
                {checked && row.problem && (
                  <p className="flex items-start gap-1.5 text-sm">
                    {chosen ? <Check aria-label="Found:" className="mt-0.5 size-4 shrink-0 text-brand-ink" /> : <X aria-label="Missed:" className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />}
                    <span>
                      <strong className="font-semibold">{PROBLEM_LABEL[row.problem]}.</strong> {WHY[row.problem](row.key!)}
                    </span>
                  </p>
                )}
              </div>
            );
          })}
        </fieldset>
      ))}
      {!checked ? (
        <>
          <p className="text-sm text-soft" role="status">
            {picked.size} of {PROBLEM_COUNT} picked
          </p>
          <Button className="self-start" disabled={!full} onClick={() => setChecked(true)}>
            Check my picks
          </Button>
        </>
      ) : (
        <>
          <Feedback tone={score === PROBLEM_COUNT ? "good" : "info"} title={`${score} of ${PROBLEM_COUNT} problems found`}>
            <p>A validator like this can run in your tests, so a renamed or missing attribute fails a build instead of emptying a dashboard.</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(score)}>
            See your result
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{LABEL}</p>
    </div>
  );
}

export default function AttributeFixer({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [names] = useState(rounds);
  return first === null ? (
    <PickRounds key="one" rounds={names} label="Attribute" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Validate onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
