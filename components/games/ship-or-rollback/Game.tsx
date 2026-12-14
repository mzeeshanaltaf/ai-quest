"use client";

import { ArrowDown, ArrowUp, TriangleAlert } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { DECISIONS, SCENARIOS, type Decision, type Row, type Scenario } from "./config";
import { isWorse, MAX_SCORE, points, POINTS_PER_SCENARIO, totals } from "./logic";

export default function ShipOrRollback({ onComplete }: GameProps) {
  const [order] = useState(() => shuffle(SCENARIOS, seededRandom(freshSeed())));
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === order.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / POINTS_PER_SCENARIO)} total={order.length} label="Change" />
        <p className="text-right text-sm text-soft">
          Change {index + 1} of {order.length} · <span className="font-semibold">Illustrative results</span>
        </p>
      </div>
      <Review
        key={order[index].id}
        scenario={order[index]}
        last={last}
        onNext={(score) => {
          const all = [...scores, score];
          if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
          setIndex(index + 1);
        }}
      />
    </div>
  );
}

function Review({ scenario, last, onNext }: { scenario: Scenario; last: boolean; onNext: (score: number) => void }) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState<number | null>(null);
  const done = decision !== null && reason !== null;
  const score = done ? points(scenario, decision, reason) : 0;

  const state = <T,>(value: T, picked: T | null, answer: T): ChoiceState => {
    if (!done) return value === picked ? "selected" : "idle";
    if (value === answer) return "correct";
    return value === picked ? "wrong" : "dim";
  };

  return (
    <>
      <p className="text-lg font-semibold">{scenario.title}</p>
      <CodeBlock label="What changed" code={scenario.diff.join("\n")} wrap />
      <Results rows={scenario.rows} />
      {scenario.signal && (
        <p className="flex items-start gap-2 rounded-control border border-intermediate-dark bg-intermediate-light/50 px-3 py-2">
          <TriangleAlert aria-hidden className="mt-1 size-4 shrink-0 text-intermediate-ink" />
          <span className="min-w-0">
            <strong className="font-semibold">From production:</strong> {scenario.signal}
          </span>
        </p>
      )}

      <div>
        <p className="font-semibold">What do you do?</p>
        <div role="group" aria-label="Decision" className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(DECISIONS) as Decision[]).map((value) => (
            <GameButton
              key={value}
              state={state(value, decision, scenario.decision)}
              aria-pressed={decision === value}
              aria-disabled={done}
              onClick={() => !done && setDecision(value)}
            >
              {DECISIONS[value]}
            </GameButton>
          ))}
        </div>
      </div>

      {decision !== null && (
        <div>
          <p className="font-semibold">Why?</p>
          <div role="group" aria-label="Reason" className="mt-1 flex flex-col gap-2">
            {scenario.reasons.map((option, i) => (
              <GameButton
                key={option.text}
                state={state<number | null>(i, reason, scenario.answer)}
                aria-disabled={done}
                className="w-full justify-start text-left font-medium"
                onClick={() => !done && setReason(i)}
              >
                {option.text}
              </GameButton>
            ))}
          </div>
        </div>
      )}

      {done && (
        <>
          <Feedback
            tone={score === POINTS_PER_SCENARIO ? "good" : score > 0 ? "info" : "bad"}
            title={`${score} of ${POINTS_PER_SCENARIO} points. ${DECISIONS[scenario.decision]}.`}
          >
            {reason !== scenario.answer && <p className="mb-1">{scenario.reasons[reason].why}</p>}
            <p>{scenario.reasons[scenario.answer].why}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(score)}>
            {last ? "See your result" : "Next change"}
          </Button>
        </>
      )}
    </>
  );
}

/** The test results by category. A drop is marked with an arrow and a word, not only color. */
function Results({ rows }: { rows: Row[] }) {
  const sum = totals(rows);
  const cell = (value: number | null, of: number) => (value === null ? "not run" : `${value}/${of}`);
  return (
    <table className="w-full max-w-md text-[15px] tabular-nums">
      <caption className="mb-1 text-left text-sm font-semibold text-soft">Test cases passed</caption>
      <thead>
        <tr className="border-b border-line-strong text-left text-sm">
          <th className="py-1 pr-2 font-semibold">Category</th>
          <th className="py-1 pr-2 font-semibold">Before</th>
          <th className="py-1 font-semibold">With the change</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.category} className="border-b border-line">
            <th scope="row" className="py-1 pr-2 text-left font-normal">
              {row.category}
            </th>
            <td className="py-1 pr-2">{cell(row.before, row.of)}</td>
            <td className={`py-1 ${isWorse(row) ? "font-semibold text-[#a5262f]" : ""}`}>
              <span className="inline-flex items-center gap-1">
                {cell(row.after, row.of)}
                {isWorse(row) ? (
                  <>
                    <ArrowDown aria-hidden className="size-4" />
                    worse
                  </>
                ) : (
                  row.after !== null &&
                  row.after > row.before && (
                    <>
                      <ArrowUp aria-hidden className="size-4" />
                      <span className="sr-only">better</span>
                    </>
                  )
                )}
              </span>
            </td>
          </tr>
        ))}
        {rows.length > 1 && (
          <tr className="font-semibold">
            <th scope="row" className="py-1 pr-2 text-left">
              Total
            </th>
            <td className="py-1 pr-2">{cell(sum.before, sum.of)}</td>
            <td className="py-1">{cell(sum.after, sum.of)}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
