"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { INCIDENT_TITLE, isBest, MAX_SCORE, night, OUTCOME_LABEL, score, stageOf, STAGES, type IncidentReport, type TelemetryConfig } from "./logic";

export default function NightShift({ onComplete }: GameProps) {
  const [stages] = useState(() => {
    const rng = seededRandom(freshSeed());
    return STAGES.map((stage) => ({ ...stage, options: shuffle(stage.options, rng) }));
  });
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  /** The incident being shown, from 0. `null` while still picking; the number of incidents for the debrief. */
  const [shown, setShown] = useState<number | null>(null);
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(shown === null ? step : STAGES.length + shown);
  const chosen = picks as unknown as TelemetryConfig;
  const shell = "flex flex-col gap-4 focus-visible:outline-none";

  if (shown === null) {
    const stage = stages[step];
    const last = step === stages.length - 1;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-sm text-soft">
          You are on call tonight · stage {step + 1} of {stages.length}. Six incidents run once you have chosen.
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
              setReports(night(chosen));
              setShown(0);
            }}
          >
            {last ? "Start the night shift" : "Next stage"}
          </Button>
        </div>
      </div>
    );
  }

  if (shown === reports.length) {
    const done = reports.filter((r) => r.outcome === "handled").length;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-lg font-semibold">
          {done} of {reports.length} incidents handled. Your setup, stage by stage:
        </p>
        <ul className="flex flex-col gap-2">
          {STAGES.map((stage) => {
            const picked = stage.options.find((o) => o.id === picks[stage.id])!;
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
        <Button data-focus-next className="self-start" onClick={() => onComplete({ score: score(chosen, reports), max: MAX_SCORE })}>
          See your result
        </Button>
      </div>
    );
  }

  const current = reports[shown];
  const ok = current.outcome === "handled";
  const stage = current.stage ? stageOf(current.stage) : null;
  const pick = stage?.options.find((o) => o.id === picks[stage.id]);
  return (
    <div ref={top} tabIndex={-1} className={shell}>
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={reports.slice(0, shown + 1).map((r) => Number(r.outcome === "handled"))} total={reports.length} label="Incident" />
        <p className="text-right text-sm text-soft">
          Incident {shown + 1} of {reports.length}
        </p>
      </div>
      <div className="rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3">
        <p className="text-lg font-semibold">{INCIDENT_TITLE[current.id]}</p>
      </div>
      <Feedback key={current.id} tone={ok ? "good" : "bad"} title={OUTCOME_LABEL[current.outcome]}>
        <p>{current.detail}</p>
        {stage && pick && (
          <p className="mt-1.5">
            <strong className="font-semibold">{stage.label}:</strong> you chose &ldquo;{pick.text}&rdquo;. {pick.why}
          </p>
        )}
      </Feedback>
      <Button data-focus-next className="self-start" onClick={() => setShown(shown + 1)}>
        {shown === reports.length - 1 ? "See what your setup did" : "Next incident"}
      </Button>
      <p className="text-sm text-soft">{SIMULATED_TRAFFIC_LABEL}</p>
    </div>
  );
}
