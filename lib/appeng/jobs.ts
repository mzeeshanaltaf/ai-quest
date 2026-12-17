/**
 * A background job queue on a simulated clock (lesson I7): jobs wait in a queue, workers take them,
 * a worker that dies leaves its job to come back after a visibility timeout, failed jobs are tried
 * again with backoff, and a job that keeps failing ends in the dead-letter queue. Writes are either
 * idempotent (they replace the document's chunks) or they append. Backoff comes from
 * `lib/agents/retry.ts`. Nothing reads the real clock.
 */
import { backoff, type RetryPolicy } from "../agents/retry";

export interface JobSpec {
  id: string;
  /** The chunks the job writes when it finishes. */
  chunks: number;
  /** Seconds a good run takes. */
  seconds: number;
  /** Fails on its first receive, before it writes anything. */
  flaky?: boolean;
  /** Fails on every receive: a corrupt file. */
  corrupt?: boolean;
}

export interface JobScenario {
  jobs: readonly JobSpec[];
  /** A worker dies on this receive of this job, after it has written but before it says "done". */
  crash?: { jobId: string; receive: number };
  /** A job that isn't acknowledged by then goes back on the queue. */
  visibilitySeconds: number;
  /** A crashed worker is replaced after this long. */
  restartSeconds: number;
  /** Every good document should be in by now. */
  deadlineSeconds: number;
  /** The wait before a retry: base × 2^n, capped. No jitter, so a run is the same every time. */
  retry: { baseSeconds: number; capSeconds: number };
  /** Receives before the dead-letter queue takes a job that was never going to work. */
  corruptMaxAttempts: number;
}

export interface JobSettings {
  workers: number;
  /** Receives, the first included. */
  maxAttempts: number;
  /** Writes replace the document's chunks, so a second run changes nothing. */
  idempotent: boolean;
}

export type JobEventKind = "start" | "done" | "failed" | "crashed" | "back-on-queue" | "retry-queued" | "dead-letter";

export interface JobEvent {
  at: number;
  jobId: string;
  kind: JobEventKind;
  worker?: number;
  /** Which receive of the job this is. */
  attempt: number;
  /** Chunks the document holds just after this event. */
  chunks?: number;
}

export interface JobResult {
  id: string;
  status: "done" | "dead";
  attempts: number;
  /** When the job was acknowledged, or when it was given up on. */
  endedAt: number;
  /** Chunks the document holds at the end. */
  chunks: number;
  /** Chunks beyond what one run writes. */
  duplicates: number;
}

export interface JobRun {
  results: JobResult[];
  events: JobEvent[];
  duplicates: number;
  /** When the last good document was ingested, or `null` if one never was. */
  finishedAt: number | null;
  deadLetter: JobResult[];
  met: { deadline: boolean; noDuplicates: boolean; corruptParked: boolean };
}

const NO_JITTER = () => 0;

