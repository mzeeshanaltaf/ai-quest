"use client";

import { useState } from "react";
import CodeBlock from "@/components/ui/CodeBlock";
import { TOY_SIGNATURE_LABEL } from "@/lib/appeng/auth";
import { freshSeed, seededRandom, shuffle, type Rng } from "@/lib/random";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { CASES, MAX_SCORE, shown, STORAGE, verdictFor, VERDICTS, type BadgeCase, type Secret } from "./logic";

const badgeRound = (c: BadgeCase): PickRound => {
  const verdict = verdictFor(c);
  return {
    id: c.id,
    prompt: (
      <div className="flex flex-col gap-2">
        <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{c.text}</p>
        <CodeBlock label="What the checkpoint sees" code={shown(c)} wrap />
      </div>
    ),
    question: "What does the server do?",
    options: VERDICTS.map((v) => ({ text: v.label, why: v.id === verdict ? c.why : "That isn't what is wrong, or right, with this one." })),
    answer: VERDICTS.findIndex((v) => v.id === verdict),
  };
};

const storageRound = (secret: Secret, rng: Rng): PickRound => {
  const options = shuffle(secret.options, rng);
  return {
    id: secret.id,
    prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg font-semibold">{secret.text}</p>,
    question: "How should it be stored?",
    options,
    answer: options.findIndex((o) => o.text === secret.options[0].text),
  };
};

export default function BadgeCheck({ onComplete }: GameProps) {
  const [{ badges, secrets }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return { badges: shuffle(CASES, rng).map(badgeRound), secrets: shuffle(STORAGE, rng).map((s) => storageRound(s, rng)) };
  });
  const [first, setFirst] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {first === null ? (
        <PickRounds key="badges" rounds={badges} label="Request" heading="Round 1 of 2 · be the checkpoint" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds
          key="secrets"
          rounds={secrets}
          label="Secret"
          heading="Round 2 of 2 · where does it live"
          doneLabel="See your result"
          onDone={(score) => onComplete({ score: first + score, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">{TOY_SIGNATURE_LABEL}</p>
    </div>
  );
}
