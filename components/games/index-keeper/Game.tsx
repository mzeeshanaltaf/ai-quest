"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { FACTS, formatAsOf } from "@/data/facts";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { EVENTS, MAX_SCORE, situationPoint, SITUATIONS, STORES, type IndexEvent, type Situation, type Store } from "./logic";

const TOTAL = EVENTS.length + SITUATIONS.length;

/** Each event's options in a new order, so the right one moves. */
function shuffledEvents(): IndexEvent[] {
  const rng = seededRandom(freshSeed());
  return shuffle(EVENTS, rng).map((event) => {
    const options = shuffle(event.options, rng);
    return { ...event, options, answer: options.indexOf(event.options[event.answer]) };
  });
}

export default function IndexKeeper({ onComplete }: GameProps) {
  const [events] = useState(shuffledEvents);
  const [scores, setScores] = useState<number[]>([]);
  const index = scores.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === TOTAL - 1;

  const next = (point: number) => {
    const all = [...scores, point];
    if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    setScores(all);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={TOTAL} />
        <p className="text-sm text-soft">
          {index < events.length
            ? `Round 1 of 2 · event ${index + 1} of ${events.length}`
            : `Round 2 of 2 · team ${index - events.length + 1} of ${SITUATIONS.length}`}
        </p>
      </div>
      {index < events.length ? (
        <Event key={events[index].id} event={events[index]} onNext={next} />
      ) : (
        <Team key={index} situation={SITUATIONS[index - events.length]} last={last} onNext={next} />
      )}
    </div>
  );
}

function Event({ event, onNext }: { event: IndexEvent; onNext: (point: number) => void }) {
  const [right, setRight] = useState<boolean | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{event.text}</p>
      <PickOne label="What keeps the index right?" options={event.options} answer={event.answer} onPick={setRight} />
      {right !== null && (
        <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
          Next
        </Button>
      )}
    </div>
  );
}

function Team({ situation, last, onNext }: { situation: Situation; last: boolean; onNext: (point: number) => void }) {
  const [store, setStore] = useState<Store | null>(null);
  const [reason, setReason] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const point = store !== null && reason !== null ? situationPoint(situation, store, reason) : 0;

  const state = (picked: boolean, correct: boolean): ChoiceState => {
    if (!done) return picked ? "selected" : "idle";
    return correct ? "correct" : picked ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{situation.text}</p>
      <p className="font-semibold">Which store?</p>
      <div role="group" aria-label="Which store?" className="grid gap-2 sm:grid-cols-3">
        {STORES.map((s) => (
          <GameButton
            key={s.id}
            state={state(store === s.id, situation.store === s.id)}
            aria-pressed={store === s.id}
            aria-disabled={done}
            onClick={() => !done && setStore(s.id)}
          >
            {s.label}
          </GameButton>
        ))}
      </div>
      <p className="font-semibold">Why?</p>
      <div role="group" aria-label="Why?" className="flex flex-col gap-2">
        {situation.reasons.map((text, i) => (
          <GameButton
            key={text}
            state={state(reason === i, situation.reason === i)}
            aria-pressed={reason === i}
            aria-disabled={done}
            className="text-left font-medium"
            onClick={() => !done && setReason(i)}
          >
            {text}
          </GameButton>
        ))}
      </div>
      {done && (
        <Feedback tone={point ? "good" : "bad"} title={point ? "Store and reason both right. 1 point." : "Not quite."}>
          <p>{situation.why}</p>
          <p className="mt-1">
            All of them can do filtered vector search. The choice is mostly about what you already run. Store details as of{" "}
            {formatAsOf(FACTS.vectorStores.asOf)}.
          </p>
        </Feedback>
      )}
      {done ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(point)}>
          {last ? "See your result" : "Next team"}
        </Button>
      ) : (
        <Button data-focus-next className="self-start" disabled={store === null || reason === null} onClick={() => setDone(true)}>
          Answer
        </Button>
      )}
    </div>
  );
}
