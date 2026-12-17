/**
 * A discrete-event simulator on a simulated clock (lesson I6): requests arrive, a server holds each
 * one while the provider writes its reply, and the provider has a limit of its own. Sync workers
 * hold one request each; an async server holds up to a cap of them at once. Time is simulated and
 * starts at zero; nothing reads the real clock.
 */
import { timing, type Workload } from "../latency";

export interface SimRequest extends Workload {
  id: number;
  /** Seconds after the start. */
  arrival: number;
}

export type ServerSetting = { kind: "sync"; workers: number } | { kind: "async"; cap: number };

export interface Provider {
  /** Calls it takes at once. The next one is refused with a 429. */
  concurrency: number;
  /** Seconds a refusal takes. */
  refusalSeconds: number;
}

export interface SimOptions {
  provider: Provider;
  /** A client that has no answer after this long has given up. */
  clientTimeoutSeconds: number;
  /** The p95 latency to stay under. */
  latencyTarget: number;
}

export interface Outcome {
  id: number;
  arrival: number;
  /** When a worker or the event loop picked it up. */
  start: number;
  end: number;
  /** Seconds spent waiting for a free worker or a free slot. */
  wait: number;
  /** What the provider said: its answer, or a refusal. */
  status: 200 | 429;
  /** Seconds from arrival to the end. */
  latency: number;
  /** Answered, and in time. */
  answered: boolean;
}

export interface SimResult {
  outcomes: Outcome[];
  p50: number;
  p95: number;
  /** Requests answered per second, over the whole run. */
  throughput: number;
  /** The longest anyone waited for a free worker or slot. */
  maxWait: number;
  /** Calls the provider refused. */
  refused: number;
  answered: number;
  /** Most calls in flight at the provider at once. */
  peakInFlight: number;
  met: { latency: boolean; noRefusals: boolean; allAnswered: boolean };
}

/** The value below which `share` of the numbers fall (nearest rank). */
export function percentile(values: readonly number[], share: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(share * sorted.length) - 1))];
}

/** How many a setting holds at once. */
export const slotsOf = (setting: ServerSetting) => (setting.kind === "sync" ? setting.workers : setting.cap);

export function simulate(requests: readonly SimRequest[], setting: ServerSetting, options: SimOptions): SimResult {
  const slots = Math.max(1, slotsOf(setting));
  const ordered = [...requests].sort((a, b) => a.arrival - b.arrival || a.id - b.id);
  /** When each held request lets go of its slot, for the ones still held. */
  const held: number[] = [];
  /** When each call at the provider ends, for the calls the provider accepted. */
  const calls: number[] = [];
  let peakInFlight = 0;
  let lastStart = 0;
  const outcomes: Outcome[] = [];

  for (const request of ordered) {
    // First come, first served: nobody starts before the request ahead of them did. Then a request
    // waits until fewer than `slots` are held.
    let start = Math.max(request.arrival, lastStart);
    const live = () => held.filter((end) => end > start);
    while (live().length >= slots) start = Math.min(...live());
    held.splice(0, held.length, ...live());
    lastStart = start;

    const inFlight = calls.filter((end) => end > start).length;
    const refused = inFlight >= options.provider.concurrency;
    const end = start + (refused ? options.provider.refusalSeconds : timing(request).total);
    held.push(end);
    if (!refused) {
      calls.push(end);
      peakInFlight = Math.max(peakInFlight, inFlight + 1);
    }
    const latency = end - request.arrival;
    outcomes.push({
      id: request.id,
      arrival: request.arrival,
      start,
      end,
      wait: start - request.arrival,
      status: refused ? 429 : 200,
      latency,
      answered: !refused && latency <= options.clientTimeoutSeconds,
    });
  }

  const latencies = outcomes.map((o) => o.latency);
  const answered = outcomes.filter((o) => o.answered).length;
  const refused = outcomes.filter((o) => o.status === 429).length;
  const last = Math.max(0, ...outcomes.map((o) => o.end));
  const p95 = percentile(latencies, 0.95);
  return {
    outcomes,
    p50: percentile(latencies, 0.5),
    p95,
    throughput: last === 0 ? 0 : answered / last,
    maxWait: Math.max(0, ...outcomes.map((o) => o.wait)),
    refused,
    answered,
    peakInFlight,
    met: { latency: p95 <= options.latencyTarget, noRefusals: refused === 0, allAnswered: answered === outcomes.length },
  };
}

export const targetsMet = ({ met }: SimResult) => Number(met.latency) + Number(met.noRefusals) + Number(met.allAnswered);

/** Independent calls run together take as long as the slowest; one after another they add up. */
export const togetherSeconds = (durations: readonly number[]) => Math.max(0, ...durations);
export const oneByOneSeconds = (durations: readonly number[]) => durations.reduce((sum, d) => sum + d, 0);

export interface LaneCall {
  id: string;
  /** When the call is made. */
  start: number;
  seconds: number;
}

export interface LaneResult {
  id: string;
  start: number;
  /** When the provider has answered. */
  ready: number;
  /** When the server gets to use the answer: later if the loop was blocked. */
  handled: number;
}

/**
 * One event loop, with every call started at once and a blocking call (`time.sleep`, a sync client)
 * that holds the loop from `at` for `seconds`. The provider keeps working through the block, but
 * nothing on the loop runs until it ends: an answer that lands inside it waits, and so does a call
 * that should have started inside it.
 */
export function runLane(calls: readonly LaneCall[], block?: { at: number; seconds: number }): LaneResult[] {
  return calls.map(({ id, start, seconds }) => {
    const begins = block && start >= block.at && start < block.at + block.seconds ? block.at + block.seconds : start;
    const ready = begins + seconds;
    const inside = block && ready >= block.at && ready < block.at + block.seconds;
    return { id, start: begins, ready, handled: inside ? block!.at + block!.seconds : ready };
  });
}
