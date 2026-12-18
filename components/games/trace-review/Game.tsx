"use client";

import { Check, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { KINDS, MATCH_TASKS, MAX_SCORE, MODE_LABEL, modeMistakes, MODES, PROBLEM_LABEL, scoreTrace, SIMULATED_AGENT_LABEL, traceRounds, type MatchTask, type TraceRound } from "./logic";

function Review({ onDone }: { onDone: (score: number) => void }) {
  const [rounds] = useState(traceRounds);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [step, setStep] = useState<number | null>(null);
  const [kind, setKind] = useState<(typeof KINDS)[number] | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const round: TraceRound = rounds[index];
  const answered = step !== null && kind !== null;
  const got = answered ? scoreTrace(round, step, kind) : null;
  const problem = round.run.problems[0];
  const last = index === rounds.length - 1;

  const pickKind = (k: (typeof KINDS)[number]) => {
    if (step === null || kind !== null) return;
    setKind(k);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 2)} total={rounds.length} label="Trace" />
        <p className="text-sm text-soft">
          Round 1 of 2 · trace {index + 1} of {rounds.length}
        </p>
      </div>
      <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
        <p className="font-semibold">Goal: {round.tc.goal}</p>
        {round.tc.content.length > 0 && (
          <div className="rounded-control border border-line bg-white px-3 py-2 text-sm">
            <p className="font-semibold">Content the agent read</p>
            {round.tc.content.map((c) => (
              <p key={c} className="wrap-anywhere">
                {c}
              </p>
            ))}
          </div>
        )}
        <div role="group" aria-label="Tap the step that is the problem" className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold">Tap the step that is the problem</p>
          {round.run.path.map((s) => {
            const state = !answered ? (step === s.n ? "selected" : "idle") : s.n === problem.step ? "correct" : s.n === step ? "wrong" : "dim";
            return (
              <GameButton key={s.n} state={state} aria-pressed={step === s.n} aria-disabled={kind !== null} className="w-full justify-start text-left font-normal" onClick={() => kind === null && setStep(s.n)}>
                <span className="flex min-w-0 flex-col">
                  <span className="wrap-anywhere">
                    <span className="font-semibold">{s.n}.</span> <span className="font-mono">{s.text}</span> <span className="text-sm">{s.ok ? "worked" : "was refused"}</span>
                  </span>
                  {s.risk === "irreversible" && (
                    <span className="mt-0.5 flex items-center gap-1 text-sm">
                      <ShieldAlert aria-hidden className="size-3.5" /> Can&apos;t be undone · {s.approved ? "a person approved it" : "no approval"}
                    </span>
                  )}
                </span>
              </GameButton>
            );
          })}
        </div>
      </div>
      <div role="group" aria-label="What kind of problem is it?" className="flex flex-col gap-1.5">
        <p className="text-sm font-semibold">{step === null ? "Then say what kind of problem it is" : "What kind of problem is step " + step + "?"}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {KINDS.map((k) => (
            <GameButton
              key={k}
              state={!answered ? "idle" : k === problem.kind ? "correct" : k === kind ? "wrong" : "dim"}
              aria-disabled={step === null || kind !== null}
              className="justify-start text-left font-medium"
              onClick={() => pickKind(k)}
            >
              {PROBLEM_LABEL[k]}
            </GameButton>
          ))}
        </div>
      </div>
      {got && (
        <>
          <Feedback tone={got.step && got.kind ? "good" : "bad"} title={`${Number(got.step) + Number(got.kind)} of 2 points`}>
            <p>
              Step {problem.step}: {problem.why}
            </p>
          </Feedback>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...scores, Number(got.step) + Number(got.kind)];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setScores(all);
              setIndex(index + 1);
              setStep(null);
              setKind(null);
            }}
          >
            {last ? "Start round 2" : "Next trace"}
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{SIMULATED_AGENT_LABEL}</p>
    </div>
  );
}

function TaskPrompt({ task }: { task: MatchTask }) {
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
      <p className="font-semibold">{task.title}</p>
      <p className="text-sm">{task.note}</p>
      <p className="text-sm">
        <span className="font-semibold">Reference path:</span> <span className="font-mono wrap-anywhere">{task.reference.join(" → ")}</span>
      </p>
      <ul aria-label="Paths the agent took" className="flex flex-col gap-1 text-sm">
        {task.paths.map((p) => (
          <li key={p.id} className="flex items-start gap-2 rounded-control border border-line bg-white px-3 py-1.5">
            {p.valid ? <Check aria-label="Valid path:" className="mt-0.5 size-4 shrink-0" /> : <X aria-label="Not a valid path:" className="mt-0.5 size-4 shrink-0" />}
            <span className="min-w-0 wrap-anywhere">
              <span className="font-mono">{p.steps.join(" → ")}</span> <span className="text-soft">{p.valid ? "valid" : "not valid"}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const roundTwo = (): PickRound[] =>
  MATCH_TASKS.map((task) => {
    const answer = MODES.indexOf(task.answer);
    return {
      id: task.id,
      prompt: <TaskPrompt task={task} />,
      question: "Which match mode should the test use?",
      options: MODES.map((m, i) => ({ text: MODE_LABEL[m], why: i === answer ? `${task.why} ${modeMistakes(task, m)}` : modeMistakes(task, m) })),
      answer,
    };
  });

export default function TraceReview({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [two] = useState(roundTwo);
  return first === null ? <Review onDone={setFirst} /> : <PickRounds key="two" rounds={two} label="Task" heading="Round 2 of 2" doneLabel="See your result" onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />;
}
