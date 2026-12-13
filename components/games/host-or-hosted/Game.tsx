"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import { formatScore, type GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CHOICES, METERS, SCENARIOS, type Choice } from "./config";
import { choiceScore, MAX_SCORE, meterWord } from "./logic";

export default function HostOrHosted({ onComplete }: GameProps) {
  const [order] = useState(() => shuffle(SCENARIOS, seededRandom(freshSeed())));
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Choice | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);

  const scenario = order[index];
  const last = index === order.length - 1;
  const score = picked ? choiceScore(scenario, picked) : 0;
  const meters = CHOICES.find((c) => c.id === picked)?.meters;
  const label = (id: Choice) => CHOICES.find((c) => c.id === id)!.label;

  const pick = (choice: Choice) => {
    if (picked) return;
    setPicked(choice);
    setScores((all) => [...all, choiceScore(scenario, choice)]);
  };

  const next = () => {
    if (last) {
      onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MAX_SCORE });
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores} total={order.length} label="Scenario" />
        <p className="text-sm text-soft tabular-nums">
          Scenario {index + 1} of {order.length}
        </p>
      </div>

      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="text-lg font-semibold">{scenario.title}</p>
        <p>{scenario.story}</p>
      </div>

      <div role="group" aria-label="How would you run the model?" className="grid gap-2 sm:grid-cols-3">
        {CHOICES.map((choice) => {
          const state: ChoiceState = !picked
            ? "idle"
            : choice.id === scenario.best
              ? "correct"
              : choice.id === picked
                ? score > 0
                  ? "selected"
                  : "wrong"
                : "dim";
          return (
            <GameButton
              key={choice.id}
              state={state}
              aria-disabled={picked !== null}
              aria-pressed={picked === choice.id}
              className="w-full flex-col gap-0.5"
              onClick={() => pick(choice.id)}
            >
              <span>{choice.label}</span>
              <span className={`text-sm font-normal ${state === "selected" ? "text-white/85" : "text-soft"}`}>{choice.hint}</span>
            </GameButton>
          );
        })}
      </div>

      <div className="rounded-card border border-line p-3">
        <p className="text-sm font-semibold text-soft">
          {picked ? `Trade-offs of “${label(picked)}”` : "Pick an option to see its trade-offs"} · Illustrative
        </p>
        <dl className="mt-2 flex flex-col gap-2">
          {METERS.map((meter) => {
            const level = meters?.[meter.id] ?? 0;
            return (
              <div key={meter.id} className="grid grid-cols-[1fr_4.5rem] items-center gap-x-3 sm:grid-cols-[12rem_1fr_4.5rem]">
                <dt className="text-base">{meter.label}</dt>
                <dd className="col-start-2 row-start-1 text-right text-sm text-soft sm:col-start-3">{level ? meterWord(level) : "–"}</dd>
                <dd aria-hidden className="col-span-2 h-2.5 overflow-hidden rounded-full bg-mist sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  <span
                    className="block h-full rounded-full bg-advanced-dark transition-[width] duration-500 motion-reduce:transition-none"
                    style={{ width: `${level * 20}%` }}
                  />
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      {picked && (
        <>
          <div>
            <Feedback
              tone={score === 1 ? "good" : score > 0 ? "info" : "bad"}
              title={
                score === 1
                  ? `Best choice. ${formatScore(score)} point.`
                  : score > 0
                    ? `Workable, for ${formatScore(score)} point. “${label(scenario.best)}” fits better.`
                    : `“${label(scenario.best)}” fits better.`
              }
            >
              {scenario.why}
            </Feedback>
          </div>
          <Button data-focus-next className="self-start" onClick={next}>
            {last ? "See your result" : "Next scenario"}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </>
      )}
    </div>
  );
}
