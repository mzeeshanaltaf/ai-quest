"use client";

import { useState } from "react";
import CodeBlock from "@/components/ui/CodeBlock";
import { freshSeed, seededRandom, shuffle, type Rng } from "@/lib/random";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { BODY_CASES, CASES, CHOICES, faultOf, labelOf, MAX_SCORE, statusOf, verdictFor, type BodyCase, type FailureCase } from "./logic";

const scenario = "rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg";

const failureRound = (c: FailureCase): PickRound => {
  const verdict = verdictFor(c);
  return {
    id: c.id,
    prompt: <p className={scenario}>{c.text}</p>,
    question: "What should your code do?",
    options: CHOICES.map((action) => ({ text: labelOf(action), why: action === verdict ? c.why : "That doesn't deal with this failure." })),
    answer: CHOICES.indexOf(verdict),
    reveal: (
      <p className="text-sm text-soft">
        Whose fault: <strong className="text-ink">{faultOf(c.kind)}</strong>. If it ends here, the user sees{" "}
        <strong className="text-ink">{statusOf(c.kind)}</strong>.
      </p>
    ),
  };
};

function bodyRound(c: BodyCase, rng: Rng): PickRound {
  const bodies = shuffle(
    [
      { body: c.good.body, good: true, why: c.why },
      { body: c.leaky, good: false, why: "Bad example: it leaks internals, which helps attackers and confuses users." },
      { body: c.vague, good: false, why: "Bad example: nothing to act on, and nothing to quote in a bug report." },
    ],
    rng,
  );
  const letters = ["Body A", "Body B", "Body C"];
  return {
    id: c.id,
    prompt: (
      <div className="flex flex-col gap-2">
        <p className={scenario}>{c.text}</p>
        {bodies.map((b, i) => (
          <CodeBlock key={letters[i]} label={letters[i]} code={JSON.stringify(b.body, null, 2)} wrap />
        ))}
      </div>
    ),
    question: `Which body goes to the caller, with status ${c.good.status}?`,
    options: bodies.map((b, i) => ({ text: letters[i], why: b.why })),
    answer: bodies.findIndex((b) => b.good),
  };
}

export default function FailGracefully({ onComplete }: GameProps) {
  const [{ failures, bodies }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return { failures: shuffle(CASES, rng).map(failureRound), bodies: shuffle(BODY_CASES, rng).map((c) => bodyRound(c, rng)) };
  });
  const [first, setFirst] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {first === null ? (
        <PickRounds key="failures" rounds={failures} label="Failure" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds
          key="bodies"
          rounds={bodies}
          label="Error body"
          heading="Round 2 of 2"
          doneLabel="See your result"
          onDone={(score) => onComplete({ score: first + score, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">The failures are simulated. The actions and the good error bodies come from real code.</p>
    </div>
  );
}
