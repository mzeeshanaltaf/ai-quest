"use client";

import { Check, Flag, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Feedback from "../kit/Feedback";
import ProgressDots from "../kit/ProgressDots";
import { formatScore, type GameProps } from "../kit/types";
import { ANSWERS } from "./config";
import { answerPoints, MAX_SCORE, totalScore } from "./logic";

export default function FactOrFabrication({ onComplete }: GameProps) {
  const [points, setPoints] = useState<number[]>([]);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);

  const index = checked ? points.length - 1 : points.length;
  const answer = ANSWERS[index];
  const fabrications = answer.claims.filter((c) => c.fabricated).length;
  const found = answer.claims.filter((c, i) => c.fabricated && flagged.has(i)).length;
  const wrong = flagged.size - found;
  const shares = points.map((p, i) => Math.max(0, p) / ANSWERS[i].claims.filter((c) => c.fabricated).length);

  const toggle = (i: number) => {
    if (checked) return;
    setFlagged((set) => {
      const next = new Set(set);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  };

  const next = () => {
    if (points.length === ANSWERS.length) {
      onComplete({ score: totalScore(points), max: MAX_SCORE });
      return;
    }
    setFlagged(new Set());
    setChecked(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={shares} total={ANSWERS.length} label="Answer" />
        <p className="text-sm text-soft">
          Answer {index + 1} of {ANSWERS.length}
        </p>
      </div>
      <p className="rounded-control bg-mist px-4 py-3 font-semibold">You asked: {answer.asked}</p>
      <p>
        The model answered confidently. Tap every claim you think is made up. There {fabrications === 1 ? "is 1" : `are ${fabrications}`}.
      </p>

      <ul className="flex flex-col gap-2">
        {answer.claims.map((claim, i) => {
          const on = flagged.has(i);
          const tone = !checked
            ? on
              ? "border-ink bg-intermediate-light/50"
              : "border-line bg-white hover:border-line-strong"
            : claim.fabricated
              ? "border-[#e0606a] bg-[#ffe9e8]"
              : "border-brand-dark bg-brand-light/30";
          const Icon = !checked ? Flag : claim.fabricated ? X : Check;
          return (
            <li key={claim.text}>
              <button
                type="button"
                aria-pressed={on}
                aria-disabled={checked}
                onClick={() => toggle(i)}
                className={`flex min-h-12 w-full items-start gap-3 rounded-control border-2 px-3 py-2.5 text-left text-base leading-snug aria-disabled:cursor-default ${tone}`}
              >
                <Icon
                  aria-hidden
                  className={`mt-0.5 size-4 shrink-0 ${!checked && !on ? "text-line-strong" : ""} ${!checked && on ? "fill-current" : ""}`}
                />
                <span>{claim.text}</span>
              </button>
              {checked && (
                <p className="mt-1 px-1 text-[15px] leading-relaxed">
                  <strong className={claim.fabricated ? "text-[#a5262f]" : "text-brand-ink"}>
                    {claim.fabricated ? (on ? "Made up, and you caught it." : "Made up. You missed it.") : on ? "True. You flagged it by mistake." : "True."}
                  </strong>{" "}
                  {claim.fabricated}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {!checked ? (
        <Button
          className="self-start"
          onClick={() => {
            setPoints((p) => [...p, answerPoints(answer, flagged)]);
            setChecked(true);
          }}
        >
          Check this answer
        </Button>
      ) : (
        <>
          <Feedback
            tone={found === fabrications && wrong === 0 ? "good" : "info"}
            title={`Found ${found} of ${fabrications}${wrong ? `, with ${wrong} true claim${wrong === 1 ? "" : "s"} flagged` : ""}.`}
          >
            Score so far: {formatScore(totalScore(points))} of {MAX_SCORE}.
          </Feedback>
          <Button data-focus-next className="self-start" onClick={next}>
            {points.length === ANSWERS.length ? "See your result" : "Next answer"}
          </Button>
        </>
      )}
    </div>
  );
}
