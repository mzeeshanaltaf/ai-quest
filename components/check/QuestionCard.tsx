"use client";

import { Reorder, useDragControls } from "motion/react";
import { ArrowDown, ArrowUp, Check, GripVertical, X } from "lucide-react";
import { useId, useState } from "react";
import Feedback from "@/components/games/kit/Feedback";
import GameButton, { type ChoiceState } from "@/components/games/kit/GameButton";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import type { Question } from "@/data/types";
import { useKeepFocus } from "@/hooks/useKeepFocus";
import { announce } from "@/lib/announce";
import { isCorrect, scramble, type Response } from "@/lib/checks";

type Of<T extends Question["type"]> = Extract<Question, { type: T }>;

interface PartProps<Q extends Question> {
  question: Q;
  /** No more answering: show the right answer. */
  done: boolean;
  /** Returns whether the response was right. */
  submit: (response: Response) => boolean;
}

export interface QuestionCardProps {
  question: Question;
  /** A lesson allows retries until right; a review takes one answer. */
  mode: "lesson" | "review";
  /** Already answered earlier: show it solved. */
  solved?: boolean;
  onFirstAnswer?: (correct: boolean) => void;
  /** Lesson: answered right (or shown). Review: answered. */
  onSolved?: (how: "answered" | "shown") => void;
}

