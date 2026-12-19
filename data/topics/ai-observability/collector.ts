/**
 * The sampling budget of lesson I8 and Collector Config: the traffic day's traces, the settings a
 * learner can choose, and the three targets. The traces are built and sampled by `lib/obs/`; the cost
 * per stored span and the budget are Illustrative. Import it only from lazily loaded code.
 */
import { shouldSample, storedUsd, tailKeeps, traceFacts, type TailPolicy, type TraceFacts } from "@/lib/obs/otel";
import { traceOf, type DayRequest } from "@/lib/obs/traffic";
import { trafficDay } from "./traffic";

export interface DayTrace {
  request: DayRequest;
  facts: TraceFacts;
}

let traces: DayTrace[] | null = null;
/** Every trace of the day, summarised once. */
export const dayTraces = () => (traces ??= trafficDay().requests.map((request) => ({ request, facts: traceFacts(traceOf(trafficDay(), request)) })));

/** A first token later than this is slow enough to keep. */
export const SLOW_TTFT_MS = 1500;
export const BUDGET_USD = 0.055;
/** The hours in which every route should keep a normal trace to compare with. At night some routes barely run. */
export const BUSY = { from: 8, to: 20 };

export interface SamplingSettings {
  /** Head sampling: the share of traces the SDK records at all. */
  head: number;
  keepErrors: boolean;
  /** Keep traces whose first token took at least this long; `null` is off. */
  slowMs: number | null;
  /** Percent of everything else. */
  percent: number;
  /** Keep everything from one tenant under investigation. */
  tenant: string | null;
}

export const HEAD_RATIOS = [1, 0.5, 0.1] as const;
export const SLOW_THRESHOLDS = [null, 1500, 2500, 4000] as const;
export const PERCENTS = [0, 5, 10, 25, 100] as const;
export const INVESTIGATED = [null, "t-books", "t-bikes"] as const;

export function policies(s: SamplingSettings): TailPolicy[] {
  return [
    ...(s.keepErrors ? [{ type: "status-error" } as const] : []),
    ...(s.slowMs === null ? [] : [{ type: "numeric-attribute", key: "acme.ttft_ms", min: s.slowMs } as const]),
    ...(s.percent > 0 ? [{ type: "probabilistic", percent: s.percent } as const] : []),
    ...(s.tenant === null ? [] : [{ type: "attribute", key: "acme.tenant", values: [s.tenant] } as const]),
  ];
}

/** An error or a slow trace that one of the day's incidents caused. */
export function mustKeep({ request, facts }: DayTrace): boolean {
  if (!request.incidents.some((i) => ["slowdown", "rerank-timeout", "long-documents", "cache-break"].includes(i))) return false;
  return facts.hasError || (request.ttftMs ?? 0) > SLOW_TTFT_MS;
}

const normal = ({ request, facts }: DayTrace) => !facts.hasError && request.status === 200 && (request.ttftMs ?? 0) <= SLOW_TTFT_MS && !request.fellBack;

export interface SamplingResult {
  totalTraces: number;
  storedTraces: number;
  storedSpans: number;
  totalSpans: number;
  usd: number;
  wanted: number;
  keptWanted: number;
  /** Route and hour pairs with normal traffic, and how many of them kept a normal trace. */
  cells: number;
  coveredCells: number;
  met: { incidents: boolean; budget: boolean; baseline: boolean };
}

export function sample(s: SamplingSettings): SamplingResult {
  const keep = policies(s);
  const cells = new Set<string>();
  const covered = new Set<string>();
  const out = { storedTraces: 0, storedSpans: 0, totalSpans: 0, wanted: 0, keptWanted: 0 };
  for (const trace of dayTraces()) {
    const recorded = shouldSample({ type: "trace-id-ratio", ratio: s.head }, trace.facts.traceId);
    const kept = recorded && tailKeeps(keep, trace.facts);
    out.totalSpans += trace.facts.spans;
    if (kept) {
      out.storedTraces += 1;
      out.storedSpans += trace.facts.spans;
    }
    if (mustKeep(trace)) {
      out.wanted += 1;
      if (kept) out.keptWanted += 1;
    }
    const hour = Math.floor(trace.request.at / 3_600_000);
    if (normal(trace) && hour >= BUSY.from && hour < BUSY.to) {
      const cell = `${trace.request.route} ${hour}`;
      cells.add(cell);
      if (kept) covered.add(cell);
    }
  }
  const usd = storedUsd(out.storedSpans);
  return {
    ...out,
    totalTraces: dayTraces().length,
    usd,
    cells: cells.size,
    coveredCells: covered.size,
    met: { incidents: out.keptWanted === out.wanted, budget: usd <= BUDGET_USD, baseline: covered.size === cells.size },
  };
}
