"use client";

import { useState } from "react";
import { formatMs } from "@/components/anim/Waterfall";
import Button from "@/components/ui/Button";
import { TTFT_TARGET_MS } from "@/data/topics/ai-observability/incidents";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import Choice from "../kit/Choice";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { bestSlice, DIMENSIONS, FIXES, isSlice, panels, periodViews, type PeriodView } from "./logic";
import { MAX_SCORE } from "./max";

const roundOne = (): PickRound[] =>
  panels().map((p) => ({
    id: p.id,
    prompt: (
      <div className="rounded-card border border-line px-4 py-3">
        <p className="font-semibold">{p.title}</p>
        <dl className="mt-1.5 flex flex-col gap-0.5 font-mono text-sm">
          {p.rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt>{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-1.5 text-xs text-soft">Illustrative: simulated timings. The statistics are computed.</p>
      </div>
    ),
    question: p.question,
    options: p.options,
    answer: p.answer,
  }));

const FIX_IDS = Object.keys(FIXES) as (keyof typeof FIXES)[];
const ROWS_SHOWN = 6;

function Period({ view, onDone }: { view: PeriodView; onDone: (points: number) => void }) {
  const [dimension, setDimension] = useState<string>(DIMENSIONS[0]);
  const [picked, setPicked] = useState<{ dimension: string; value: string } | null>(null);
  const [fixed, setFixed] = useState<boolean | null>(null);
  const rows = view.scores
    .filter((s) => s.dimension === dimension)
    .sort((a, b) => b.p95 - a.p95)
    .slice(0, ROWS_SHOWN);
  const right = picked !== null && isSlice(view, picked.dimension, picked.value);
  const best = bestSlice(view);
  const slow = view.scores.filter((s) => s.dimension === DIMENSIONS[0]).reduce((n, s) => n + s.slow, 0);

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3 text-base">
        <span className="font-semibold">{view.period.label}:</span> p95 time to first token was {formatMs(view.p95)}. {slow} of {view.count} replies took over {formatMs(TTFT_TARGET_MS)}. Which slice is it?
      </p>
      <Choice legend="Group by" options={DIMENSIONS.map((d) => ({ value: d, label: d }))} value={dimension} onChange={setDimension} />
      <div role="group" aria-label={`Replies grouped by ${dimension}`} className="flex flex-col gap-1.5">
        {rows.map((s) => {
          const chosen = picked?.dimension === s.dimension && picked.value === s.value;
          return (
            <GameButton
              key={s.value}
              state={chosen ? (right ? "correct" : "wrong") : picked ? "dim" : "idle"}
              aria-disabled={picked !== null}
              className="w-full flex-wrap justify-between gap-x-3 text-left text-sm"
              onClick={() => picked === null && setPicked({ dimension: s.dimension, value: s.value })}
            >
              <span className="min-w-0 font-mono wrap-anywhere">{s.value}</span>
              <span className="font-medium">
                p95 {formatMs(s.p95)} · {s.slow} of {s.items.length} slow
              </span>
            </GameButton>
          );
        })}
      </div>
      {picked && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "That's the slice. 1 point." : "Not the slice behind it."}>
            <p>
              {best.dimension} = {best.value} holds {best.slow} of the {slow} slow replies, and {best.slow} of its {best.items.length} are slow.
              {right ? "" : " A high p95 isn't enough: look for the slice that holds most of the slow ones and little else."}
            </p>
          </Feedback>
          <PickOne
            label={`Which fix fits ${best.dimension} = ${best.value}?`}
            options={FIX_IDS.map((id) => ({ text: FIXES[id].text, why: id === view.period.fix ? FIXES[id].why : "That fixes a different problem." }))}
            answer={FIX_IDS.indexOf(view.period.fix)}
            onPick={setFixed}
          />
        </>
      )}
      {fixed !== null && (
        <Button data-focus-next className="self-start" onClick={() => onDone(Number(right) + Number(fixed))}>
          Continue
        </Button>
      )}
    </div>
  );
}

function Hunt({ onDone }: { onDone: (score: number) => void }) {
  const [views] = useState(periodViews);
  const [points, setPoints] = useState<number[]>([]);
  const index = points.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={points.map((p) => p / 2)} total={views.length} label="Slow spell" />
        <p className="text-sm text-soft">
          Round 2 of 2 · spell {index + 1} of {views.length}
        </p>
      </div>
      <Period
        key={views[index].period.id}
        view={views[index]}
        onDone={(p) => {
          const all = [...points, p];
          if (all.length === views.length) return onDone(all.reduce((a, b) => a + b, 0));
          setPoints(all);
        }}
      />
      <p className="text-sm text-soft">{SIMULATED_TRAFFIC_LABEL}</p>
    </div>
  );
}

export default function P95Hunter({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(roundOne);
  return first === null ? (
    <PickRounds key="one" rounds={one} label="Panel" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Hunt onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
