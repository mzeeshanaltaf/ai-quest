"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { TOY_RERANKER_LABEL } from "@/lib/rag/rerank";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  CATEGORIES,
  decisions,
  exercises,
  LIST_K,
  MAX_SCORE,
  METRIC_LABELS,
  percent,
  table,
  TOP_K,
  type Row,
} from "./logic";

export default function RetrievalLab({ onComplete }: GameProps) {
  const [data] = useState(() => {
    const rows = table();
    return { exercises: exercises(), rows, decisions: decisions(rows) };
  });
  const [results, setResults] = useState<boolean[]>([]);
  const index = results.length;
  const reading = index < data.exercises.length;
  const rounds = data.exercises.length + data.decisions.length;
  const top = useFocusOnChange<HTMLDivElement>(index);

  const next = (right: boolean) => {
    const all = [...results, right];
    if (all.length === rounds) return onComplete({ score: all.filter(Boolean).length, max: MAX_SCORE });
    setResults(all);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results.map(Number)} total={rounds} label="Question" />
        <p className="text-sm text-soft">
          {reading
            ? `Round 1 of 2 · list ${index + 1} of ${data.exercises.length}`
            : `Round 2 of 2 · decision ${index - data.exercises.length + 1} of ${data.decisions.length}`}
        </p>
      </div>

      {reading ? (
        <ReadList key={index} item={data.exercises[index]} last={index === data.exercises.length - 1} onNext={next} />
      ) : (
        <>
          <Results rows={data.rows} />
          <Decide
            key={index}
            decision={data.decisions[index - data.exercises.length]}
            last={index === rounds - 1}
            onNext={next}
          />
        </>
      )}
      <p className="text-sm text-soft">
        {TOY_EMBEDDING_LABEL} {reading ? "" : TOY_RERANKER_LABEL} The metrics are computed.
      </p>
    </div>
  );
}

function ReadList({ item, last, onNext }: { item: ReturnType<typeof exercises>[number]; last: boolean; onNext: (right: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const right = picked === item.answer;

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{item.text}”</p>
      <p>
        The top {LIST_K} results. The ticked ones are right. There are <strong className="font-semibold">{item.total}</strong> right
        chunks in the whole index.
      </p>
      <ol className="flex flex-col gap-1.5">
        {item.hits.map((hit, i) => (
          <li key={hit.item.id} className="flex items-start gap-2 rounded-control border border-line px-3 py-2 text-[15px] leading-snug">
            <span className="font-mono">#{hit.rank}</span>
            <span className="min-w-0 flex-1 wrap-anywhere">{hit.item.text}</span>
            {item.relevant[i] ? (
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink">
                <Check aria-hidden className="size-4" />
                Right
              </span>
            ) : (
              <span className="shrink-0 text-sm text-soft">Not it</span>
            )}
          </li>
        ))}
      </ol>
      <fieldset>
        <legend className="mb-1 font-semibold">What is {METRIC_LABELS[item.metric]}?</legend>
        <div className="flex flex-wrap gap-2">
          {[...item.options].sort().map((option) => (
            <GameButton
              key={option}
              state={picked === null ? "idle" : option === item.answer ? "correct" : option === picked ? "wrong" : "dim"}
              aria-disabled={picked !== null}
              className="min-w-24"
              onClick={() => {
                if (picked === null) setPicked(option);
              }}
            >
              {option}
            </GameButton>
          ))}
        </div>
      </fieldset>
      {picked !== null && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `It is ${item.answer}.`}>
            <p>{item.how}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(right)}>
            {last ? "Round 2: compare configurations" : "Next list"}
          </Button>
        </>
      )}
    </div>
  );
}

/** One card per configuration, so the table reads on a phone. */
function Results({ rows }: { rows: Row[] }) {
  return (
    <div>
      <p className="font-semibold">
        12 test questions, top {TOP_K}. Recall is the share of the evidence that came back; MRR is how high the first right chunk
        was.
      </p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-3">
        {rows.map((row) => (
          <li key={row.id} className="min-w-0 rounded-control border-2 border-line-strong px-3 py-2">
            <p className="font-semibold">
              {row.id}: {row.label}
            </p>
            <dl className="mt-1 text-[15px] tabular-nums">
              {CATEGORIES.map((category) => (
                <div key={category} className="flex justify-between gap-2">
                  <dt>{category}</dt>
                  <dd className="font-semibold">{percent(row.byCategory[category])}</dd>
                </div>
              ))}
              <div className="mt-1 flex justify-between gap-2 border-t border-line pt-1">
                <dt>All: recall@{TOP_K}</dt>
                <dd className="font-semibold">{percent(row.recall)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>All: MRR</dt>
                <dd className="font-semibold">{row.mrr.toFixed(2)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Decide({ decision, last, onNext }: { decision: ReturnType<typeof decisions>[number]; last: boolean; onNext: (right: boolean) => void }) {
  const [correct, setCorrect] = useState<boolean | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <PickOne label={decision.question} options={decision.options} answer={decision.answer} onPick={setCorrect} />
      {correct !== null && (
        <Button data-focus-next className="self-start" onClick={() => onNext(correct)}>
          {last ? "See your result" : "Next decision"}
        </Button>
      )}
    </div>
  );
}