/** A question with feedback, shared by lesson checks and level reviews. */
export default function QuestionCard({ question, mode, solved = false, onFirstAnswer, onSolved }: QuestionCardProps) {
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [shown, setShown] = useState(false);
  const done = solved || shown || result === "correct" || (mode === "review" && result !== null);
  const keepFocus = useKeepFocus<HTMLDivElement>();

  const submit = (response: Response) => {
    const correct = isCorrect(question, response);
    if (done) return correct;
    if (attempts === 0) onFirstAnswer?.(correct);
    setAttempts((n) => n + 1);
    setResult(correct ? "correct" : "wrong");
    if (correct || mode === "review") onSolved?.("answered");
    return correct;
  };

  const prompt = question.question;
  const why = question.type === "mcq" ? question.options[question.answer].why : question.why;
  const part = { done, submit };

  return (
    <div
      ref={keepFocus}
      tabIndex={-1}
      className="rounded-card border border-line bg-white p-4 shadow-soft focus-visible:outline-none sm:p-5"
    >
      <p className="text-lg leading-snug font-semibold">{prompt}</p>
      {question.exhibits && (
        <div className={`mt-3 grid gap-3 ${question.exhibits.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {question.exhibits.map((exhibit) => (
            <CodeBlock key={exhibit.label} label={exhibit.label} code={exhibit.code} />
          ))}
        </div>
      )}
      <div className="mt-4">
        {question.type === "mcq" && <Mcq question={question} {...part} />}
        {question.type === "true-false" && <TrueFalse question={question} {...part} />}
        {question.type === "order" && <Order question={question} {...part} />}
        {question.type === "match" && <Match question={question} {...part} />}
        {question.type === "estimate" && <Estimate question={question} {...part} />}
      </div>

      <div className="empty:hidden">
        {done ? (
          <div className="mt-4">
            <Feedback
              silent={solved}
              tone={shown ? "info" : result === "wrong" ? "bad" : "good"}
              title={shown ? "Here is the answer" : result === "wrong" ? "Not quite" : "Correct"}
            >
              <p>{why}</p>
            </Feedback>
          </div>
        ) : (
          result === "wrong" &&
          // Multiple choice explains each wrong option under the option itself.
          question.type !== "mcq" && (
            <div className="mt-4">
              <Feedback key={attempts} tone="bad" title="Not quite. Try again." />
            </div>
          )
        )}
      </div>

      {mode === "lesson" && !done && attempts >= 2 && (
        <button
          type="button"
          onClick={() => {
            setShown(true);
            onSolved?.("shown");
          }}
          className="mt-2 min-h-11 rounded text-sm font-semibold underline underline-offset-4"
        >
          Show the answer
        </button>
      )}
    </div>
  );
}

function Mcq({ question, done, submit }: PartProps<Of<"mcq">>) {
  const [tried, setTried] = useState<number[]>([]);
  return (
    <ul className="flex flex-col gap-2">
      {question.options.map((option, i) => {
        const picked = tried.includes(i);
        const state: ChoiceState =
          done && i === question.answer ? "correct" : picked && i !== question.answer ? "wrong" : done ? "dim" : "idle";
        return (
          <li key={option.text}>
            <GameButton
              state={state}
              aria-disabled={done || picked}
              onClick={() => {
                if (done || picked) return;
                setTried((t) => [...t, i]);
                if (!submit({ type: "mcq", choice: i })) announce(`Not quite. ${option.why}`);
              }}
              className="w-full justify-start text-left"
            >
              {option.text}
            </GameButton>
            {picked && i !== question.answer && (
              <p className="mt-1.5 px-1 text-[15px] leading-relaxed text-[#8f2a30]">
                {option.why}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function TrueFalse({ question, done, submit }: PartProps<Of<"true-false">>) {
  const [tried, setTried] = useState<boolean | null>(null);
  return (
    <div className="grid grid-cols-2 gap-3">
      {[true, false].map((choice) => {
        const state: ChoiceState =
          done && choice === question.answer ? "correct" : tried === choice ? "wrong" : done ? "dim" : "idle";
        return (
          <GameButton
            key={String(choice)}
            state={state}
            aria-disabled={done}
            onClick={() => {
              if (done) return;
              setTried(choice);
              submit({ type: "true-false", choice });
            }}
          >
            {choice ? "True" : "False"}
          </GameButton>
        );
      })}
    </div>
  );
}

function Order({ question, done, submit }: PartProps<Of<"order">>) {
  const [items, setItems] = useState(() => scramble(question.items));
  /** Set after a wrong attempt, until the learner moves something. */
  const [marked, setMarked] = useState(false);
  const shownItems = done ? question.items : items;

  const reorder = (next: string[]) => {
    setItems(next);
    setMarked(false);
  };

  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    reorder(next);
  };

  return (
    <>
      <Reorder.Group as="ol" axis="y" values={shownItems} onReorder={reorder} className="flex flex-col gap-2">
        {shownItems.map((item, i) => (
          <OrderRow
            key={item}
            item={item}
            index={i}
            count={shownItems.length}
            locked={done}
            mark={done ? "right" : marked ? (question.items[i] === item ? "right" : "wrong") : null}
            onMove={move}
          />
        ))}
      </Reorder.Group>
      {!done && (
        <Button
          className="mt-3"
          onClick={() => {
            if (!submit({ type: "order", items })) setMarked(true);
          }}
        >
          Check the order
        </Button>
      )}
    </>
  );
}

function OrderRow({
  item,
  index,
  count,
  locked,
  mark,
  onMove,
}: {
  item: string;
  index: number;
  count: number;
  locked: boolean;
  mark: "right" | "wrong" | null;
  onMove: (from: number, to: number) => void;
}) {
  const controls = useDragControls();
  const tone = mark === "right" ? "border-brand-dark bg-brand-light/40" : mark === "wrong" ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line bg-white";
  const arrow = "grid size-11 shrink-0 place-items-center rounded-control hover:bg-mist aria-disabled:opacity-30";

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      className={`relative flex items-center gap-1 rounded-control border-2 py-1 pr-1 pl-1 ${tone}`}
    >
      {!locked && (
        <span
          aria-hidden
          onPointerDown={(e) => controls.start(e)}
          className="grid size-11 shrink-0 cursor-grab touch-none place-items-center text-soft active:cursor-grabbing"
        >
          <GripVertical className="size-5" />
        </span>
      )}
      <span className={`min-w-0 flex-1 py-2 text-base leading-snug select-none ${locked ? "px-3" : ""}`}>{item}</span>
      {mark === "right" && <Check aria-label="In the right place" className="mr-1 size-4 shrink-0 text-brand-ink" />}
      {mark === "wrong" && <X aria-label="In the wrong place" className="mr-1 size-4 shrink-0 text-[#a5262f]" />}
      {!locked && (
        <>
          {/* aria-disabled, not disabled: the button keeps focus when the item reaches an end. */}
          <button type="button" aria-label={`Move "${item}" up`} aria-disabled={index === 0} className={arrow} onClick={() => index > 0 && onMove(index, index - 1)}>
            <ArrowUp aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label={`Move "${item}" down`} aria-disabled={index === count - 1} className={arrow} onClick={() => index < count - 1 && onMove(index, index + 1)}>
            <ArrowDown aria-hidden className="size-4" />
          </button>
        </>
      )}
    </Reorder.Item>
  );
}

function Match({ question, done, submit }: PartProps<Of<"match">>) {
  const id = useId();
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState(false);
  const rights = scramble(question.pairs.map((p) => p.right));
  const complete = question.pairs.every((p) => matches[p.left]);

  return (
    <>
      <ul className="flex flex-col gap-3">
        {question.pairs.map((pair, i) => {
          const value = done ? pair.right : (matches[pair.left] ?? "");
          const wrong = marked && !done && value !== pair.right;
          return (
            <li key={pair.left} className="grid gap-1.5 sm:grid-cols-2 sm:items-center sm:gap-3">
              <label htmlFor={`${id}-${i}`} className="leading-snug font-medium">
                {pair.left}
                {wrong && <span className="ml-2 text-sm text-[#a5262f]">✗ not this one</span>}
              </label>
              <select
                id={`${id}-${i}`}
                value={value}
                disabled={done}
                onChange={(e) => {
                  setMatches((m) => ({ ...m, [pair.left]: e.target.value }));
                  setMarked(false);
                }}
                className={`min-h-11 w-full rounded-control border-2 bg-white px-2 text-base ${wrong ? "border-[#e0606a]" : "border-line"}`}
              >
                <option value="" disabled>
                  Choose…
                </option>
                {rights.map((right) => (
                  <option key={right} value={right}>
                    {right}
                  </option>
                ))}
              </select>
            </li>
          );
        })}
      </ul>
      {!done && (
        <Button
          className="mt-3"
          disabled={!complete}
          onClick={() => {
            if (!submit({ type: "match", matches })) setMarked(true);
          }}
        >
          Check the matches
        </Button>
      )}
    </>
  );
}

function Estimate({ question, done, submit }: PartProps<Of<"estimate">>) {
  const id = useId();
  const [value, setValue] = useState(Math.round((question.min + question.max) / 2));
  return (
    <>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3">
        <span className="text-soft">Your guess</span>
        <span className="text-3xl font-semibold tabular-nums">{value}</span>
      </label>
      <input
        id={id}
        type="range"
        min={question.min}
        max={question.max}
        value={value}
        disabled={done}
        onChange={(e) => setValue(Number(e.target.value))}
        className="h-11 w-full accent-brand-ink"
      />
      {done ? (
        <p className="text-lg">
          The answer is <strong className="tabular-nums">{question.answer}</strong>.
        </p>
      ) : (
        <Button className="mt-2" onClick={() => submit({ type: "estimate", value })}>
          Check my guess
        </Button>
      )}
    </>
  );
}
