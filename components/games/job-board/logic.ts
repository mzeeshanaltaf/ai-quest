/** Job Board: which work belongs in the request, then a queue that `lib/appeng/jobs.ts` runs. */
import { FACTS } from "@/data/facts";
import { INGEST } from "@/data/topics/ai-app-engineering/traffic";
import { runJobs, targetsMet as met, type JobRun, type JobSettings } from "@/lib/appeng/jobs";

export { MAX_SCORE } from "./max";

export type Place = "request" | "job" | "scheduled" | "batch";

export const PLACE_LABELS: Record<Place, string> = {
  request: "In the request, streamed or fast",
  job: "A background job, started when something happens",
  scheduled: "A scheduled job, on a timer",
  batch: "A batch API job, at a lower price",
};

export const PLACES = Object.keys(PLACE_LABELS) as Place[];

export interface Feature {
  id: string;
  text: string;
  place: Place;
  why: string;
}

const { batchApis } = FACTS;
const discount = batchApis.providers.map((p) => `${p.label}: ${p.discount.toLowerCase()}`).join("; ");

export const FEATURES: readonly Feature[] = [
  {
    id: "chat",
    text: "A chat reply that a customer is waiting to read.",
    place: "request",
    why: "The person is watching the screen, so answer in the request and stream it. A job would add a wait and a second trip.",
  },
  {
    id: "manual",
    text: "Ingesting a 200-page manual a customer just uploaded: parse, chunk, embed.",
    place: "job",
    why: "It takes minutes, and a request would time out. Answer 202 with a job ID, and let a worker do it.",
  },
  {
    id: "query",
    text: "Embedding one search query, so a search can start.",
    place: "request",
    why: "It is one small, fast call that the next step needs right now. Do it in the request.",
  },
  {
    id: "nightly",
    text: "A summary of every support ticket, written each night.",
    place: "scheduled",
    why: "Nobody asks for it: it runs on a timer, outside any request.",
  },
  {
    id: "rewrite",
    text: "Rewriting 5,000 product descriptions, wanted by tomorrow.",
    place: "batch",
    why: `It isn't needed this minute, so a batch API fits, and it costs less (${discount}).`,
  },
  {
    id: "welcome",
    text: "A welcome email after someone signs up.",
    place: "job",
    why: "The sign-up shouldn't wait for an email server. Queue the send, and retry it if it fails.",
  },
];

const WRONG: Record<Place, string> = {
  request: "A person would be left waiting on an open request for this.",
  job: "It either needs an answer right now, or it runs on a clock, not on an event.",
  scheduled: "Nothing here is on a timer: something happens first.",
  batch: "A batch API returns within hours, which is too slow or too small for this.",
};

export const featureRounds = FEATURES.map((feature) => ({
  feature,
  answer: PLACES.indexOf(feature.place),
  options: PLACES.map((p) => ({ text: PLACE_LABELS[p], why: p === feature.place ? feature.why : WRONG[p] })),
}));

export const TEST_RUNS = 3;

export const runQueue = (settings: JobSettings) => runJobs(INGEST, settings);
export const targetsMet = (run: JobRun) => met(run);

/** The jobs worth a line in the log: the one that crashed, a flaky one and the corrupt file. */
export const STORY_JOBS = [INGEST.crash!.jobId, "d-05", "d-14"] as const;
