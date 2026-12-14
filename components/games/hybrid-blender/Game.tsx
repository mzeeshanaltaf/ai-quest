"use client";

import { Check, KeyRound, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import type { Hit } from "@/lib/rag/search";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import type { Chunk } from "@/lib/rag/types";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  blend,
  BLEND_POINTS,
  isRight,
  lists,
  MAX_SCORE,
  MODE_LABELS,
  MODES,
  QUERIES,
  rankOf,
  RUNS,
  STEP,
  TOP,
  winners,
  type Mode,
  type Query,
} from "./logic";

export default function HybridBlender({ onComplete }: GameProps) {
  const [results, setResults] = useState<boolean[]>([]);
  const [blending, setBlending] = useState(false);
  const top = useFocusOnChange<HTMLDivElement>(blending ? "blend" : results.length);
  const points = results.filter(Boolean).length;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      {blending ? (
        <Blend onDone={(extra) => onComplete({ score: points + extra, max: MAX_SCORE })} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <ProgressDots results={results.map(Number)} total={QUERIES.length} label="Question" />
            <p className="text-sm text-soft">
              Round 1 of 2 · question {results.length + 1} of {QUERIES.length}
            </p>
          </div>
          <Predict
            key={results.length}
            query={QUERIES[results.length]}
            last={results.length === QUERIES.length - 1}
            onNext={(right) => {
              const all = [...results, right];
              if (all.length === QUERIES.length) {
                setResults(all);
                setBlending(true);
              } else setResults(all);
            }}
          />
        </>
      )}
      <p className="text-sm text-soft">{TOY_EMBEDDING_LABEL} The keyword ranking (BM25) and the merging are real. All six search everything a member of staff may read.</p>
    </div>
  );
}

const SCORE_FORMAT: Record<Mode, (score: number) => string> = {
  keyword: (s) => s.toFixed(2),
  vector: (s) => s.toFixed(2),
  hybrid: (s) => s.toFixed(4),
};

function Ranked({ mode, hits, query }: { mode: Mode; hits: Hit<Chunk>[]; query: Query }) {
  const rank = rankOf(hits, query.evidence);
  const found = rank !== null && rank <= TOP;
  return (
    <div className="min-w-0 rounded-control border border-line-strong p-3">
      <p className="flex items-center justify-between gap-2 font-semibold">
        {MODE_LABELS[mode]}
        <span className={`inline-flex items-center gap-1 text-sm ${found ? "text-brand-ink" : "text-[#a5262f]"}`}>
          {found ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
          {found ? `Answer at #${rank}` : rank ? `Answer at #${rank}` : "Answer not listed"}
        </span>
      </p>
      <ol className="mt-1 flex flex-col gap-1">
        {hits.slice(0, TOP).map((hit) => {
          const holds = query.evidence.some((id) => hit.item.sentenceIds.includes(id));
          return (
            <li key={hit.item.id} className={`flex items-start gap-1.5 text-[13px] leading-snug ${holds ? "font-semibold" : ""}`}>
              <span className="font-mono">#{hit.rank}</span>
              <span className="min-w-0 flex-1 wrap-anywhere">
                {holds && <KeyRound aria-label="Holds the answer:" className="mr-1 inline size-3.5 text-brand-ink" />}
                {hit.item.meta.title} · {hit.item.section}
              </span>
              <span className="tabular-nums text-soft">{SCORE_FORMAT[mode](hit.score)}</span>
            </li>
          );
        })}
      </ol>
      {hits.length === 0 && <p className="text-[13px] text-soft">No chunk shares a word.</p>}
    </div>
  );
}

function Predict({ query, last, onNext }: { query: Query; last: boolean; onNext: (right: boolean) => void }) {
  const [picked, setPicked] = useState<Mode[]>([]);
  const [done, setDone] = useState(false);
  const right = done && isRight(query, picked);
  const answer = winners(query);
  const found = done ? lists(query) : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="text-sm font-semibold">{query.kind}</p>
        <p className="text-lg">“{query.text}”</p>
      </div>
      <fieldset>
        <legend className="mb-1 font-semibold">
          Which searches put the chunk with the answer in their top {TOP}? Pick every one you think does.
        </legend>
        <div className="flex flex-wrap gap-2">
          {MODES.map((mode) => (
            <GameButton
              key={mode}
              aria-pressed={picked.includes(mode)}
              aria-disabled={done}
              state={
                !done ? (picked.includes(mode) ? "selected" : "idle") : answer.includes(mode) ? "correct" : picked.includes(mode) ? "wrong" : "dim"
              }
              onClick={() => {
                if (!done) setPicked((p) => (p.includes(mode) ? p.filter((m) => m !== mode) : [...p, mode]));
              }}
            >
              {MODE_LABELS[mode]}
            </GameButton>
          ))}
        </div>
      </fieldset>

      {found && (
        <>
          <div className="grid gap-2 sm:grid-cols-3">
            {MODES.map((mode) => (
              <Ranked key={mode} mode={mode} hits={found[mode]} query={query} />
            ))}
          </div>
          <Feedback
            tone={right ? "good" : "bad"}
            title={
              right
                ? "Right. 1 point."
                : `Not quite. ${answer.length ? `Found by: ${answer.map((m) => MODE_LABELS[m]).join(", ")}.` : "None of them found it."}`
            }
          >
            <p>{query.note}</p>
          </Feedback>
        </>
      )}

      {done ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(right)}>
          {last ? "Round 2: blend them" : "Next question"}
        </Button>
      ) : (
        <Button data-focus-next className="self-start" onClick={() => setDone(true)}>
          Show the three lists
        </Button>
      )}
    </div>
  );
}

