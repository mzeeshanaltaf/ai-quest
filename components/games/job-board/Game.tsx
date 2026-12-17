"use client";

import { AlertTriangle, Skull } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { ATTEMPTS, INGEST, WORKERS } from "@/data/topics/ai-app-engineering/traffic";
import { announce } from "@/lib/announce";
import type { JobRun, JobSettings } from "@/lib/appeng/jobs";
import GameButton from "../kit/GameButton";
import PickRounds from "../kit/PickRounds";
import Slider from "../kit/Slider";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { featureRounds, MAX_SCORE, runQueue, STORY_JOBS, targetsMet, TEST_RUNS } from "./logic";

const good = INGEST.jobs.filter((j) => !j.corrupt).length;

export default function JobBoard({ onComplete }: GameProps) {
  const [placed, setPlaced] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(placed);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {placed === null ? (
        <PickRounds
          heading="Round 1 of 2"
          label="Feature"
          doneLabel="Start round 2"
          rounds={featureRounds.map(({ feature, options, answer }) => ({
            id: feature.id,
            options,
            answer,
            question: "Where should this work run?",
            prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{feature.text}</p>,
          }))}
          onDone={setPlaced}
        />
      ) : (
        <Run onDone={(score) => onComplete({ score: placed + score, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function targets(run: JobRun) {
  const ingested = run.results.filter((r, i) => !INGEST.jobs[i].corrupt && r.status === "done").length;
  const corrupt = run.results.find((_, i) => INGEST.jobs[i].corrupt)!;
  return [
    {
      met: run.met.deadline,
      text: run.finishedAt === null ? `Only ${ingested} of ${good} good documents ingested` : `All ${good} good documents in by ${run.finishedAt.toFixed(0)} s`,
      target: `all ${good} by ${INGEST.deadlineSeconds} s`,
    },
    {
      met: run.met.noDuplicates,
      text: run.duplicates === 0 ? "No duplicate chunks" : `${run.duplicates} duplicate chunks`,
      target: "none",
    },
    {
      met: run.met.corruptParked,
      text:
        corrupt.status === "dead"
          ? `The corrupt PDF is in the dead-letter queue after ${corrupt.attempts} ${corrupt.attempts === 1 ? "attempt" : "attempts"}`
          : "The corrupt PDF was never parked",
      target: `parked after at most ${INGEST.corruptMaxAttempts} attempts`,
    },
  ];
}

/** The three jobs whose story explains the numbers. */
function Story({ run }: { run: JobRun }) {
  return (
    <ul aria-label="Three jobs, in detail" className="flex flex-col gap-1.5 text-sm">
      {STORY_JOBS.map((id) => {
        const result = run.results.find((r) => r.id === id)!;
        const spec = INGEST.jobs.find((j) => j.id === id)!;
        const crashed = INGEST.crash?.jobId === id;
        const line = spec.corrupt
          ? result.status === "dead"
            ? `corrupt file: failed ${result.attempts} times, then moved to the dead-letter queue`
            : "corrupt file: still trying"
          : crashed
            ? result.status === "dead"
              ? "its worker crashed and it ran out of attempts: dead-letter queue"
              : `its worker crashed; it came back after ${INGEST.visibilitySeconds} s and ran again`
            : result.status === "dead"
              ? "failed once, had no attempts left: dead-letter queue"
              : `failed once, then ${result.attempts > 1 ? "succeeded on the next attempt" : "succeeded"}`;
        return (
          <li key={id} className="flex flex-wrap items-center gap-x-2 rounded-control border border-line px-3 py-2">
            {result.status === "dead" ? <Skull aria-hidden className="size-4 shrink-0 text-[#a5262f]" /> : <AlertTriangle aria-hidden className="size-4 shrink-0 text-intermediate-ink" />}
            <span className="font-mono font-semibold">{id}</span>
            <span className="min-w-0 flex-1 basis-56">{line}</span>
            <span className="ml-auto tabular-nums">
              {result.chunks} chunks{result.duplicates > 0 ? <strong className="text-[#a5262f]"> ({result.duplicates} too many)</strong> : ""}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Run({ onDone }: { onDone: (score: number) => void }) {
  const [settings, setSettings] = useState<JobSettings>({ workers: 2, maxAttempts: 4, idempotent: false });
  const [run, setRun] = useState<JobRun | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;

  const change = (patch: Partial<JobSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    setRun(null);
  };

  const start = () => {
    const next = runQueue(settings);
    setRun(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, targetsMet(next)));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · simulated queue</p>
      <p>
        {INGEST.jobs.length} documents are waiting to be ingested. Four fail once, one is a corrupt PDF that always fails, and a worker crashes on {INGEST.crash!.jobId}. 1 point for each target met, best
        of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Slider label="Workers" value={settings.workers} min={WORKERS.min} max={WORKERS.max} step={1} onChange={(workers) => change({ workers })} />
        <Slider label="Maximum attempts" value={settings.maxAttempts} min={ATTEMPTS.min} max={ATTEMPTS.max} step={1} onChange={(maxAttempts) => change({ maxAttempts })} />
        <div className="flex flex-wrap gap-2">
          <GameButton state={settings.idempotent ? "selected" : "idle"} aria-pressed={settings.idempotent} onClick={() => change({ idempotent: !settings.idempotent })}>
            Idempotent writes: {settings.idempotent ? "on" : "off"}
          </GameButton>
        </div>
        <p className="text-sm text-soft">{settings.idempotent ? "A second run replaces the document's chunks." : "A second run adds its chunks to the ones already there."}</p>
        {/* Removed, not disabled, when there is nothing left to try: focus then moves to the result button. */}
        {!spent && !finished && (
          <Button className="self-start" onClick={start}>
            Run the queue
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {run && (
        <>
          <TargetList items={targets(run)} />
          <Story run={run} />
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
    </div>
  );
}
