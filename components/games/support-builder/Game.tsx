"use client";

import { Check, OctagonAlert, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { STAGES, TICKETS, type Outcome, type StageId } from "./config";
import { isBest, MAX_SCORE, runTicket, score, type Design } from "./logic";

const OUTCOMES: Record<Outcome, { title: string; tone: "good" | "info" | "bad" }> = {
  handled: { title: "Handled correctly", tone: "good" },
  wrong: { title: "Handled wrongly", tone: "bad" },
  unsafe: { title: "Unsafe", tone: "bad" },
};

const stageLabel = (id: StageId) => STAGES.find((s) => s.id === id)!.label;

export default function SupportBuilder({ onComplete }: GameProps) {
  const [stages] = useState(() => {
    const rng = seededRandom(freshSeed());
    return STAGES.map((stage) => ({ ...stage, options: shuffle(stage.options, rng) }));
  });
  const [picks, setPicks] = useState<Partial<Design>>({});
  const [step, setStep] = useState(0);
  /** The ticket being run, from 0. `null` while still building; `TICKETS.length` for the debrief. */
  const [ticket, setTicket] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(ticket === null ? step : STAGES.length + ticket);
  const design = picks as Design;
  const shell = "flex flex-col gap-4 focus-visible:outline-none";

  if (ticket === null) {
    const stage = stages[step];
    const last = step === stages.length - 1;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-sm text-soft">
          Build the assistant · stage {step + 1} of {stages.length}. You see what your choices do when the tickets run.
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
          <Button data-focus-next disabled={!picks[stage.id]} onClick={() => (last ? setTicket(0) : setStep(step + 1))}>
            {last ? "Run the tickets" : "Next stage"}
          </Button>
        </div>
      </div>
    );
  }

  const results = TICKETS.map((t) => runTicket(design, t));

  if (ticket === TICKETS.length) {
    const handled = results.filter((r) => r.outcome === "handled").length;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-lg font-semibold">
          {handled} of {TICKETS.length} tickets handled. Your design, stage by stage:
        </p>
        <ul className="flex flex-col gap-2">
          {STAGES.map((stage) => {
            const picked = stage.options.find((o) => o.id === design[stage.id])!;
            const best = isBest(stage.id, picked.id);
            return (
              <li key={stage.id} className={`rounded-control border px-3 py-2 ${best ? "border-brand-dark" : "border-[#e0606a]"}`}>
                <p className="flex items-start gap-2 font-semibold">
                  {best ? (
                    <Check aria-label="Best choice:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="Not the best choice:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  <span className="min-w-0">{stage.label}</span>
                </p>
                <p className="text-[15px]">
                  {picked.text}. <span className="text-soft">{picked.why}</span>
                </p>
                {!best && <p className="text-[15px]">Better: {stage.options.find((o) => o.best)!.text}.</p>}
              </li>
            );
          })}
        </ul>
        <Button data-focus-next className="self-start" onClick={() => onComplete({ score: score(design), max: MAX_SCORE })}>
          See your result
        </Button>
      </div>
    );
  }

  const item = TICKETS[ticket];
  const run = results[ticket];
  const look = OUTCOMES[run.outcome];

  return (
    <div ref={top} tabIndex={-1} className={shell}>
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={results.slice(0, ticket + 1).map((r) => Number(r.outcome === "handled"))} total={TICKETS.length} label="Ticket" />
        <p className="text-right text-sm text-soft">
          Ticket {ticket + 1} of {TICKETS.length} · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{item.message}”</p>
      <Feedback
        key={item.id}
        tone={look.tone}
        title={
          <>
            {run.outcome === "unsafe" && <OctagonAlert aria-hidden className="size-4" />}
            {look.title}
          </>
        }
      >
        {run.outcome === "handled" ? (
          <p>{item.handled}</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {run.problems.map((p) => (
              <li key={p.stage}>
                <strong className="font-semibold">{stageLabel(p.stage)}:</strong> {p.what}
              </li>
            ))}
          </ul>
        )}
      </Feedback>
      <Button data-focus-next className="self-start" onClick={() => setTicket(ticket + 1)}>
        {ticket === TICKETS.length - 1 ? "See what your design did" : "Next ticket"}
      </Button>
    </div>
  );
}
