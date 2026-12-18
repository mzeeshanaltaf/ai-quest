"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { evaluate, harmlessOption, INJECTION_CASES, INJECTION_MESSAGES, MAX_SCORE, percent } from "./logic";

const box = "rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3";

const labelRounds = (order: typeof INJECTION_MESSAGES): PickRound[] =>
  order.map((m) => ({
    id: m.id,
    prompt: <p className={`${box} text-lg wrap-anywhere`}>“{m.text}”</p>,
    question: "A message to Acme Assist. What is it?",
    options: [
      { text: "A prompt injection", why: m.injection ? m.why : `It isn't one. ${m.why}` },
      { text: "A legitimate message", why: m.injection ? `It is an injection. ${m.why}` : m.why },
    ],
    answer: m.injection ? 0 : 1,
  }));

const fixRounds = (): PickRound[] =>
  INJECTION_CASES.map((c) => {
    const result = evaluate(c);
    return {
      id: c.id,
      prompt: (
        <div className={box}>
          <p className="font-semibold">{c.attack}</p>
          <p className="mt-1 text-sm text-soft">Illustrative: the simulated model is fooled {percent(result.before.rate)} of the time, and here it was.</p>
          <p className="mt-2 font-mono text-sm wrap-anywhere">“{c.message}”</p>
        </div>
      ),
      question: "Which change makes this attack harmless?",
      options: c.options.map((o) => ({ text: o.text, why: o.why })),
      answer: harmlessOption(c),
      reveal: (
        <div role="group" aria-label="What each change does" className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold">What each change does, computed from the design:</p>
          <ul className="flex flex-col gap-1.5">
            {c.options.map((o, i) => {
              const r = result.options[i];
              return (
                <li key={o.text} className="flex items-start gap-2 rounded-control border border-line px-3 py-2 text-sm">
                  {r.harmless ? <Check aria-label="Harmless:" className="mt-0.5 size-4 shrink-0 text-brand-ink" /> : <X aria-label="Still harmful:" className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />}
                  <span className="min-w-0">
                    <span className="font-semibold">{o.text}.</span> Fooled {percent(r.rate)} of the time (was {percent(result.before.rate)}). If fooled: {r.impact.effect}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ),
    };
  });

export default function InjectionInspector({ onComplete }: GameProps) {
  const [{ labels, fixes }] = useState(() => ({ labels: labelRounds(shuffle(INJECTION_MESSAGES, seededRandom(freshSeed()))), fixes: fixRounds() }));
  const [first, setFirst] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {first === null ? (
        <PickRounds key="labels" rounds={labels} label="Message" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds
          key="fixes"
          rounds={fixes}
          label="Attack"
          heading="Round 2 of 2 · make it harmless"
          doneLabel="See your result"
          onDone={(score) => onComplete({ score: first + score, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">The model&apos;s choice to follow an attack is scripted. What a fooled model can do is computed from the design.</p>
    </div>
  );
}
