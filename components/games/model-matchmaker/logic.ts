/** How well a pick (a model, with or without routing) meets a job's requirements. */
import { ARCHETYPES, JOBS, type Archetype, type ArchetypeId, type Job } from "./config";

export interface Pick {
  model: ArchetypeId;
  /** Easy requests go to the fast small hosted model first, escalating to `model` when unsure. */
  routing: boolean;
}

export interface Mismatch {
  /** A hard mismatch means the pick can't do the job at all. */
  hard: boolean;
  reason: string;
}

export const POINTS_PER_JOB = 2;
export const MAX_SCORE = JOBS.length * POINTS_PER_JOB;

export const archetype = (id: ArchetypeId): Archetype => ARCHETYPES.find((a) => a.id === id)!;

export function mismatches(job: Job, pick: Pick): Mismatch[] {
  const model = archetype(pick.model);
  const out: Mismatch[] = [];
  const hard = (reason: string) => out.push({ hard: true, reason });
  const soft = (reason: string) => out.push({ hard: false, reason });

  // Routing only helps the typical request when there are easy ones to send elsewhere.
  const routed = pick.routing && !!job.mixed && model.id !== "small";
  const fast = routed || model.fast;
  const cost = routed ? Math.max(1, model.cost - 1) : model.cost;
  // The router's small model is hosted, so routed data can leave the building.
  const dataStays = model.dataStays && !pick.routing;

  if (job.dataStays && !dataStays) hard("Privacy: the data would be sent to a provider.");
  if (job.modality && !model.modalities.includes(job.modality)) hard(`Modality: this model can't take ${job.modality}.`);
  if (job.quality - model.quality >= 2) hard("Quality: far below what this job needs.");
  else if (model.quality < job.quality) soft("Quality: it is likely to get too many of these wrong.");
  if (job.fast && !fast) soft("Speed: replies would be too slow.");
  if (cost > job.maxCost) soft("Cost: more than the budget allows for this volume.");
  if (job.longContext && !model.longContext) soft("Context: the input won't fit.");

  if (pick.routing && model.id === "small") soft("Routing: it would escalate to itself. Pick a stronger model to escalate to.");
  else if (pick.routing && !job.mixed) soft("Routing: these requests are all alike, so a router only adds moving parts.");

  return out;
}

/** 2 for a full fit, one off per soft mismatch, nothing when the pick can't do the job. */
export function jobScore(job: Job, pick: Pick): number {
  const found = mismatches(job, pick);
  if (found.some((m) => m.hard)) return 0;
  return Math.max(0, POINTS_PER_JOB - found.length);
}

/** Every pick that scores full marks. */
export const bestPicks = (job: Job): Pick[] =>
  ARCHETYPES.flatMap((a) => [false, true].map((routing) => ({ model: a.id, routing }))).filter(
    (pick) => jobScore(job, pick) === POINTS_PER_JOB,
  );

export const pickLabel = (pick: Pick) => `${archetype(pick.model).label}${pick.routing ? " with routing" : ""}`;
