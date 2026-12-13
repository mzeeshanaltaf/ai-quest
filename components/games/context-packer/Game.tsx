"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Plus, X } from "lucide-react";
import { useId, useState, type DragEvent } from "react";
import Button from "@/components/ui/Button";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";
import Feedback from "../kit/Feedback";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { MAX_SCORE, REPLY, SCENARIOS, type Card, type Scenario } from "./config";
import { addCard, cardTokens, emptyWindow, judge, removeCard, setReply, usedTokens, type Verdict } from "./logic";

const fmt = (n: number) => n.toLocaleString("en-US");
const DRAG_TYPE = "text/x-card";

export default function ContextPacker({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);

  const next = () => {
    if (index === SCENARIOS.length - 1) onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    else setIndex((i) => i + 1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / 3)} total={SCENARIOS.length} label="Scenario" />
        <p className="text-sm text-soft">
          {SCENARIOS[index].title} · <span className="font-semibold">Illustrative numbers</span>
        </p>
      </div>
      <Round
        key={index}
        scenario={SCENARIOS[index]}
        last={index === SCENARIOS.length - 1}
        onScored={(s) => setScores((all) => [...all, s])}
        onNext={next}
      />
    </div>
  );
}

function Round({
  scenario,
  last,
  onScored,
  onNext,
}: {
  scenario: Scenario;
  last: boolean;
  onScored: (score: number) => void;
  onNext: () => void;
}) {
  const sliderId = useId();
  const still = useReducedMotionPref();
  const [state, setState] = useState(() => emptyWindow(500));
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [over, setOver] = useState(false);

  const card = (id: string) => scenario.cards.find((c) => c.id === id)!;
  const used = usedTokens(scenario, state);
  const tray = scenario.cards.filter((c) => !state.cards.includes(c.id));
  const locked = verdict !== null;

  const add = (id: string) => !locked && setState((s) => addCard(scenario, s, id));
  const remove = (id: string) => !locked && setState((s) => removeCard(s, id));

  const drag = (id: string) => ({
    draggable: !locked,
    onDragStart: (e: DragEvent) => e.dataTransfer.setData(DRAG_TYPE, id),
  });
  const dropZone = {
    onDragOver: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setOver(false);
      add(e.dataTransfer.getData(DRAG_TYPE));
    },
  };

  const details = (c: Card) => (
    <span className="min-w-0 flex-1">
      <span className="block leading-snug font-semibold">{c.label}</span>
      <span className="block text-sm text-soft tabular-nums">
        {c.kind === "reply" && !state.cards.includes(c.id) ? "You choose the size" : `${fmt(cardTokens(c, state))} tokens`} · {c.tag}
      </span>
    </span>
  );

  return (
    <>
      <p className="font-semibold">{scenario.goal}</p>

      <div
        {...dropZone}
        className={`rounded-card border-2 border-dashed p-3 ${over ? "border-ink bg-brand-light/40" : "border-brand-dark bg-brand-light/15"}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="font-semibold whitespace-nowrap">Context window</p>
          <p className="text-sm tabular-nums" aria-live="polite">
            {fmt(used)} of {fmt(scenario.budget)} tokens
          </p>
        </div>
        <div className="mt-2 flex h-4 overflow-hidden rounded-full bg-white" aria-hidden>
          {state.cards.map((id, i) => (
            <span
              key={id}
              className="h-full border-r-2 border-white bg-brand-dark transition-[width] motion-reduce:transition-none"
              style={{ width: `${(cardTokens(card(id), state) / scenario.budget) * 100}%`, opacity: i % 2 ? 0.7 : 1 }}
            />
          ))}
        </div>
        <ul className="relative mt-3 flex flex-col gap-2" aria-label="In the window">
          <AnimatePresence initial={false} mode="popLayout">
            {state.cards.map((id) => {
              const c = card(id);
              return (
                <motion.li
                  key={id}
                  layout={!still}
                  initial={still ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={still ? undefined : { opacity: 0, x: -60 }}
                  className="rounded-control border border-brand-dark bg-white"
                >
                  <div {...drag(id)} className="flex items-center gap-2 py-1 pr-1 pl-3">
                    {details(c)}
                    <button
                      type="button"
                      aria-label={`Take out ${c.label}`}
                      aria-disabled={locked}
                      onClick={() => remove(id)}
                      className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-mist aria-disabled:opacity-30"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </div>
                  {c.kind === "reply" && (
                    <div className="px-3 pb-2">
                      <label htmlFor={sliderId} className="sr-only">
                        Tokens reserved for the reply
                      </label>
                      <input
                        id={sliderId}
                        type="range"
                        min={REPLY.min}
                        max={REPLY.max}
                        step={REPLY.step}
                        value={state.reply}
                        disabled={locked}
                        onChange={(e) => setState((s) => setReply(scenario, s, Number(e.target.value)))}
                        className="h-11 w-full accent-brand-ink"
                      />
                    </div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
          {state.cards.length === 0 && <li className="py-3 text-center text-base text-soft">Tap a card below, or drag it here.</li>}
        </ul>
      </div>

      <div className="empty:hidden">
        {!locked && state.pushedOut.length > 0 && (
          <Feedback tone="bad" title="The window overflowed">
            Pushed out, oldest first: {state.pushedOut.map((id) => card(id).label).join("; ")}. The model can no longer see it.
          </Feedback>
        )}
      </div>

      {!locked && (
        <ul className="grid gap-2 sm:grid-cols-2" aria-label="Cards you can add">
          {tray.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                data-focus-next={i === 0 || undefined}
                {...drag(c.id)}
                onClick={() => add(c.id)}
                className="flex min-h-14 w-full items-center gap-2 rounded-control border-2 border-line bg-white px-3 py-1.5 text-left hover:border-line-strong"
              >
                <Plus aria-hidden className="size-4 shrink-0 text-soft" />
                {details(c)}
              </button>
            </li>
          ))}
        </ul>
      )}

      {!verdict ? (
        <div className="flex flex-wrap gap-3">
          <Button
            disabled={state.cards.length === 0}
            onClick={() => {
              const result = judge(scenario, state);
              setVerdict(result);
              onScored(result.score);
            }}
          >
            Send to the model
          </Button>
          <Button variant="secondary" onClick={() => setState(emptyWindow(state.reply))}>
            Empty the window
          </Button>
        </div>
      ) : (
        <>
          <Feedback tone={verdict.score === 3 ? "good" : verdict.score > 0 ? "info" : "bad"} title={`${verdict.score} of 3 points`}>
            <ul className="my-1 flex flex-col gap-1">
              {(
                [
                  [verdict.required, `System prompt, question and at least ${fmt(scenario.minReply)} tokens for the reply`],
                  [verdict.noOverflow, "Nothing was pushed out of the window"],
                  [verdict.relevant, "Everything the answer needs, and no unrelated documents"],
                ] as const
              ).map(([ok, label]) => (
                <li key={label} className="flex items-start gap-2">
                  {ok ? (
                    <Check aria-label="Yes:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="No:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  {label}
                </li>
              ))}
            </ul>
            <p>{scenario.lesson}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={onNext}>
            {last ? "See your result" : "Next scenario"}
          </Button>
        </>
      )}
    </>
  );
}