export function runJobs(scenario: JobScenario, settings: JobSettings): JobRun {
  const workers = Array.from({ length: Math.max(1, settings.workers) }, () => 0);
  const waiting = scenario.jobs.map((job, order) => ({ job, order, availableAt: 0, receives: 0 }));
  const written = new Map<string, number>();
  const results = new Map<string, JobResult>();
  const events: JobEvent[] = [];
  const policy = (): RetryPolicy => ({ maxAttempts: settings.maxAttempts, baseSeconds: scenario.retry.baseSeconds, capSeconds: scenario.retry.capSeconds, jitter: false });

  const log = (at: number, jobId: string, kind: JobEventKind, attempt: number, extra: Partial<JobEvent> = {}) =>
    events.push({ at, jobId, kind, attempt, ...extra });
  const write = (spec: JobSpec) => {
    const now = settings.idempotent ? spec.chunks : (written.get(spec.id) ?? 0) + spec.chunks;
    written.set(spec.id, now);
    return now;
  };
  const finish = (spec: JobSpec, status: "done" | "dead", attempts: number, endedAt: number) => {
    const chunks = written.get(spec.id) ?? 0;
    results.set(spec.id, { id: spec.id, status, attempts, endedAt, chunks, duplicates: Math.max(0, chunks - spec.chunks) });
  };
  /** After a failure or a crash: back on the queue, or in the dead-letter queue. */
  const requeue = (entry: (typeof waiting)[number], at: number, kind: "failed" | "crashed", sooner: number) => {
    if (entry.receives >= settings.maxAttempts) {
      log(at, entry.job.id, "dead-letter", entry.receives);
      finish(entry.job, "dead", entry.receives, at);
      return;
    }
    // A crash waits for the visibility timeout (`sooner` is when it ends); a failure backs off.
    entry.availableAt = kind === "crashed" ? sooner : at + backoff(entry.receives - 1, policy(), NO_JITTER);
    log(at, entry.job.id, kind === "crashed" ? "back-on-queue" : "retry-queued", entry.receives);
    waiting.push(entry);
  };

  while (waiting.length > 0) {
    // The worker that is free first takes the job that is ready first.
    let w = 0;
    workers.forEach((free, i) => {
      if (free < workers[w]) w = i;
    });
    waiting.sort((a, b) => a.availableAt - b.availableAt || a.order - b.order);
    const entry = waiting.shift()!;
    const { job } = entry;
    const start = Math.max(workers[w], entry.availableAt);
    entry.receives++;
    const attempt = entry.receives;
    log(start, job.id, "start", attempt, { worker: w });

    if (scenario.crash && scenario.crash.jobId === job.id && scenario.crash.receive === attempt) {
      const chunks = write(job);
      const ends = start + job.seconds;
      log(ends, job.id, "crashed", attempt, { worker: w, chunks });
      workers[w] = ends + scenario.restartSeconds;
      requeue(entry, start + scenario.visibilitySeconds, "crashed", start + scenario.visibilitySeconds);
      continue;
    }
    if (job.corrupt || (job.flaky && attempt === 1)) {
      // Fails part-way, before anything is written.
      const ends = start + job.seconds * (job.corrupt ? 0.3 : 0.4);
      log(ends, job.id, "failed", attempt, { worker: w });
      workers[w] = ends;
      requeue(entry, ends, "failed", ends);
      continue;
    }
    const ends = start + job.seconds;
    const chunks = write(job);
    log(ends, job.id, "done", attempt, { worker: w, chunks });
    workers[w] = ends;
    finish(job, "done", attempt, ends);
  }

  const all = scenario.jobs.map((j) => results.get(j.id)!);
  const duplicates = all.reduce((sum, r) => sum + r.duplicates, 0);
  const good = all.filter((_, i) => !scenario.jobs[i].corrupt);
  const finishedAt = good.every((r) => r.status === "done") ? Math.max(0, ...good.map((r) => r.endedAt)) : null;
  const corrupt = all.filter((_, i) => scenario.jobs[i].corrupt);
  return {
    results: all,
    events: events.sort((a, b) => a.at - b.at),
    duplicates,
    finishedAt,
    deadLetter: all.filter((r) => r.status === "dead"),
    met: {
      deadline: finishedAt !== null && finishedAt <= scenario.deadlineSeconds,
      noDuplicates: duplicates === 0,
      corruptParked: corrupt.every((r) => r.status === "dead" && r.attempts <= scenario.corruptMaxAttempts),
    },
  };
}

export const targetsMet = ({ met }: JobRun) => Number(met.deadline) + Number(met.noDuplicates) + Number(met.corruptParked);

/** The status a client polling `GET /v1/jobs/{id}` sees at a moment in time. */
export function statusAt(run: JobRun, jobId: string, at: number): { status: "queued" | "running" | "done" | "failed"; attempt: number } {
  const mine = run.events.filter((e) => e.jobId === jobId && e.at <= at);
  const last = mine[mine.length - 1];
  if (!last) return { status: "queued", attempt: 0 };
  switch (last.kind) {
    case "start":
      return { status: "running", attempt: last.attempt };
    case "done":
      return { status: "done", attempt: last.attempt };
    case "dead-letter":
      return { status: "failed", attempt: last.attempt };
    default:
      // Failed or crashed, and waiting to come back.
      return { status: "queued", attempt: last.attempt };
  }
}
