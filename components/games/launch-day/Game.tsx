"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { isBest, LAUNCH_LABEL, MAX_SCORE, OUTCOME_LABELS, runAll, score, stageOf, STAGES, type Incident, type LaunchPicks } from "./logic";

export default function LaunchDay({ onComplete }: GameProps) {
  const [stages] = useState(() => {
    const rng = seededRandom(freshSeed());
    return STAGES.map((stage) => ({ ...stage, options: shuffle(stage.options, rng) }));
  });
  const [picks, setPicks] = useState<Partial<LaunchPicks>>({});
  const [step, setStep] = useState(0);
  /** The incident being shown, from 0. `null` while still picking; the number of incidents for the debrief. */
  const [incident, setIncident] = useState<number | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(incident === null ? step : STAGES.length + incident);
  const chosen = picks as LaunchPicks;
  const shell = "flex flex-col gap-4 focus-visible:outline-none";

  if (incident === null) {
    const stage = stages[step];
    const last = step === stages.length - 1;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-sm text-soft">
          Launch day for Acme Assist · stage {step + 1} of {stages.length}. Six incidents run once you have chosen.
        </p>
        <p className="text-lg font-semibold">
          {stage.label}: {stage.question}
        </p>
        <div role="group" aria-label={stage.label} className="flex flex-col gap-2">
          {stage.options.map((option) => (
            <GameButton
              key={option.id}
              state={picks[stage.id] === option.id ? "selected" : "idle"}
              aria-pressed={picks[stage.id] === option.id}
              className="w-full justify-start text-left font-medium"
              onClick={() => setPicks((p) => ({ ...p, [stage.id]: option.id }))}
            >
              {option.text}
            </GameButton>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {step > 0 && (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <Button
            data-focus-next
            disabled={!picks[stage.id]}
            onClick={() => {
              if (!last) return setStep(step + 1);
              setIncidents(runAll(chosen));
              setIncident(0);
            }}
          >
            {last ? "Start launch day" : "Next stage"}
          </Button>
        </div>
      </div>
    );
  }

  if (incident === incidents.length) {
    const done = incidents.filter((i) => i.outcome === "handled").length;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-lg font-semibold">
          {done} of {incidents.length} incidents handled. Your stack, stage by stage:
        </p>
        <ul className="flex flex-col gap-2">
          {STAGES.map((stage) => {
            const picked = stage.options.find((o) => o.id === chosen[stage.id])!;
            const best = isBest(stage.id, picked.id);
            return (
              <li key={stage.id} className={`rounded-control border px-3 py-2 ${best ? "border-brand-dark" : "border-[#e0606a]"}`}>
                <p className="flex items-start gap-2 font-semibold">
                  {best ? <Check aria-label="Best choice:" className="mt-1 size-4 shrink-0 text-brand-ink" /> : <X aria-label="Not the best choice:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />}
                  <span className="min-w-0">
                    {stage.label} <span className="font-normal text-soft">({stage.lesson})</span>
                  </span>
                </p>
                <p className="text-[15px]">
                  {picked.text}. <span className="text-soft">{picked.why}</span>
                </p>
                {!best && <p className="text-[15px]">Better: {stage.options.find((o) => isBest(stage.id, o.id))!.text}.</p>}
              </li>
            );
          })}
        </ul>
        <Button data-focus-next className="self-start" onClick={() => onComplete({ score: score(chosen), max: MAX_SCORE })}>
          See your result
        </Button>
      </div>
    );
  }

  const current = incidents[incident];
  const stage = stageOf(current.stage);
  const ok = current.outcome === "handled";
  const pick = stage.options.find((o) => o.id === chosen[stage.id])!;
  return (
    <div ref={top} tabIndex={-1} className={shell}>
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={incidents.slice(0, incident + 1).map((i) => Number(i.outcome === "handled"))} total={incidents.length} label="Incident" />
        <p className="text-right text-sm text-soft">
          Incident {incident + 1} of {incidents.length} · <span className="font-semibold">Simulated day</span>
        </p>
      </div>
      <div className="rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3">
        <p className="text-lg font-semibold">{current.title}</p>
      </div>
      <Feedback key={current.id} tone={ok ? "good" : "bad"} title={OUTCOME_LABELS[current.outcome]}>
        <p>{current.detail}</p>
        {!ok && (
          <p className="mt-1.5">
            <strong className="font-semibold">{stage.label}:</strong> you chose &ldquo;{pick.text}&rdquo;. {pick.why}
          </p>
        )}
      </Feedback>
      <Button data-focus-next className="self-start" onClick={() => setIncident(incident + 1)}>
        {incident === incidents.length - 1 ? "See what your stack did" : "Next incident"}
      </Button>
      <p className="text-sm text-soft">{LAUNCH_LABEL}</p>
    </div>
  );
}
