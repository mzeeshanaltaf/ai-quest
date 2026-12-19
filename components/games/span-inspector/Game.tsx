"use client";

import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { AttributeList, formatMs } from "@/components/anim/Waterfall";
import Button from "@/components/ui/Button";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CAPTURE_FIELDS, FIELD_WHY, inspectRounds, KIND_LABEL, KINDS, MAX_SCORE, POLICIES, POLICY_LABEL, scoreInspect, storedValue, type InspectRound, type ProblemKind } from "./logic";

function Inspect({ onDone }: { onDone: (score: number) => void }) {
  const [rounds] = useState(inspectRounds);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [span, setSpan] = useState<string | null>(null);
  const [kind, setKind] = useState<ProblemKind | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const round: InspectRound = rounds[index];
  const answered = span !== null && kind !== null;
  const got = answered ? scoreInspect(round, span, kind) : null;
  const last = index === rounds.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 2)} total={rounds.length} label="Run" />
        <p className="text-sm text-soft">
          Round 1 of 2 · run {index + 1} of {rounds.length}
        </p>
      </div>
      <p className="rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3 text-base">
        <span className="font-semibold">Task:</span> {round.goal}
      </p>
      <div role="group" aria-label="Tap the span where it went wrong" className="flex flex-col gap-1.5">
        <p className="font-semibold">Tap the span where it went wrong</p>
        {round.nodes.map(({ span: s, depth }) => {
          const state = !answered ? (span === s.spanId ? "selected" : "idle") : s.spanId === round.problem.spanId ? "correct" : s.spanId === span ? "wrong" : "dim";
          return (
            <GameButton
              key={s.spanId}
              state={state}
              aria-pressed={span === s.spanId}
              aria-disabled={kind !== null}
              className="w-full justify-start py-1.5 text-left font-normal"
              style={{ paddingLeft: 16 + Math.min(depth, 3) * 14 }}
              onClick={() => kind === null && setSpan(s.spanId)}
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-x-2">
                  {s.status === "error" && (
                    <span className="inline-flex items-center gap-0.5 text-sm font-semibold">
                      <AlertTriangle aria-hidden className="size-3.5" /> error
                    </span>
                  )}
                  <span className="font-mono text-sm wrap-anywhere">{s.name}</span>
                  <span className="text-xs">{formatMs((s.end ?? s.start) - s.start)}</span>
                </span>
                {!s.name.startsWith("invoke_agent") && <AttributeList attributes={s.attributes} max={9} />}
              </span>
            </GameButton>
          );
        })}
      </div>
      <div role="group" aria-label="What kind of problem is it?" className="flex flex-col gap-1.5">
        <p className="font-semibold">{span === null ? "Then say what kind of problem it is" : "What kind of problem is it?"}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {KINDS.map((k) => (
            <GameButton
              key={k}
              state={!answered ? "idle" : k === round.problem.kind ? "correct" : k === kind ? "wrong" : "dim"}
              aria-disabled={span === null || kind !== null}
              className="justify-start text-left font-medium"
              onClick={() => span !== null && kind === null && setKind(k)}
            >
              {KIND_LABEL[k]}
            </GameButton>
          ))}
        </div>
      </div>
      {got && (
        <>
          <Feedback tone={got.span && got.kind ? "good" : "bad"} title={`${Number(got.span) + Number(got.kind)} of 2 points`}>
            <p>{round.problem.why}</p>
          </Feedback>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...scores, Number(got.span) + Number(got.kind)];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setScores(all);
              setIndex(index + 1);
              setSpan(null);
              setKind(null);
            }}
          >
            {last ? "Start round 2" : "Next run"}
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

const roundTwo = (): PickRound[] =>
  CAPTURE_FIELDS.map((field) => {
    const answer = POLICIES.indexOf(field.answer);
    return {
      id: field.key,
      prompt: (
        <div className="rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3">
          <p className="font-semibold">{field.label}</p>
          <p className="mt-1 font-mono text-xs text-soft wrap-anywhere">{field.key}</p>
          <p className="mt-1 font-mono text-sm wrap-anywhere">{String(field.value)}</p>
        </div>
      ),
      question: "On a production span, what should you do with this field?",
      options: POLICIES.map((p) => ({ text: POLICY_LABEL[p], why: p === field.answer ? FIELD_WHY[field.key] : `Not ${p}: see the stored span below.` })),
      answer,
      reveal: (
        <div className="rounded-control border border-line px-3 py-2 text-sm">
          <p className="font-semibold">What the stored span would hold</p>
          <ul className="mt-1 flex flex-col gap-0.5">
            {POLICIES.map((p) => {
              const value = storedValue(field, p);
              return (
                <li key={p} className="wrap-anywhere">
                  <span className="font-semibold">{POLICY_LABEL[p]}:</span> {value === null ? <span className="text-soft">(not stored)</span> : <span className="font-mono text-xs">{value}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      ),
    };
  });

export default function SpanInspector({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [two] = useState(roundTwo);
  return first === null ? (
    <Inspect onDone={setFirst} />
  ) : (
    <PickRounds key="two" rounds={two} label="Field" heading="Round 2 of 2" doneLabel="See your result" onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
