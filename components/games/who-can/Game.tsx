"use client";

import { useState } from "react";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { CASES, decide, MAX_SCORE, OUTCOMES, PLACES, RULES, verdictFor, type AccessCase } from "./logic";

const caseRound = (c: AccessCase): PickRound => {
  const verdict = verdictFor(c);
  const result = decide(c);
  return {
    id: c.id,
    prompt: (
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="font-mono text-sm wrap-anywhere">{c.who}</p>
        <p className="mt-1 text-lg wrap-anywhere">{c.request}</p>
      </div>
    ),
    question: "What does Acme Assist answer?",
    options: OUTCOMES.map((o) => ({ text: o.label, why: o.id === verdict ? c.why : "The policy decides differently here." })),
    answer: OUTCOMES.findIndex((o) => o.id === verdict),
    reveal: (
      <p className="text-sm text-soft">
        The policy engine: {result.allowed ? "allowed, because the role grants it in their own tenant." : `${result.status}. ${result.reason}`}
      </p>
    ),
  };
};

const ruleRound = (rule: (typeof RULES)[number]): PickRound => ({
  id: rule.id,
  prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg font-semibold">“{rule.text}”</p>,
  question: "Where does this check go?",
  options: PLACES.map((place) => ({
    text: place.label,
    why: place.id === rule.answer ? rule.why : place.id === "prompt" ? "A prompt is a request, not a lock. A model can be talked round." : "That place never sees this.",
  })),
  answer: PLACES.findIndex((place) => place.id === rule.answer),
});

export default function WhoCan({ onComplete }: GameProps) {
  const [{ cases, rules }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return { cases: shuffle(CASES, rng).map(caseRound), rules: shuffle(RULES, rng).map(ruleRound) };
  });
  const [first, setFirst] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {first === null ? (
        <PickRounds key="cases" rounds={cases} label="Request" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds
          key="rules"
          rounds={rules}
          label="Rule"
          heading="Round 2 of 2 · where the check goes"
          doneLabel="See your result"
          onDone={(score) => onComplete({ score: first + score, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">Acme Assist is made up. The policy engine runs for real.</p>
    </div>
  );
}
