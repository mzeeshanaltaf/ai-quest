"use client";

import { Check, Minus, Scissors, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import Feedback from "../kit/Feedback";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BUDGET, CONTEXT, LINES, MAX_RUNS, QUESTION, RULE_LABELS, TESTS, TOKEN_TARGET, type Handling } from "./config";
import { checkContext, contextScore, contextTokens, MAX_SCORE, promptTokens, runPrompt, type Picks, type PromptResult, type TestResult } from "./logic";

const HANDLING: Record<Handling, string> = { keep: "Keep", summarise: "Summarise", drop: "Drop" };

export default function PromptDiet({ onComplete }: GameProps) {
  /** Round 1's points, once the prompt is locked in. */
  const [locked, setLocked] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(locked);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      {locked === null ? (
        <Trim onLock={setLocked} />
      ) : (
        <Budget first={locked} onDone={(score) => onComplete({ score: locked + score, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function Trim({ onLock }: { onLock: (score: number) => void }) {
  const [struck, setStruck] = useState<ReadonlySet<string>>(new Set());
  const [run, setRun] = useState<PromptResult | null>(null);
  const [runs, setRuns] = useState(0);
  const spent = runs >= MAX_RUNS;
  const tokens = promptTokens(struck);
  const changed = run !== null && run.tokens !== tokens;

  const toggle = (id: string) => {
    if (spent) return;
    const next = new Set(struck);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setStruck(next);
  };

  const test = () => {
    const result = runPrompt(struck);
    setRun(result);
    setRuns(runs + 1);
    announce(`${result.passed} of ${result.results.length} tests pass, ${result.tokens} tokens.`);
  };

  return (
    <>
      <p className="text-sm text-soft">
        Round 1 of 2 · Strike out what the prompt doesn&apos;t need. It is December. <span className="font-semibold">Simulated replies</span>
      </p>

      <div>
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 font-semibold">
          <span>The system prompt</span>
          <span className="text-sm tabular-nums">
            {tokens} tokens · target {TOKEN_TARGET} or fewer
          </span>
        </p>
        <ol className="mt-1 flex flex-col gap-1.5">
          {LINES.map((line, i) => {
            const out = struck.has(line.id);
            return (
              <li key={line.id}>
                <button
                  type="button"
                  aria-pressed={out}
                  aria-disabled={spent}
                  onClick={() => toggle(line.id)}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-control border px-3 py-1.5 text-left text-[15px] leading-snug aria-disabled:cursor-default ${
                    out ? "border-dashed border-line-strong bg-mist text-soft" : "border-line bg-white hover:border-line-strong"
                  }`}
                >
                  {/* The name is the visible number and line, so voice control can say what it sees. */}
                  <span className="w-5 shrink-0 text-right text-sm text-soft tabular-nums">{i + 1}</span>{" "}
                  <span className={`min-w-0 flex-1 ${out ? "line-through" : ""}`}>{line.text}</span>
                  <span className="sr-only"> (strike out)</span>
                  <span aria-hidden className="shrink-0">
                    {out ? <Scissors className="size-4" /> : <Minus className="size-4 text-line-strong" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!spent && (
          <Button variant={run ? "secondary" : "primary"} onClick={test}>
            Run the {TESTS.length} tests
          </Button>
        )}
        {run && (
          <Button data-focus-next onClick={() => onLock(runPrompt(struck).score)}>
            Keep this prompt
          </Button>
        )}
        <p className="text-sm text-soft">
          {MAX_RUNS - runs} of {MAX_RUNS} test runs left
          {spent ? ". The prompt is frozen." : changed ? ". You have changed the prompt since the last run." : ""}
        </p>
      </div>

      {run && (
        <div>
          <p className="font-semibold">
            Last run: {run.passed} of {run.results.length} tests pass, {run.tokens} tokens
          </p>
          <ul className="mt-1 flex flex-col gap-2" aria-label="Test results">
            {run.results.map((result) => (
              <Result key={result.test.id} result={result} />
            ))}
          </ul>
          <p className="mt-2 text-sm text-soft">
            {run.lean
              ? "Under the token target: 2 bonus points."
              : `The 2 bonus points need ${TOKEN_TARGET} tokens or fewer, with at most one test failing.`}
          </p>
        </div>
      )}
    </>
  );
}

function Result({ result }: { result: TestResult }) {
  const { test, passed, broken, missing, used } = result;
  return (
    <li className={`rounded-control border px-3 py-2 ${passed ? "border-brand-dark" : "border-[#e0606a]"}`}>
      <p className="flex items-start gap-2 font-semibold">
        {passed ? (
          <Check aria-label="Pass:" className="mt-1 size-4 shrink-0 text-brand-ink" />
        ) : (
          <X aria-label="Fail:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
        )}
        <span className="min-w-0">“{test.message}”</span>
      </p>
      <p className="text-sm text-soft">Expected: {test.expects}</p>
      {passed ? (
        <p className="text-sm">
          {used.length === 1 ? `Line ${used[0]} does the job.` : `Lines ${used.join(" and ")} do the job.`}
        </p>
      ) : (
        <ul className="text-sm">
          {broken.map((b) => (
            <li key={b.number}>
              Line {b.number} broke it: {b.why}.
            </li>
          ))}
          {missing.map((rule) => (
            <li key={rule}>No line left says {RULE_LABELS[rule]}.</li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Budget({ first, onDone }: { first: number; onDone: (score: number) => void }) {
  const [picks, setPicks] = useState<Picks>({});
  const [checked, setChecked] = useState(false);
  const total = contextTokens(picks);
  const chosen = CONTEXT.every((item) => picks[item.id]);
  const score = contextScore(picks);

  return (
    <>
      <p className="text-sm text-soft">
        Round 2 of 2 · Round 1 scored {first}. <span className="font-semibold">Illustrative sizes</span>
      </p>
      <p>
        The customer asks: <strong className="font-semibold">“{QUESTION}”</strong> Choose what goes into the context with the question.
      </p>

      <div className="rounded-control border-2 border-ink px-3 py-2">
        <p className="font-semibold tabular-nums">
          {total} of {BUDGET} tokens{total > BUDGET ? " — over budget" : ""}
        </p>
        <div aria-hidden className="mt-1 h-3 overflow-hidden rounded-full bg-mist">
          <div
            className={`h-full rounded-full motion-safe:transition-[width] ${total > BUDGET ? "bg-[#e0606a]" : "bg-brand-dark"}`}
            style={{ width: `${Math.min(100, (total / BUDGET) * 100)}%` }}
          />
        </div>
        <p className="mt-1 text-sm text-soft">The system instruction and the question are already in.</p>
      </div>

      <ul className="flex flex-col gap-3">
        {CONTEXT.map((item) => (
          <li key={item.id} className="rounded-control border border-line p-3">
            <p className="font-semibold">{item.label}</p>
            <p className="text-sm text-soft">{item.detail}</p>
            <div role="group" aria-label={item.label} className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(HANDLING) as Handling[]).map((how) => {
                const on = picks[item.id] === how;
                const size = how === "drop" ? 0 : item.tokens[how];
                return (
                  <button
                    key={how}
                    type="button"
                    aria-pressed={on}
                    aria-disabled={checked}
                    onClick={() => !checked && setPicks((p) => ({ ...p, [item.id]: how }))}
                    className={`min-h-11 rounded-control border-2 px-3 text-sm font-semibold aria-disabled:cursor-default ${
                      on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-line-strong"
                    }`}
                  >
                    {item.labels?.[how] ?? HANDLING[how]} <span className="font-normal tabular-nums">· {size}</span>
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>

      {!checked ? (
        <>
          <Button className="self-start" onClick={() => setChecked(true)} disabled={!chosen}>
            Send the request
          </Button>
          {!chosen && <p className="text-sm text-soft">Choose for all {CONTEXT.length} pieces first.</p>}
        </>
      ) : (
        <>
          <Feedback tone={score === 4 ? "good" : score > 1 ? "info" : "bad"} title={`${score} of 4 points`}>
            <ul className="flex flex-col gap-1.5">
              {checkContext(picks).map((check) => (
                <li key={check.id} className="flex items-start gap-2">
                  {check.ok ? (
                    <Check aria-label="Yes:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="No:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  <span className="min-w-0">
                    <span className="font-semibold">{check.label}.</span> {check.why}
                  </span>
                </li>
              ))}
            </ul>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(score)}>
            See your result
          </Button>
        </>
      )}
    </>
  );
}
