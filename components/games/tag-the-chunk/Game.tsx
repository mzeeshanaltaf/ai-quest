"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  chunkText,
  FIELDS,
  HEADER_ROUNDS,
  headerRank,
  headerText,
  MAX_SCORE,
  meets,
  REQUIREMENTS,
  type Field,
  type HeaderRound,
  type Requirement,
} from "./logic";

const TOTAL = REQUIREMENTS.length + HEADER_ROUNDS.length;

const labelOf = (id: Field) => FIELDS.find((f) => f.id === id)!.label;

export default function TagTheChunk({ onComplete }: GameProps) {
  const [requirements] = useState(() => shuffle(REQUIREMENTS, seededRandom(freshSeed())));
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
          {index < requirements.length
            ? `Round 1 of 2 · requirement ${index + 1} of ${requirements.length}`
            : `Round 2 of 2 · chunk ${index - requirements.length + 1} of ${HEADER_ROUNDS.length}`}
        </p>
      </div>
      {index < requirements.length ? (
        <ChooseFields key={requirements[index].id} requirement={requirements[index]} onNext={next} />
      ) : (
        <ChooseHeader key={index} round={HEADER_ROUNDS[index - requirements.length]} last={last} onNext={next} />
      )}
    </div>
  );
}

function ChooseFields({ requirement, onNext }: { requirement: Requirement; onNext: (point: number) => void }) {
  const [chosen, setChosen] = useState<ReadonlySet<Field>>(new Set());
  const [done, setDone] = useState(false);
  const right = meets(requirement, chosen);
  const missing = requirement.needed.filter((f) => !chosen.has(f));

  const toggle = (field: Field) => {
    if (done) return;
    const next = new Set(chosen);
    if (!next.delete(field)) next.add(field);
    setChosen(next);
  };

  const state = (field: Field): ChoiceState => {
    if (!done) return chosen.has(field) ? "selected" : "idle";
    if (requirement.needed.includes(field)) return "correct";
    return chosen.has(field) ? "selected" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{requirement.text}</p>
      <p className="text-[15px] text-soft">
        Which fields must each chunk carry for this? Pick what it needs, with at most one extra.
      </p>
      <div role="group" aria-label="Metadata fields" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FIELDS.map((field) => (
          <GameButton
            key={field.id}
            state={state(field.id)}
            aria-pressed={chosen.has(field.id)}
            aria-disabled={done}
            className="font-mono text-sm wrap-anywhere"
            onClick={() => toggle(field.id)}
          >
            {field.label}
          </GameButton>
        ))}
      </div>
      {done && (
        <Feedback
          tone={right ? "good" : "bad"}
          title={
            right
              ? "Right. 1 point."
              : missing.length > 0
                ? `It needs ${missing.map(labelOf).join(" and ")}.`
                : "Too many extras: keep what the job needs."
          }
        >
          {requirement.why}
        </Feedback>
      )}
      {done ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
          Next
        </Button>
      ) : (
        <Button data-focus-next className="self-start" disabled={chosen.size === 0} onClick={() => setDone(true)}>
          Check the fields
        </Button>
      )}
    </div>
  );
}

function ChooseHeader({ round, last, onNext }: { round: HeaderRound; last: boolean; onNext: (point: number) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const right = picked === round.right;
  const before = headerRank(round);

  const state = (i: number): ChoiceState => {
    if (!done) return "idle";
    return i === round.right ? "correct" : i === picked ? "wrong" : "dim";
  };
  const place = ({ rank, score }: { rank: number; score: number }) => `#${rank} of ${before.of} (score ${score.toFixed(2)})`;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-card border border-line-strong px-4 py-3">
        <p className="text-sm font-semibold text-soft">A chunk, on its own</p>
        <p className="text-lg">“{chunkText(round)}”</p>
      </div>
      <p className="text-[15px]">
        For the question <strong className="font-semibold">“{round.question}”</strong> it ranks {place(before)}. Which contextual
        header should be added to it before embedding?
      </p>
      <div role="group" aria-label="Contextual header" className="flex flex-col gap-2">
        {round.options.map((option, i) => (
          <GameButton key={headerText(option)} state={state(i)} aria-disabled={done} className="text-left" onClick={() => !done && setPicked(i)}>
            {headerText(option)}
          </GameButton>
        ))}
      </div>
      {done && (
        <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : "Another header fits this chunk."}>
          <p>
            With your header it ranks {place(headerRank(round, round.options[picked]))}.
            {!right && ` With “${headerText(round.options[round.right])}” it ranks ${place(headerRank(round, round.options[round.right]))}.`}
          </p>
          <p className="mt-1">{round.why}</p>
        </Feedback>
      )}
      {done && (
        <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
          {last ? "See your result" : "Next chunk"}
        </Button>
      )}
      <p className="text-sm text-soft">
        {TOY_EMBEDDING_LABEL} Here a lone chunk gets weights for its own words only, not for the document it came from.
      </p>
    </div>
  );
}
