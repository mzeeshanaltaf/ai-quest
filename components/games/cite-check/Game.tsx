"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ANSWERS, MAX_SCORE, verdict, VERDICT_LABELS, VERDICTS, type Answer, type Verdict } from "./logic";

export default function CiteCheck({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const index = scores.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === ANSWERS.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 3)} total={ANSWERS.length} label="Answer" />
        <p className="text-sm text-soft">
          Answer {index + 1} of {ANSWERS.length} · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      <Review
        key={ANSWERS[index].id}
        answer={ANSWERS[index]}
        last={last}
        onNext={(points) => {
          const all = [...scores, points];
          if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
        }}
      />
    </div>
  );
}

function Review({ answer, last, onNext }: { answer: Answer; last: boolean; onNext: (points: number) => void }) {
  const [picks, setPicks] = useState<(Verdict | null)[]>(answer.claims.map(() => null));
  const [done, setDone] = useState(false);
  const truth = answer.claims.map((claim) => verdict(claim, answer.sources));
  const points = picks.filter((pick, i) => pick === truth[i]).length;
  const ready = picks.every(Boolean);

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{answer.question}”</p>
      <div>
        <p className="font-semibold">Sources sent to the model</p>
        <ul className="mt-1 flex flex-col gap-2">
          {answer.sources.map((source, i) => (
            <li key={source.id} className="rounded-control border border-line-strong px-3 py-2">
              <p className="text-sm font-semibold">
                <span className="mr-1.5 font-mono">[{i + 1}]</span>
                {source.meta.title} · {source.section}
              </p>
              <p className="mt-0.5 text-[15px] leading-relaxed">{source.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <ol className="flex flex-col gap-3">
        {answer.claims.map((claim, i) => (
          <li key={claim.text} className="rounded-control border-2 border-line px-3 py-2">
            <p>
              <span className="font-semibold">Sentence {i + 1}.</span> {claim.text} <span className="font-mono">[{claim.cite}]</span>
            </p>
            <div role="group" aria-label={`Verdict for sentence ${i + 1}`} className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {VERDICTS.map((option) => (
                <GameButton
                  key={option}
                  aria-pressed={picks[i] === option}
                  aria-disabled={done}
                  state={
                    !done ? (picks[i] === option ? "selected" : "idle") : truth[i] === option ? "correct" : picks[i] === option ? "wrong" : "dim"
                  }
                  className="text-[15px]"
                  onClick={() => {
                    if (!done) setPicks((p) => p.map((v, j) => (j === i ? option : v)));
                  }}
                >
                  {VERDICT_LABELS[option]}
                </GameButton>
              ))}
            </div>
            {done && (
              <p className="mt-2 flex items-start gap-1.5 text-[15px]">
                {picks[i] === truth[i] ? (
                  <Check aria-label="Right:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                ) : (
                  <X aria-label={`Wrong, it is ${VERDICT_LABELS[truth[i]]}:`} className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                )}
                <span className="min-w-0">{claim.why}</span>
              </p>
            )}
          </li>
        ))}
      </ol>

      {done && (
        <Feedback tone={points === 3 ? "good" : points > 0 ? "info" : "bad"} title={`${points} of 3 right.`}>
          <p>Code can check that an ID was sent and that a quote is there. Whether the source supports the claim takes reading.</p>
        </Feedback>
      )}
      {done ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(points)}>
          {last ? "See your result" : "Next answer"}
        </Button>
      ) : (
        <Button data-focus-next className="self-start" disabled={!ready} onClick={() => setDone(true)}>
          Check the citations
        </Button>
      )}
    </div>
  );
}
