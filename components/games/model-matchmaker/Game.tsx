"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ARCHETYPES, JOBS, type ArchetypeId } from "./config";
import { bestPicks, jobScore, MAX_SCORE, mismatches, pickLabel, POINTS_PER_JOB, type Pick } from "./logic";

export default function ModelMatchmaker({ onComplete }: GameProps) {
  const [order] = useState(() => shuffle(JOBS, seededRandom(freshSeed())));
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [model, setModel] = useState<ArchetypeId | null>(null);
  const [routing, setRouting] = useState(false);
  const [submitted, setSubmitted] = useState<Pick | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);

  const job = order[index];
  const last = index === order.length - 1;
  const score = submitted ? jobScore(job, submitted) : 0;
  const found = submitted ? mismatches(job, submitted) : [];

  const submit = () => {
    if (!model || submitted) return;
    const pick = { model, routing };
    setSubmitted(pick);
    setScores((all) => [...all, jobScore(job, pick)]);
  };

  const next = () => {
    if (last) {
      onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MAX_SCORE });
      return;
    }
    setIndex(index + 1);
    setModel(null);
    setRouting(false);
    setSubmitted(null);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / POINTS_PER_JOB)} total={order.length} label="Job" />
        <p className="text-right text-sm text-soft">
          Job {index + 1} of {order.length} · <span className="font-semibold">Made-up models</span>
        </p>
      </div>

      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="text-lg font-semibold">{job.title}</p>
        <p>{job.story}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Requirements">
          {job.chips.map((chip) => (
            <li key={chip} className="rounded-full border border-line-strong bg-white px-2.5 py-1 text-sm">
              {chip}
            </li>
          ))}
        </ul>
      </div>

      <div role="group" aria-label="Which model?" className="grid gap-2 sm:grid-cols-2">
        {ARCHETYPES.map((a) => (
          <GameButton
            key={a.id}
            state={model === a.id ? "selected" : "idle"}
            aria-pressed={model === a.id}
            aria-disabled={submitted !== null}
            className="w-full flex-col items-start gap-0.5 text-left"
            onClick={() => !submitted && setModel(a.id)}
          >
            <span>{a.label}</span>
            <span className={`text-sm font-normal ${model === a.id ? "text-white/85" : "text-soft"}`}>{a.facts}</span>
          </GameButton>
        ))}
      </div>

      <label className="flex min-h-11 items-start gap-3">
        <input
          type="checkbox"
          checked={routing}
          disabled={submitted !== null}
          onChange={(e) => setRouting(e.target.checked)}
          className="mt-1 size-5 shrink-0 accent-brand-ink"
        />
        <span>
          <span className="font-semibold">Add routing</span>
          <span className="block text-sm text-soft">
            The fast small hosted model takes each request first and passes it to your pick when unsure.
          </span>
        </span>
      </label>

      {!submitted ? (
        <Button className="self-start" onClick={submit} disabled={!model}>
          Check the match
        </Button>
      ) : (
        <>
          <div>
            <Feedback
              tone={score === POINTS_PER_JOB ? "good" : score > 0 ? "info" : "bad"}
              title={`${pickLabel(submitted)}: ${score} of ${POINTS_PER_JOB} points`}
            >
              {found.length > 0 && (
                <ul className="mb-2 list-disc pl-5">
                  {found.map((m) => (
                    <li key={m.reason}>{m.reason}</li>
                  ))}
                </ul>
              )}
              <p>
                {score < POINTS_PER_JOB && <strong className="font-semibold">Better: {bestPicks(job).map(pickLabel).join(" or ")}. </strong>}
                {job.why}
              </p>
            </Feedback>
          </div>
          <Button data-focus-next className="self-start" onClick={next}>
            {last ? "See your result" : "Next job"}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </>
      )}
    </div>
  );
}
