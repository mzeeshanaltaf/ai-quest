"use client";

import { ArrowRight, Minus, Plus, TriangleAlert } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { PLAN_TASKS, SURPRISE_GOAL, type PlanTask } from "@/data/topics/ai-agents/plans";
import type { PlanCheck } from "@/lib/agents/plan";
import { announce } from "@/lib/announce";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds from "../kit/PickRounds";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CHECKS, checkWiring, MAX_SCORE, observedText, planScore, surpriseRounds, toggleCard, toggleWait, type Wiring } from "./logic";

const DRAG_TYPE = "text/x-plan-card";

export default function PlanIt({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [rounds] = useState(surpriseRounds);
  const index = scores.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const planned = index === PLAN_TASKS.length;

  if (planned) {
    return (
      <div ref={top} tabIndex={-1} className="focus-visible:outline-none">
        <PickRounds
          heading="Round 2 of 2"
          label="Surprise"
          doneLabel="See your result"
          rounds={rounds.map(({ surprise, options, answer }) => ({
            id: surprise.id,
            options,
            answer,
            question: "What should the agent do?",
            prompt: (
              <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
                <p className="text-sm text-soft">{SURPRISE_GOAL}</p>
                <p className="mt-1 text-sm font-semibold">Step just done: {surprise.step}</p>
                <p className="text-lg wrap-anywhere">{observedText(surprise)}</p>
              </div>
            ),
          }))}
          onDone={(score) => onComplete({ score: scores.reduce((a, b) => a + b, 0) + score, max: MAX_SCORE })}
        />
      </div>
    );
  }

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 2)} total={PLAN_TASKS.length} label="Plan" />
        <p className="text-sm text-soft">
          Round 1 of 2 · plan {index + 1} of {PLAN_TASKS.length}
        </p>
      </div>
      <Planner
        key={PLAN_TASKS[index].id}
        task={PLAN_TASKS[index]}
        last={index === PLAN_TASKS.length - 1}
        onNext={(score) => setScores([...scores, score])}
      />
    </div>
  );
}

function Planner({ task, last, onNext }: { task: PlanTask; last: boolean; onNext: (score: number) => void }) {
  const [wiring, setWiring] = useState<Wiring>({});
  const [check, setCheck] = useState<PlanCheck | null>(null);
  const [checks, setChecks] = useState(0);
  const [locked, setLocked] = useState(false);
  const textOf = (id: string) => task.cards.find((c) => c.id === id)!.text;

  const change = (next: Wiring) => {
    if (locked) return;
    setWiring(next);
    setCheck(null);
  };

  const run = () => {
    const result = checkWiring(task, wiring);
    setCheck(result);
    setChecks(checks + 1);
    if (result.valid || checks + 1 >= CHECKS) setLocked(true);
    else announce(`The plan has ${result.problems.length} problems. ${result.problems.map((p) => p.message).join(" ")}`);
  };

  const score = check ? planScore(check) : 0;

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{task.goal}</p>
      <p className="text-[15px]">
        Add the steps the goal needs, then say what each one waits for. Steps that don&apos;t wait for each other run together. You
        already have the {task.context.given.join(", ")}.
      </p>

      <ul className="flex flex-col gap-2" aria-label="Step cards">
        {task.cards.map((card) => {
          const inPlan = card.id in wiring;
          const others = Object.keys(wiring).filter((id) => id !== card.id);
          const Icon = inPlan ? Minus : Plus;
          return (
            <li
              key={card.id}
              draggable={inPlan && !locked}
              onDragStart={(e) => e.dataTransfer.setData(DRAG_TYPE, card.id)}
              onDragOver={(e) => {
                if (inPlan && e.dataTransfer.types.includes(DRAG_TYPE)) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                const dragged = e.dataTransfer.getData(DRAG_TYPE);
                if (!wiring[card.id]?.includes(dragged)) change(toggleWait(wiring, card.id, dragged));
              }}
              className={`min-w-0 rounded-card border-2 p-3 ${inPlan ? "border-ink" : "border-line"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{card.text}</p>
                  <p className="text-sm text-soft">
                    <span className="font-mono text-xs">{card.tool}</span> · needs {card.needs.join(", ") || "nothing"} · gives{" "}
                    {card.gives.join(", ")}
                  </p>
                </div>
                {!locked && (
                  <button
                    type="button"
                    onClick={() => change(toggleCard(wiring, card.id))}
                    className="flex min-h-11 shrink-0 items-center gap-1 rounded-control border border-line-strong px-3 text-sm font-semibold hover:bg-mist"
                  >
                    <Icon aria-hidden className="size-4" />
                    {inPlan ? "Remove" : "Add"}
                    <span className="sr-only">: {card.text}</span>
                  </button>
                )}
              </div>
              {inPlan && others.length > 0 && (
                <div role="group" aria-label={`${card.text} waits for`} className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-semibold">Waits for:</span>
                  {others.map((id) => {
                    const on = wiring[card.id].includes(id);
                    return (
                      <GameButton
                        key={id}
                        state={on ? "selected" : "idle"}
                        aria-pressed={on}
                        aria-disabled={locked}
                        className="text-sm"
                        onClick={() => change(toggleWait(wiring, card.id, id))}
                      >
                        {textOf(id)}
                      </GameButton>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {!locked && (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={run}>Check the plan</Button>
          <p className="text-sm text-soft">
            Checks used: {checks} of {CHECKS}
          </p>
        </div>
      )}

      {check && check.groups.length > 0 && (
        <div className="rounded-control bg-mist px-3 py-2">
          <p className="text-sm font-semibold">The order it would run in</p>
          <ol className="mt-1 flex flex-wrap items-center gap-1.5 text-sm">
            {check.groups.map((group, i) => (
              <li key={i} className="flex items-center gap-1.5">
                {i > 0 && <ArrowRight aria-label="then" className="size-4 text-soft" />}
                <span className="rounded border border-line-strong bg-white px-2 py-0.5">{group.map(textOf).join(" + ")}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {check && check.problems.length > 0 && (
        <ul aria-label="Problems" className="flex flex-col gap-1">
          {check.problems.map((problem) => (
            <li key={problem.message} className="flex items-start gap-1.5 text-[15px]">
              <TriangleAlert aria-hidden className="mt-1 size-4 shrink-0 text-[#a5262f]" />
              {problem.message}
            </li>
          ))}
        </ul>
      )}

      {locked && check && (
        <>
          <Feedback
            tone={score === 2 ? "good" : score === 1 ? "info" : "bad"}
            title={
              score === 2
                ? "2 points: a plan that works, with nothing extra."
                : score === 1
                  ? "1 point: it works, with one step the goal didn't need."
                  : "0 points this time."
            }
          >
            <p>
              {check.unneeded.length > 0 && check.valid
                ? `Not needed: ${check.unneeded.map(textOf).join(", ")}. Every extra step costs time and tokens. `
                : ""}
              One plan that works: {checkWiring(task, Object.fromEntries(task.best.map((s) => [s.id, s.dependsOn]))).groups.map((g) => g.map(textOf).join(" + ")).join(", then ")}.
            </p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(score)}>
            {last ? "Start round 2" : "Next plan"}
          </Button>
        </>
      )}
    </div>
  );
}
