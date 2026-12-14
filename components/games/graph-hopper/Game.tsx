"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import GraphMap, { GraphLegend } from "@/components/rag/GraphMap";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { exact, searchGraph } from "@/lib/rag/ann";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  BATCHES,
  BREADTH,
  CHOICES,
  GRAPH,
  K,
  MAX_SCORE,
  measure,
  RUNS_PER_BATCH,
  SITUATIONS,
  TARGET_RECALL,
  type Batch,
  type Choice,
  type Situation,
} from "./logic";

const TOTAL = BATCHES.length + SITUATIONS.length;

export default function GraphHopper({ onComplete }: GameProps) {
  /** The score share of each finished part, and its points. */
  const [done, setDone] = useState<{ share: number; points: number }[]>([]);
  const index = done.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === TOTAL - 1;

  const next = (points: number, max: number) => {
    const all = [...done, { points, share: points / max }];
    if (last) return onComplete({ score: all.reduce((sum, d) => sum + d.points, 0), max: MAX_SCORE });
    setDone(all);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={done.map((d) => d.share)} total={TOTAL} />
        <p className="text-sm text-soft">
          {index < BATCHES.length
            ? `Round 1 of 2 · batch ${index + 1} of ${BATCHES.length}`
            : `Round 2 of 2 · situation ${index - BATCHES.length + 1} of ${SITUATIONS.length}`}
        </p>
      </div>
      {index < BATCHES.length ? (
        <Tune key={BATCHES[index].id} batch={BATCHES[index]} onNext={(points) => next(points, 2)} />
      ) : (
        <Judge key={index} situation={SITUATIONS[index - BATCHES.length]} last={last} onNext={(points) => next(points, 1)} />
      )}
    </div>
  );
}

function Tune({ batch, onNext }: { batch: Batch; onNext: (points: number) => void }) {
  const [breadth, setBreadth] = useState(BREADTH.min);
  const [runs, setRuns] = useState<number[]>([]);
  const ran = runs.at(-1);
  const result = ran === undefined ? null : measure(batch, ran);
  const best = Math.max(0, ...runs.map((b) => measure(batch, b).points));
  const finished = best === 2 || runs.length >= RUNS_PER_BATCH;
  /** The map shows the batch's first question. */
  const query = batch.queries[0];
  const shown = ran === undefined ? null : searchGraph(GRAPH, query, K, ran);
  const truth = exact(GRAPH.points, query, K);

  const run = () => {
    const next = measure(batch, breadth);
    setRuns([...runs, breadth]);
    announce(
      `Recall ${Math.round(next.recall * 100)} percent, ${next.computations} distance computations. ${next.points === 2 ? "Both targets met." : next.found ? "Recall met, over budget." : "Recall too low."}`,
    );
  };

  const row = (label: string, value: string, ok: boolean | undefined, target: string) => (
    <div className="flex items-center gap-2 rounded-control border border-line px-3 py-2">
      {ok === undefined ? (
        <span aria-hidden className="size-4 shrink-0" />
      ) : ok ? (
        <Check aria-label="Met:" className="size-4 shrink-0 text-brand-ink" />
      ) : (
        <X aria-label="Missed:" className="size-4 shrink-0 text-[#a5262f]" />
      )}
      <span className="min-w-0 flex-1">
        {label}
        <span className="block text-sm text-soft">{target}</span>
      </span>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-lg font-semibold">{batch.title}</p>
        <p className="text-[15px] text-soft">
          {batch.queries.length} questions, each looking for its {K} nearest of {GRAPH.points.length} points. Get the recall up
          without doing more work than the budget allows.
        </p>
      </div>
      <div aria-hidden>
        <GraphMap
          graph={GRAPH}
          query={query}
          measured={shown ? new Set(shown.measured) : undefined}
          truth={shown ? truth : []}
          found={shown?.found}
        />
      </div>
      <GraphLegend />
      <Slider
        label="Search breadth"
        value={breadth}
        {...BREADTH}
        step={1}
        onChange={setBreadth}
        display={String(breadth)}
        disabled={finished}
      />
      <div className="grid gap-2 sm:grid-cols-2">
        {row(
          "Recall",
          result ? `${Math.round(result.recall * 100)}%` : "–",
          result?.found,
          `Target: at least ${TARGET_RECALL * 100}%`,
        )}
        {row("Computations", result ? String(result.computations) : "–", result?.cheap, `Budget: ${batch.budget} a question`)}
      </div>
      {result && (
        <p className="text-[15px]">
          At breadth {ran}, averaged over {batch.queries.length} questions.{" "}
          {result.points === 2
            ? "Both targets met."
            : result.found
              ? "Recall is met, but it costs more than it needs to."
              : "Too many true neighbours are missed."}
        </p>
      )}
      <p className="font-semibold">
        Best so far: {best} of 2. Runs left: {RUNS_PER_BATCH - runs.length}.
      </p>
      <div className="flex flex-wrap gap-3">
        {!finished && (
          <Button data-focus-next onClick={run}>
            Run the batch
          </Button>
        )}
        {runs.length > 0 && (
          <Button variant={finished ? "primary" : "secondary"} data-focus-next={finished ? true : undefined} onClick={() => onNext(best)}>
            Next
          </Button>
        )}
      </div>
      <p className="text-sm text-soft">Simplified: one layer of links; real HNSW indexes have several. The points are made up.</p>
    </div>
  );
}

function Judge({ situation, last, onNext }: { situation: Situation; last: boolean; onNext: (points: number) => void }) {
  const [picked, setPicked] = useState<Choice | null>(null);
  const done = picked !== null;
  const right = done && situation.right.includes(picked);
  const state = (choice: Choice): ChoiceState => {
    if (!done) return "idle";
    return situation.right.includes(choice) ? "correct" : choice === picked ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{situation.text}</p>
      <p className="font-semibold">How would you search it?</p>
      <div role="group" aria-label="How would you search it?" className="flex flex-col gap-2">
        {CHOICES.map((choice) => (
          <GameButton key={choice.id} state={state(choice.id)} aria-disabled={done} onClick={() => !done && setPicked(choice.id)}>
            {choice.label}
          </GameButton>
        ))}
      </div>
      {done && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : "There is a better fit."}>
            {situation.why}
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
            {last ? "See your result" : "Next situation"}
          </Button>
        </>
      )}
    </div>
  );
}
