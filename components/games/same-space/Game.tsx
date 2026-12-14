"use client";

import { useState } from "react";
import { ScoreBar } from "@/components/rag/ChunkCard";
import Button from "@/components/ui/Button";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CASES, closest, KIND_LABELS, MAX_SCORE, MISTAKES, scores, type SpaceCase } from "./logic";

export default function SameSpace({ onComplete }: GameProps) {
  const [{ cases, mistakes }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return {
      cases: CASES.map((c) => ({ spaceCase: c, order: shuffle([0, 1, 2], rng) })),
      // PickOne keeps options in the order given, so shuffle them here and follow the answer.
      mistakes: MISTAKES.map((m) => {
        const options = shuffle(m.options, rng);
        return { ...m, options, answer: options.indexOf(m.options[m.answer]) };
      }),
    };
  });
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const [picked, setPicked] = useState<boolean | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const total = cases.length + mistakes.length;
  const last = index === total - 1;

  const next = () => {
    const all = [...results, Number(picked)];
    if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    setResults(all);
    setPicked(null);
    setIndex(index + 1);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results} total={total} />
        <p className="text-sm text-soft">
          {index < cases.length
            ? `Round 1 of 2 · question ${index + 1} of ${cases.length}`
            : `Round 2 of 2 · mistake ${index - cases.length + 1} of ${mistakes.length}`}
        </p>
      </div>

      {index < cases.length ? (
        <Guess key={index} {...cases[index]} picked={picked !== null} onPick={setPicked} />
      ) : (
        <PickOne
          key={index}
          label={mistakes[index - cases.length].question}
          options={mistakes[index - cases.length].options}
          answer={mistakes[index - cases.length].answer}
          onPick={setPicked}
        />
      )}

      {picked !== null && (
        <Button data-focus-next className="self-start" onClick={next}>
          {last ? "See your result" : "Next"}
        </Button>
      )}
      <p className="text-sm text-soft">{TOY_EMBEDDING_LABEL}</p>
    </div>
  );
}

function Guess({
  spaceCase,
  order,
  picked,
  onPick,
}: {
  spaceCase: SpaceCase;
  order: number[];
  picked: boolean;
  onPick: (correct: boolean) => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const all = scores(spaceCase);
  const best = closest(spaceCase);

  const state = (i: number): ChoiceState => {
    if (!picked) return "idle";
    return i === best ? "correct" : i === choice ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{spaceCase.question}”</p>
      <p className="font-semibold">Which chunk will land closest to the question?</p>
      <div role="group" aria-label="Chunks" className="flex flex-col gap-2">
        {order.map((i) => (
          <GameButton
            key={spaceCase.candidates[i].text}
            state={state(i)}
            aria-disabled={picked}
            className="w-full flex-col items-stretch! gap-1! text-left font-medium"
            onClick={() => {
              if (picked) return;
              setChoice(i);
              onPick(i === best);
            }}
          >
            <span>{spaceCase.candidates[i].text}</span>
            {picked && (
              <span className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
                <span className="text-soft">{KIND_LABELS[spaceCase.candidates[i].kind]}</span>
                <ScoreBar score={all[i]} />
              </span>
            )}
          </GameButton>
        ))}
      </div>
      {picked && (
        <Feedback tone={choice === best ? "good" : "bad"} title={choice === best ? "Right. 1 point." : "Not the closest one."}>
          <p>The closest chunk means the same thing, whatever words it uses. Sharing a word isn&apos;t enough.</p>
        </Feedback>
      )}
    </div>
  );
}
