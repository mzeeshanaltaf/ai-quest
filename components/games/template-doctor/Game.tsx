"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CASES, type Case } from "./config";
import { diagnose, MAX_SCORE } from "./logic";

export default function TemplateDoctor({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === CASES.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / 2)} total={CASES.length} label="Case" />
        <p className="text-right text-sm text-soft">
          Case {index + 1} of {CASES.length} · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      <Patient
        key={CASES[index].id}
        item={CASES[index]}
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

function Patient({ item, last, onNext }: { item: Case; last: boolean; onNext: (score: number) => void }) {
  const { lines, bugs, fixed } = diagnose(item);
  const [tapped, setTapped] = useState<number | null>(null);
  const [fix, setFix] = useState<number | null>(null);
  const found = tapped !== null && bugs.includes(tapped);

  const state = (i: number): ChoiceState => {
    if (tapped === null) return "idle";
    if (bugs.includes(i)) return "correct";
    return i === tapped ? "wrong" : "dim";
  };

  return (
    <>
      <p className="text-lg font-semibold">{item.title}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-soft">Template</p>
          <pre tabIndex={0} className="mt-1 rounded-control bg-ink p-3 text-[13px] leading-relaxed break-words whitespace-pre-wrap text-white">
            {item.template}
          </pre>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-soft">Data for this request</p>
          <pre tabIndex={0} className="mt-1 rounded-control bg-mist p-3 text-[13px] leading-relaxed break-words whitespace-pre-wrap">
            {Object.entries(item.data)
              .map(([name, value]) => `${name} = ${JSON.stringify(value)}`)
              .join("\n")}
          </pre>
        </div>
      </div>

      <div>
        <p className="font-semibold">The rendered prompt. Tap the line with the bug.</p>
        <div role="group" aria-label="Lines of the rendered prompt" className="mt-1 flex flex-col gap-1">
          {lines.map((line, i) => (
            <GameButton
              key={i}
              state={state(i)}
              aria-disabled={tapped !== null}
              className="min-h-11 w-full justify-start text-left font-mono text-[13px] font-normal break-all whitespace-pre-wrap"
              onClick={() => tapped === null && setTapped(i)}
            >
              <span className="min-w-0">{line.text}</span>
            </GameButton>
          ))}
        </div>
      </div>

      <div className="rounded-control border border-line px-3 py-2">
        <p className="text-sm font-semibold text-soft">Reply</p>
        <p>{item.reply}</p>
      </div>

      {tapped !== null && (
        <>
          <Feedback tone={found ? "good" : "bad"} title={found ? "Found it. 1 point." : "The bug is on the line marked correct."}>
            {item.diagnosis}
          </Feedback>
          <PickOne label="What is the fix?" options={item.fixes} answer={item.answer} onPick={(right) => setFix(right ? 1 : 0)} />
        </>
      )}

      {fix !== null && (
        <>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-soft">After the fix</p>
            <pre tabIndex={0} className="mt-1 rounded-control bg-mist p-3 text-[13px] leading-relaxed break-words whitespace-pre-wrap">
              {fixed.map((line) => line.text).join("\n")}
            </pre>
            <p className="mt-2 rounded-control border border-brand-dark bg-brand-light/30 px-3 py-2">{item.fixedReply}</p>
          </div>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(found) + fix)}>
            {last ? "See your result" : "Next case"}
          </Button>
        </>
      )}
    </>
  );
}
