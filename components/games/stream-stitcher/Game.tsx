"use client";

import { useState } from "react";
import { freshSeed, seededRandom, shuffle, type Rng } from "@/lib/random";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { ACTIONS, brokenScreen, CHUNKS, droppedScreen, EXPLAIN, MAX_SCORE, rightScreen, SITUATIONS } from "./logic";

function chunkRound(index: number, rng: Rng): PickRound {
  const count = index + 1;
  const right = rightScreen(count);
  const options = shuffle(
    [
      { text: right, why: EXPLAIN[index] },
      { text: brokenScreen(count), why: "That shows the raw wire: unfinished events and data that isn't reply text." },
      { text: droppedScreen(count), why: "That loses text. What arrives in two chunks must be joined, not thrown away." },
    ],
    rng,
  );
  return {
    id: `chunk-${count}`,
    prompt: (
      <ol className="flex flex-col gap-1.5">
        {CHUNKS.slice(0, count).map((chunk, i) => (
          <li key={i} className={`min-w-0 rounded-control bg-ink px-3 py-2 text-white ${i === index ? "outline-2 outline-offset-1 outline-ink" : ""}`}>
            <p className="text-xs font-semibold text-white/80">
              Chunk {i + 1}
              {i === index ? " (just arrived)" : ""}
            </p>
            <pre className="font-mono text-xs leading-snug break-all whitespace-pre-wrap">{chunk}</pre>
          </li>
        ))}
      </ol>
    ),
    question: "What should the screen show now?",
    options,
    answer: options.findIndex((o) => o.text === right),
  };
}

export default function StreamStitcher({ onComplete }: GameProps) {
  const [{ chunks, situations }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return {
      chunks: CHUNKS.map((_, i) => chunkRound(i, rng)),
      situations: shuffle(SITUATIONS, rng).map(
        (s): PickRound => ({
          id: s.id,
          prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{s.text}</p>,
          question: "What should your server do?",
          options: ACTIONS.map((a) => ({ text: a.text, why: a.id === s.answer ? s.why : "That doesn't fit what is happening here." })),
          answer: ACTIONS.findIndex((a) => a.id === s.answer),
        }),
      ),
    };
  });
  const [first, setFirst] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {first === null ? (
        <PickRounds key="chunks" rounds={chunks} label="Chunk" heading="Round 1 of 2 · be the browser" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds
          key="situations"
          rounds={situations}
          label="Situation"
          heading="Round 2 of 2 · stream or not"
          doneLabel="See your result"
          onDone={(score) => onComplete({ score: first + score, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">The provider is simulated. The events and the parser are real.</p>
    </div>
  );
}
