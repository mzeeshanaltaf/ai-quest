"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import GameButton from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CASES, chipScore, CHIPS, MAX_SCORE } from "./logic";

export default function StayGrounded({ onComplete }: GameProps) {
  const [{ cases, chips }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return {
      cases: CASES.map((c) => {
        const options = shuffle(c.options, rng);
        return { ...c, options, answer: options.indexOf(c.options[c.answer]) };
      }),
      chips: shuffle(CHIPS, rng),
    };
  });
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const building = index === cases.length;
  const sum = results.reduce((a, b) => a + b, 0);

  const toggle = (id: string) =>
    setChosen((set) => {
      const next = new Set(set);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results} total={cases.length + 1} />
        <p className="text-sm text-soft">
          {building ? "Round 2 of 2 · the instruction" : `Round 1 of 2 · case ${index + 1} of ${cases.length}`} ·{" "}
          <span className="font-semibold">Simulated responses</span>
        </p>
      </div>

      {!building ? (
        <>
          <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{cases[index].question}”</p>
          <div>
            <p className="font-semibold">Sources sent to the model</p>
            <ol className="mt-1 flex flex-col gap-2">
              {cases[index].sources.map((source, i) => (
                <li key={source.text} className="min-w-0 rounded-control border border-line-strong px-3 py-2">
                  <p className="text-sm font-semibold">
                    <span className="mr-1.5 font-mono">[{i + 1}]</span>
                    {source.title}
                  </p>
                  <p className="text-[15px] leading-relaxed wrap-anywhere">{source.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <PickOne
            key={cases[index].id}
            label="Which answer is grounded?"
            options={cases[index].options}
            answer={cases[index].answer}
            onPick={setPicked}
          />
          {picked !== null && (
            <Button
              data-focus-next
              className="self-start"
              onClick={() => {
                setResults([...results, Number(picked)]);
                setPicked(null);
                setIndex(index + 1);
              }}
            >
              {index === cases.length - 1 ? "Start round 2" : "Next case"}
            </Button>
          )}
        </>
      ) : (
        <>
          <p className="text-lg font-semibold">Build the grounding instruction. Pick the lines that belong in it.</p>
          <div role="group" aria-label="Instruction lines" className="flex flex-col gap-2">
            {chips.map((chip) => {
              const on = chosen.has(chip.id);
              return (
                <div key={chip.id} className="flex flex-col gap-1">
                  <GameButton
                    state={on ? "selected" : "idle"}
                    aria-pressed={on}
                    aria-disabled={checked}
                    className="w-full justify-start text-left font-medium"
                    onClick={() => !checked && toggle(chip.id)}
                  >
                    {chip.text}
                  </GameButton>
                  {checked && (
                    <p className="flex items-start gap-1.5 text-[15px]">
                      {chip.belongs === on ? (
                        <Check aria-label="Right:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                      ) : (
                        <X aria-label="Wrong:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                      )}
                      <span>
                        <span className="font-semibold">{chip.belongs ? "Belongs. " : "A trap. "}</span>
                        {chip.why}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {checked ? (
            <>
              <p className="font-semibold">
                {chipScore(chosen)} of 3 points: one for each right line, minus one for each trap.
              </p>
              <Button data-focus-next className="self-start" onClick={() => onComplete({ score: sum + chipScore(chosen), max: MAX_SCORE })}>
                See your result
              </Button>
            </>
          ) : (
            <Button
              data-focus-next
              className="self-start"
              disabled={chosen.size === 0}
              onClick={() => {
                setChecked(true);
                announce(`${chipScore(chosen)} of 3 points for the instruction.`);
              }}
            >
              Check the instruction
            </Button>
          )}
        </>
      )}
    </div>
  );
}
