"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import { ChunkText } from "@/components/rag/ChunkCard";
import Button from "@/components/ui/Button";
import { docById } from "@/data/topics/rag/corpus";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import { TOKENIZER_LABEL } from "@/lib/tokenizer";
import { announce } from "@/lib/announce";
import Choice from "../kit/Choice";
import ProgressDots from "../kit/ProgressDots";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  chop,
  MAX_SCORE,
  passes,
  ROUNDS,
  RUNS_PER_ROUND,
  runTest,
  SIZE,
  START,
  STRATEGIES,
  VERDICTS,
  type Result,
  type Round,
  type Settings,
} from "./logic";

export default function ChunkChopper({ onComplete }: GameProps) {
  const [index, setIndex] = useState(0);
  const [bests, setBests] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === ROUNDS.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={bests.map((b) => b / ROUNDS[0].questions.length)} total={ROUNDS.length} />
        <p className="text-sm text-soft">
          Document {index + 1} of {ROUNDS.length}
        </p>
      </div>
      <RoundView
        key={ROUNDS[index].docId}
        round={ROUNDS[index]}
        last={last}
        onNext={(best) => {
          const all = [...bests, best];
          if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setBests(all);
          setIndex(index + 1);
        }}
      />
      <p className="text-sm text-soft">
        {TOY_EMBEDDING_LABEL} Token counts: {TOKENIZER_LABEL}.
      </p>
    </div>
  );
}

function RoundView({ round, last, onNext }: { round: Round; last: boolean; onNext: (best: number) => void }) {
  const [settings, setSettings] = useState<Settings>(START);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  /** The last test, and whether the settings have changed since. */
  const [tested, setTested] = useState<{ settings: Settings; results: Result[] } | null>(null);
  const chunks = chop(round, settings);
  const current = tested?.settings === settings ? tested.results : null;
  const total = round.questions.length;
  const finished = runs >= RUNS_PER_ROUND || best === total;
  const title = docById(round.docId).meta.title;
  const change = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));

  const test = () => {
    const results = runTest(round, settings);
    const score = passes(results);
    setRuns(runs + 1);
    setBest(Math.max(best, score));
    setTested({ settings, results });
    announce(`${score} of ${total} questions pass.`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-lg font-semibold">{title}</p>
        <p className="text-[15px] text-soft">
          {round.brief} Each question sends only its top chunk, which may have at most {round.budget} tokens.
        </p>
      </div>
      <ul className="list-disc pl-5 text-[15px]">
        {round.questions.map((q) => (
          <li key={q.id}>{q.text}</li>
        ))}
      </ul>

      <Choice legend="How to cut" options={STRATEGIES} value={settings.strategy} onChange={(strategy) => change({ strategy })} />
      <Slider
        label={settings.strategy === "fixed" ? "Chunk size" : "Largest chunk"}
        value={settings.size}
        {...SIZE}
        onChange={(size) => change({ size })}
        display={`${settings.size} tokens`}
      />
      <Choice
        legend="Overlap"
        options={[
          { value: "off", label: "Off" },
          { value: "on", label: "On" },
        ]}
        value={settings.overlap ? "on" : "off"}
        onChange={(v) => change({ overlap: v === "on" })}
      />

      <div>
        <p className="font-semibold">
          {chunks.length} {chunks.length === 1 ? "chunk" : "chunks"}
        </p>
        {/* Focusable, so a keyboard can scroll it. */}
        <ol tabIndex={0} aria-label="Chunks" className="mt-1 grid max-h-96 gap-2 overflow-y-auto rounded-control bg-mist p-2">
          {chunks.map((chunk, i) => (
            <li key={chunk.id} className="min-w-0 rounded-control border border-line bg-white px-3 py-2">
              <p className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
                <span className="font-semibold">
                  Chunk {i + 1} · {chunk.section}
                </span>
                <span className={`flex items-center gap-1 tabular-nums ${chunk.tokens > round.budget ? "font-semibold text-[#a5262f]" : "text-soft"}`}>
                  {chunk.tokens > round.budget && <TriangleAlert aria-label="Over budget:" className="size-3.5" />}
                  about {chunk.tokens} tokens
                </span>
              </p>
              <p className="mt-1 text-[15px] leading-relaxed wrap-anywhere">
                <ChunkText chunk={chunk} />
              </p>
            </li>
          ))}
        </ol>
      </div>

      {current && (
        <ul className="flex flex-col gap-2">
          {current.map((r) => {
            const pass = r.verdict === "pass";
            return (
              <li key={r.question.id} className={`rounded-control border px-3 py-2 ${pass ? "border-brand-dark bg-brand-light/40" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
                <p className="flex items-start gap-2 font-semibold">
                  {pass ? (
                    <Check aria-label="Passes:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="Fails:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  <span className="min-w-0">{r.question.text}</span>
                </p>
                <p className="text-[15px]">
                  Top: chunk {chunks.findIndex((c) => c.id === r.top.id) + 1} (score {r.score.toFixed(2)}). {VERDICTS[r.verdict]}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <p className="font-semibold">
        Best so far: {best} of {total}. Tests left: {RUNS_PER_ROUND - runs}.
      </p>
      <div className="flex flex-wrap gap-3">
        {!finished && (
          <Button onClick={test} data-focus-next>
            Test
          </Button>
        )}
        {runs > 0 && (
          <Button variant={finished ? "primary" : "secondary"} data-focus-next={finished ? true : undefined} onClick={() => onNext(best)}>
            {last ? "See your result" : "Next document"}
          </Button>
        )}
      </div>
    </div>
  );
}
