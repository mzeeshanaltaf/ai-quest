"use client";

import { ArrowRight, Check as Tick, Lock } from "lucide-react";
import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import { CheckSlotContext } from "./Check";
import { useLesson, useStep } from "./context";

/**
 * A lesson's questions in one place, shown one at a time: numbered tabs say how many there are,
 * and "Next question" moves on once the current one is answered. Built by
 * lib/mdx/remark-step-index.mjs from consecutive check steps. Every question stays mounted, so
 * going back shows it as it was left.
 */
export default function CheckSet({ children }: { children: ReactNode }) {
  const questions = Children.toArray(children).filter(isValidElement);
  const { flow, resolve } = useLesson();
  const { index } = useStep();
  const restored = index < flow.restored;
  const [solved, setSolved] = useState<ReadonlySet<number>>(new Set());
  const [current, setCurrent] = useState(0);
  const moved = useRef(false);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const total = questions.length;

  const isSolved = (i: number) => restored || solved.has(i);
  const done = restored || solved.size === total;
  const last = current === total - 1;

  useEffect(() => {
    if (done && !restored) resolve(index);
  }, [done, restored, resolve, index]);

  // The button that was pressed goes away with the question: move focus to the new one.
  useEffect(() => {
    if (moved.current) panels.current[current]?.focus({ preventScroll: true });
  }, [current]);

  const goTo = (i: number) => {
    moved.current = true;
    setCurrent(i);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-sm font-semibold text-soft tabular-nums" aria-live="polite">
          Question {current + 1} of {total}
        </p>
        <ol className="flex gap-2" aria-label="Questions">
          {questions.map((_, i) => {
            const open = isSolved(i) || i === current || isSolved(i - 1);
            const active = i === current;
            return (
              <li key={i}>
                <button
                  type="button"
                  aria-disabled={!open}
                  aria-current={active ? "step" : undefined}
                  aria-label={`Question ${i + 1}${isSolved(i) ? ", answered" : !open ? ", locked" : ""}`}
                  onClick={() => open && goTo(i)}
                  className={`grid size-11 place-items-center rounded-full border-2 text-base font-semibold tabular-nums transition-colors ${
                    active
                      ? "border-ink bg-ink text-white"
                      : isSolved(i)
                        ? "border-brand-dark bg-brand-light/50 text-brand-ink"
                        : open
                          ? "border-line bg-white hover:border-ink"
                          : "border-line bg-mist text-soft"
                  } aria-disabled:cursor-not-allowed`}
                >
                  {isSolved(i) && !active ? (
                    <Tick aria-hidden className="size-4" />
                  ) : !open ? (
                    <Lock aria-hidden className="size-3.5" />
                  ) : (
                    i + 1
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {questions.map((question, i) => (
        <div
          key={i}
          ref={(el) => {
            panels.current[i] = el;
          }}
          tabIndex={-1}
          hidden={i !== current}
          className="mt-3 focus-visible:outline-none"
        >
          <CheckSlotContext
            value={{
              position: i,
              onSolved: () => setSolved((s) => (s.has(i) ? s : new Set(s).add(i))),
            }}
          >
            {question}
          </CheckSlotContext>
        </div>
      ))}

      {!last && isSolved(current) && (
        <Button size="lg" className="mt-4" onClick={() => goTo(current + 1)} data-focus-next>
          Next question
          <ArrowRight aria-hidden className="size-5" />
        </Button>
      )}
    </div>
  );
}
