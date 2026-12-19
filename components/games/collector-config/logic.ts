/** Collector Config: what belongs in the app or the Collector, then a sampling budget over the day. */
import { BUDGET_USD, BUSY, HEAD_RATIOS, INVESTIGATED, PERCENTS, sample, SLOW_THRESHOLDS, SLOW_TTFT_MS, type SamplingSettings } from "@/data/topics/ai-observability/collector";
import type { TargetRow } from "../kit/TargetList";
import type { SortBin, SortCard } from "../kit/sorting";

export type Place = "app" | "collector";

export const BINS: SortBin<Place>[] = [
  { id: "app", label: "In the app", hint: "Only the code knows it" },
  { id: "collector", label: "In the Collector", hint: "One place for every service" },
];

export const CARDS: SortCard<Place>[] = [
  { id: "tool-span", text: "A span around a tool call", bin: "app", why: "Only the code knows when a tool starts and ends." },
  { id: "service-name", text: "Setting service.name", bin: "app", why: "A resource attribute: each service says who it is." },
  { id: "traceparent", text: "Passing traceparent to the worker", bin: "app", why: "The calling code has to send the context with its request or job." },
  { id: "prompt-version", text: "A gen_ai.prompt.version attribute", bin: "app", why: "Only the app knows which prompt it used." },
  { id: "redact", text: "Redacting emails from every service's telemetry", bin: "collector", why: "One rule covers every service, including one that forgot." },
  { id: "tail", text: "Tail sampling that keeps every error", bin: "collector", why: "Only after the trace is complete can anything know it failed." },
  { id: "two-backends", text: "Sending to two backends", bin: "collector", why: "An exporter in configuration, with no code change." },
  { id: "health", text: "Dropping health-check spans", bin: "collector", why: "A filter in one place, changed without redeploying anything." },
];

export const headOptions = HEAD_RATIOS.map((r) => ({ value: r, label: `${r * 100}%` }));
export const slowOptions = SLOW_THRESHOLDS.map((ms) => ({ value: ms ?? 0, label: ms === null ? "Off" : `over ${ms / 1000} s` }));
export const percentOptions = PERCENTS.map((p) => ({ value: p, label: `${p}%` }));
export const tenantOptions = INVESTIGATED.map((t) => ({ value: t ?? "", label: t ?? "None" }));

export const START: SamplingSettings = { head: 1, keepErrors: false, slowMs: null, percent: 100, tenant: null };

export function runSampling(settings: SamplingSettings): { targets: TargetRow[]; met: number; stored: string } {
  const r = sample(settings);
  const targets: TargetRow[] = [
    { met: r.met.incidents, text: `${r.keptWanted} of ${r.wanted} error and slow traces from the incidents kept`, target: "all of them" },
    { met: r.met.budget, text: `${r.storedSpans.toLocaleString("en-US")} spans stored, $${r.usd.toFixed(3)}`, target: `within $${BUDGET_USD.toFixed(3)}` },
    { met: r.met.baseline, text: `${r.coveredCells} of ${r.cells} route-hours kept a normal trace`, target: `every route in every hour, ${String(BUSY.from).padStart(2, "0")}:00 to ${BUSY.to}:00` },
  ];
  return { targets, met: targets.filter((t) => t.met).length, stored: `${r.storedTraces.toLocaleString("en-US")} traces of the day's ${r.totalTraces.toLocaleString("en-US")} kept.` };
}


export const SLOW_NOTE = `“Slow” means a first token later than ${SLOW_TTFT_MS / 1000} s.`;