const share = (weight: number) => `keyword ${Math.round((1 - weight) * 100)}%, vector ${Math.round(weight * 100)}%`;

function Blend({ onDone }: { onDone: (points: number) => void }) {
  const [weight, setWeight] = useState(0);
  const [runs, setRuns] = useState(0);
  const [shown, setShown] = useState<{ weight: number; rows: ReturnType<typeof blend> } | null>(null);
  const passed = shown?.rows.every((r) => r.ok) ?? false;
  const over = passed || runs === RUNS;

  const run = () => {
    const rows = blend(weight);
    setRuns((n) => n + 1);
    setShown({ weight, rows });
    announce(`${rows.filter((r) => r.ok).length} of ${rows.length} questions have the answer in the top ${TOP}.`);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold">
        Round 2: instead of ranks, mix the two searches&apos; scores. Find one mix that puts the answer in the top {TOP} for all
        six questions. You have {RUNS} tries.
      </p>
      <Slider
        label="The mix"
        value={weight}
        min={0}
        max={1}
        step={STEP}
        display={share(weight)}
        disabled={over}
        onChange={setWeight}
      />
      {shown && (
        <div className="rounded-control border border-line px-3 py-2">
          <p className="text-sm font-semibold">
            Try {runs} of {RUNS}: {share(shown.weight)}
          </p>
          <ul className="mt-1 flex flex-col gap-1">
            {shown.rows.map(({ query, rank, ok }) => (
              <li key={query.id} className="flex items-start gap-2 text-[15px] leading-snug">
                {ok ? (
                  <Check aria-label="Passes:" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                ) : (
                  <X aria-label="Fails:" className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                )}
                <span className="min-w-0 flex-1">
                  {query.text} <span className="text-soft">({query.kind.toLowerCase()})</span>
                </span>
                <span className="shrink-0 tabular-nums">{rank ? `#${rank}` : "not listed"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {over && (
        <Feedback tone={passed ? "good" : "bad"} title={passed ? `All six pass. ${BLEND_POINTS} points.` : "No tries left."}>
          <p>
            {passed
              ? "Only a narrow range works: too much vector loses the codes, too much keyword loses the paraphrases. On your own documents, tune the weight on a test set."
              : "A mix of about 40% keyword and 60% vector passes all six. Too much vector loses the codes, too much keyword loses the paraphrases."}
          </p>
        </Feedback>
      )}
      {over ? (
        <Button data-focus-next className="self-start" onClick={() => onDone(passed ? BLEND_POINTS : 0)}>
          See your result
        </Button>
      ) : (
        <Button data-focus-next className="self-start" onClick={run}>
          Try this mix
        </Button>
      )}
    </div>
  );
}
