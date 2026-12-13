"use client";

import { Check, Dices } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom } from "@/lib/random";
import { distribution, formatPercent, sample } from "@/lib/sampling";
import Feedback from "../kit/Feedback";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { BATCHES, LOGITS, MAX_SCORE, PREFIX, TOKENS } from "./config";
import { judgeBatch, tasksFor, type DialMode, type Judged } from "./logic";

/** The temperature and top-p sim. The two modes differ in their tasks and in whether top-p is locked. */
export default function Dial({ mode, onComplete }: { mode: DialMode; onComplete: GameProps["onComplete"] }) {
  const [rng] = useState(() => seededRandom(freshSeed()));
  const [temperature, setTemperature] = useState(1);
  const [topP, setTopP] = useState(1);
  const [left, setLeft] = useState(BATCHES);
  const [samples, setSamples] = useState<number[] | null>(null);
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const [notes, setNotes] = useState<Judged["notes"]>([]);

  const tasks = tasksFor(mode);
  const dist = distribution(LOGITS, temperature, topP);
  const finished = done.size === tasks.length || left === 0;

  const sampleTen = () => {
    if (finished) return;
    const next = Array.from({ length: 10 }, () => sample(dist.final, rng));
    const judged = judgeBatch(mode, { temperature, topP, dist, samples: next }, done);
    setSamples(next);
    setLeft((n) => n - 1);
    setDone(new Set([...done, ...judged.completed]));
    setNotes(judged.notes);
    announce(`Ten words: ${next.map((i) => TOKENS[i].text + (TOKENS[i].odd ? " (weird)" : "")).join(", ")}.`);
  };

  const last = samples ? TOKENS[samples[samples.length - 1]].text : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p className="font-semibold">Next-word probabilities</p>
        <p className="text-sm font-semibold text-soft">Illustrative numbers</p>
      </div>
      <p className="rounded-control bg-mist px-4 py-3 font-mono text-base leading-relaxed">
        {PREFIX} <mark className="rounded bg-intermediate-light px-1">{last ?? "___"}</mark>
      </p>

      <ul className="flex flex-col gap-1.5" aria-label="Probability of each next word">
        {TOKENS.map((token, i) => {
          const cut = !dist.kept[i];
          const shown = cut ? dist.raw[i] : dist.final[i];
          return (
            <li key={token.text} className="flex items-center gap-2 text-sm">
              <span className={`w-20 shrink-0 truncate text-right font-mono ${cut ? "text-soft line-through" : ""}`}>
                {token.text}
                {token.odd && (
                  <>
                    <span aria-hidden>*</span>
                    <span className="sr-only"> (weird)</span>
                  </>
                )}
              </span>
              <span className="h-5 min-w-0 flex-1 overflow-hidden rounded bg-mist">
                <span
                  className="block h-full rounded transition-[width] duration-300 motion-reduce:transition-none"
                  style={{
                    width: `${shown > 0 ? Math.max(1, shown * 100) : 0}%`,
                    background: cut
                      ? "repeating-linear-gradient(45deg, #b8b4c8 0 3px, transparent 3px 7px)"
                      : token.odd
                        ? "#f08a9c"
                        : "var(--color-intermediate-dark)",
                  }}
                />
              </span>
              <span className={`w-12 shrink-0 text-right tabular-nums ${cut ? "text-soft" : ""}`}>
                {cut ? "cut" : formatPercent(dist.final[i])}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="-mt-2 text-sm text-soft">Pink bars and * mark the weird words.</p>

      <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <Slider
          label="Temperature"
          value={temperature}
          min={0}
          max={2}
          step={0.05}
          onChange={setTemperature}
          display={temperature === 0 ? "0 (always the top word)" : temperature.toFixed(2)}
          disabled={finished}
        />
        <Slider
          label="Top-p"
          value={topP}
          min={0.05}
          max={1}
          step={0.05}
          onChange={setTopP}
          display={topP.toFixed(2)}
          disabled={finished || mode === "temperature"}
          hint={mode === "temperature" ? "Locked at 1.0 (nothing cut). You unlock it in the next lesson." : undefined}
        />
      </div>

      {!finished && (
        <Button className="self-start" onClick={sampleTen}>
          <Dices aria-hidden className="size-4" />
          Sample ×10 ({left} left)
        </Button>
      )}

      <div className="flex flex-col gap-2 empty:hidden">
        {samples && (
          <ul className="flex flex-wrap gap-1.5" aria-label="The ten words the model wrote">
            {samples.map((i, k) => (
              <li
                key={k}
                className={`rounded-full border px-2.5 py-0.5 font-mono text-sm ${TOKENS[i].odd ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line bg-white"}`}
              >
                {TOKENS[i].text}
                {TOKENS[i].odd && "*"}
              </li>
            ))}
          </ul>
        )}
        {notes.map((note) => (
          <Feedback key={note.text} tone={note.tone} title={note.tone === "good" ? "Task done" : "Not yet"}>
            {note.text}
          </Feedback>
        ))}
      </div>

      <div className="rounded-control border border-line p-3">
        <p className="font-semibold">
          Tasks: {done.size} of {tasks.length}
        </p>
        <ul className="mt-2 flex flex-col gap-2">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-start gap-2 text-base leading-snug">
              <span
                aria-hidden
                className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded border-2 ${done.has(task.id) ? "border-brand-dark bg-brand-dark text-white" : "border-line-strong"}`}
              >
                {done.has(task.id) && <Check className="size-3.5" />}
              </span>
              <span className={done.has(task.id) ? "text-soft" : ""}>
                {task.label}
                <span className="sr-only">{done.has(task.id) ? " (done)" : " (to do)"}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {(finished || done.size > 0) && (
        <Button
          data-focus-next={finished || undefined}
          variant={finished ? "primary" : "ghost"}
          className="self-start"
          onClick={() => onComplete({ score: done.size, max: MAX_SCORE })}
        >
          {finished ? "See your result" : `Finish now with ${done.size} of ${tasks.length}`}
        </Button>
      )}
    </div>
  );
}
