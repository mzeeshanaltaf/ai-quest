"use client";

import { AlertTriangle, Check, Cog, Hourglass, PlugZap, Skull, type LucideIcon } from "lucide-react";
import { MANUAL } from "@/data/topics/ai-app-engineering/traffic";
import { runJobs, statusAt, type JobEvent } from "@/lib/appeng/jobs";
import AnimFrame from "./AnimFrame";

const RUN = runJobs(MANUAL, { workers: 2, maxAttempts: 3, idempotent: true });
const END = Math.ceil(Math.max(...RUN.events.map((e) => e.at)));
const FRAMES = END + 3;
const TITLES: Record<string, string> = { "j-81": "A 200-page manual", "j-82": "A one-page FAQ", "j-83": "A corrupt PDF" };
const ZONES = ["Queue", "Worker", "Done", "Dead-letter queue"] as const;

type Status = ReturnType<typeof statusAt>["status"];
const COLUMN: Record<Status, number> = { queued: 0, running: 1, done: 2, failed: 3 };
const CHIP: Record<Status, [LucideIcon, string]> = {
  queued: [Hourglass, "queued"],
  running: [Cog, "running"],
  done: [Check, "done"],
  failed: [Skull, "failed"],
};

function message(event: JobEvent | undefined, jobId: string): string {
  if (!event) return "Waiting for a worker.";
  const spec = MANUAL.jobs.find((j) => j.id === jobId)!;
  switch (event.kind) {
    case "start":
      return `Worker ${event.worker! + 1} took it (try ${event.attempt}).`;
    case "done":
      return event.attempt > 1 ? `Done on try ${event.attempt}. The document still holds ${event.chunks} chunks: the write replaced them.` : `Done: ${event.chunks} chunks stored.`;
    case "failed":
      return `Try ${event.attempt} failed. It goes back on the queue after a wait.`;
    case "retry-queued":
      return `Waiting out the backoff before try ${event.attempt + 1}.`;
    case "crashed":
      return `Worker ${event.worker! + 1} crashed after writing ${event.chunks} chunks, before saying "done".`;
    case "back-on-queue":
      return `Nobody confirmed it within ${MANUAL.visibilitySeconds} s, so it is back on the queue.`;
    case "dead-letter":
      return `${event.attempt} tries failed (${spec.corrupt ? "the file is corrupt" : "out of attempts"}). Parked in the dead-letter queue for a person to look at.`;
  }
}

function Card({ jobId, now }: { jobId: string; now: number }) {
  const { status, attempt } = statusAt(RUN, jobId, now);
  const events = RUN.events.filter((e) => e.jobId === jobId && e.at <= now);
  const last = events[events.length - 1];
  const spec = MANUAL.jobs.find((j) => j.id === jobId)!;
  const startedAt = [...events].reverse().find((e) => e.kind === "start")?.at ?? 0;
  const progress = status === "running" ? Math.min(99, Math.round(((now - startedAt) / spec.seconds) * 100)) : status === "done" ? 100 : 0;
  const [Icon, word] = CHIP[status];
  const crashed = last?.kind === "crashed";
  const Shown = crashed ? PlugZap : Icon;
  const column = crashed ? 1 : COLUMN[status];
  return (
    <li className="flex flex-col gap-1 rounded-control border border-line px-2 py-2 text-sm">
      <p className="flex min-h-11 flex-wrap items-baseline gap-x-2">
        <span className="font-mono font-semibold">{jobId}</span>
        <span className="text-soft">{TITLES[jobId]}</span>
        <span className="ml-auto font-mono text-xs">
          GET /v1/jobs/{jobId} → {crashed ? "running" : word}
          {status === "running" && !crashed ? ` ${progress}%` : ""}
        </span>
      </p>
      <div className="grid grid-cols-4 gap-1 text-center text-[11px] leading-tight text-soft">
        {ZONES.map((zone, i) => (
          <div key={zone} className={`flex min-h-12 flex-col items-center justify-center rounded-sm border px-0.5 ${i === column ? "border-ink bg-white" : "border-dashed border-line"} ${i === 3 && i !== column ? "bg-mist" : ""}`}>
            {i === column ? (
              <span className={`flex flex-col items-center gap-0.5 font-semibold ${status === "failed" ? "text-[#a5262f]" : "text-ink"}`}>
                <Shown aria-hidden className="size-4" />
                {crashed ? "crashed" : word}
                {attempt > 1 && <span className="font-normal text-soft">try {attempt}</span>}
              </span>
            ) : (
              zone
            )}
          </div>
        ))}
      </div>
      <p className="flex min-h-[4.5rem] items-start gap-1.5">
        {(last?.kind === "failed" || last?.kind === "crashed" || last?.kind === "dead-letter") && <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-intermediate-ink" />}
        <span>{message(last, jobId)}</span>
      </p>
    </li>
  );
}

export default function JobConveyor() {
  return (
    <AnimFrame
      label="Three jobs ride a queue to two workers. A manual is uploaded and the API answers 202 Accepted with a job ID at once. Its worker crashes after writing, so after a visibility timeout the job returns to the queue and runs again, and the chunk count stays the same because the write is idempotent. A corrupt PDF fails three times and lands in the dead-letter queue."
      caption="The API answers at once and the work happens elsewhere. A crash only delays a job, and a job that never works ends up where a person can see it."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f >= FRAMES - 3 ? 1200 : 750)}
      staticFrame={Math.min(15, END)}
    >
      {(frame) => {
        const now = Math.min(frame, END);
        return (
          <div className="flex flex-col gap-3">
            <p className="rounded-control bg-ink px-3 py-2 font-mono text-xs text-white">
              POST /v1/documents → 202 Accepted · job_id j-81 <span className="text-white/70">(the answer came at 0 s)</span>
              <br />
              <span className="text-white/70">Simulated clock:</span> {now} s
            </p>
            <ul className="flex flex-col gap-2">
              {MANUAL.jobs.map((j) => (
                <Card key={j.id} jobId={j.id} now={now} />
              ))}
            </ul>
          </div>
        );
      }}
    </AnimFrame>
  );
}
