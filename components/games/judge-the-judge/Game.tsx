"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { criteria, HABITS, LINES_TO_PICK, MAX_SCORE, panels, RUBRIC_LINES, runRubric, TRUST_OPTIONS, type RubricRun } from "./logic";

const box = "rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3";

const panelRounds = (): PickRound[] =>
  panels().map((p) => ({
    id: p.id,
    prompt: (
      <div className={box}>
        <p className="font-semibold">{p.title}</p>
        <ul className="mt-1 list-disc pl-5">
          {p.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    ),
    question: "Which habit does this show?",
    options: HABITS.map((h) => ({ text: h.label, why: h.id === p.habit ? h.why : "That isn't what these numbers show." })),
    answer: HABITS.findIndex((h) => h.id === p.habit),
  }));

const criterionRounds = (): PickRound[] =>
  criteria().map((c) => ({
    id: c.id,
    prompt: (
      <div className={box}>
        <p className="font-semibold">{c.text}</p>
        <p className="mt-1">
          On 12 labelled replies the judge agreed with people on {c.agreement.agree} and caught {c.agreement.failuresCaught} of {c.agreement.failures} failures.
        </p>
        <p className="text-sm text-soft">{c.codeCanCheck ? "A code check could test this exactly." : "Code can't test this exactly."}</p>
      </div>
    ),
    question: "What do you trust with it?",
    options: TRUST_OPTIONS.map((o) => ({ text: o.label, why: o.id === c.answer ? c.why : "The numbers point elsewhere." })),
    answer: TRUST_OPTIONS.findIndex((o) => o.id === c.answer),
  }));

export default function JudgeTheJudge({ onComplete }: GameProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [scores, setScores] = useState<number[]>([]);
  const [rounds] = useState(() => ({ habits: panelRounds(), trust: criterionRounds() }));
  const add = (n: number, next: 1 | 2) => {
    setScores((s) => [...s, n]);
    setStep(next);
  };
  return (
    <div className="flex flex-col gap-4">
      {step === 0 && <Rubric onDone={(n) => add(n, 1)} />}
      {step === 1 && <PickRounds key="habits" rounds={rounds.habits} label="Panel" heading="Round 2 of 3 · find the habit" doneLabel="Start round 3" onDone={(n) => add(n, 2)} />}
      {step === 2 && (
        <PickRounds
          key="trust"
          rounds={rounds.trust}
          label="Criterion"
          heading="Round 3 of 3 · trust it?"
          doneLabel="See your result"
          onDone={(n) => onComplete({ score: scores.reduce((a, b) => a + b, 0) + n, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">The judge is scripted: its verdicts are stored. Agreement, failures caught and the panels are computed.</p>
    </div>
  );
}

function Rubric({ onDone }: { onDone: (score: number) => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [run, setRun] = useState<RubricRun | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(run);
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < LINES_TO_PICK ? [...c, id] : c));

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">Round 1 of 3 · write the rubric</p>
      <p>
        Write the rubric for “Did the reply follow the returns policy?”. Pick {LINES_TO_PICK} of the 7 lines. The scripted judge runs your rubric over 12 replies that people labelled, and a reply passes only if every line passes.
        1 point for each good line.
      </p>
      <div role="group" aria-label="Rubric lines" className="flex flex-col gap-2">
        {RUBRIC_LINES.map((l) => {
          const on = chosen.includes(l.id);
          return (
            <GameButton
              key={l.id}
              state={run ? (on ? (l.good ? "correct" : "wrong") : "dim") : on ? "selected" : "idle"}
              aria-pressed={on}
              aria-disabled={run !== null}
              className="w-full justify-start text-left"
              onClick={() => !run && toggle(l.id)}
            >
              {l.text}
            </GameButton>
          );
        })}
      </div>
      {!run && (
        <Button className="self-start" disabled={chosen.length !== LINES_TO_PICK} onClick={() => setRun(runRubric(chosen))}>
          Run the judge ({chosen.length} of {LINES_TO_PICK} picked)
        </Button>
      )}
      {run && (
        <>
          <Feedback
            tone={run.points === LINES_TO_PICK ? "good" : "bad"}
            title={`Agreement ${run.agreement.agree} of ${run.agreement.total}. Failures caught ${run.agreement.failuresCaught} of ${run.agreement.failures}. ${run.points} ${run.points === 1 ? "point" : "points"}.`}
          >
            {RUBRIC_LINES.filter((l) => chosen.includes(l.id)).map((l) => (
              <p key={l.id} className="mb-1">
                <strong>{l.text}:</strong> {l.why}
              </p>
            ))}
          </Feedback>
          {run.disagreements.length > 0 && (
            <div role="group" aria-label="Replies where the judge and a person disagreed" className="flex flex-col gap-1.5">
              <p className="text-sm font-semibold">Where the judge and a person disagreed:</p>
              <ul className="flex flex-col gap-1.5">
                {run.disagreements.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-control border border-line px-3 py-2 text-sm">
                    <X aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                    <span className="min-w-0 flex-1 basis-56 wrap-anywhere">“{d.text}”</span>
                    <span className="whitespace-nowrap">Person: {d.human ? "pass" : "fail"}</span>
                    <span className="whitespace-nowrap">Judge: {d.judge ? "pass" : "fail"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {run.disagreements.length === 0 && (
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
              <Check aria-hidden className="size-4" /> The judge agrees with people on every reply.
            </p>
          )}
          <Button data-focus-next className="self-start" onClick={() => onDone(run.points)}>
            Start round 2
          </Button>
        </>
      )}
    </div>
  );
}
