/** Spend Watch: why five windows cost more, then alert rules replayed over two weeks of spend. */
import { COST_INCIDENTS, runSpendAlerts, SPEND_DEADLINE_MS, SPEND_FALSE_LIMIT, SPEND_KINDS, SPEND_OPTIONS, SPIKES, spikeRows, type SpendKind } from "@/data/topics/ai-observability/incidents";
import { DAY_MS, diagnoseSpike, HOUR, SPIKE_LABEL, totals, type SpikeCause, type Totals } from "@/lib/obs/spend";
import type { RuleChoice, RuleSettings, TunerOutcome } from "../kit/AlarmTuner";

export const CAUSES = Object.keys(SPIKE_LABEL) as SpikeCause[];

export const usd = (n: number) => `$${n < 0.1 ? n.toFixed(4) : n.toFixed(2)}`;
const percent = (share: number) => `${Math.round(share * 100)}%`;

export interface SpikeView {
  id: string;
  title: string;
  /** Label, baseline, spike. */
  rows: [string, string, string][];
  cause: SpikeCause;
  why: string;
}

const breakdown = (t: Totals) => [
  usd(t.usd),
  String(t.requests),
  usd(t.perRequest),
  t.callsPerRequest.toFixed(1),
  Math.round(t.freshPerCall).toLocaleString("en-US"),
  percent(t.cachedShare),
  Math.round(t.outputPerCall).toLocaleString("en-US"),
  t.priceLevel < 2 ? "small model" : t.priceLevel > 9 ? "large model" : "a mix",
];

const LABELS = ["Total", "Requests", "Cost per request", "Model calls per request", "Uncached input tokens per call", "Input read from cache", "Output tokens per call", "Model"];

const WHY: Record<SpikeCause, string> = {
  "longer-replies": "Output tokens per call more than doubled and nothing else moved: a prompt change made replies longer.",
  "more-calls": "Each request now makes several times as many model calls: an agent looping or retrying.",
  "pricier-model": "Same tokens, same calls, at ten times the price: the model behind an alias changed.",
  "more-traffic": "Each request costs what it did; there are simply more of them. Not a problem by itself.",
  "cache-broke": "Input read from the cache fell to nothing, so the same prompt is billed at full price.",
};

export function spikeViews(): SpikeView[] {
  return SPIKES.map((spike) => {
    const before = totals(spikeRows(spike, "before"));
    const after = totals(spikeRows(spike, "after"));
    const cause = diagnoseSpike(before, after)!;
    const [a, b] = [breakdown(before), breakdown(after)];
    return { id: spike.id, title: spike.title, rows: LABELS.map((label, i) => [label, a[i], b[i]] as [string, string, string]), cause, why: WHY[cause] };
  });
}

export const RULES: RuleChoice<SpendKind>[] = SPEND_KINDS.map((kind) => ({ kind, label: SPEND_OPTIONS[kind].label, levels: SPEND_OPTIONS[kind].values.map(SPEND_OPTIONS[kind].show) }));

export const when = (ms: number) => `day ${Math.floor(ms / DAY_MS) + 1}, ${String(Math.floor((ms % DAY_MS) / HOUR)).padStart(2, "0")}:00`;

export function runTuner(settings: RuleSettings<SpendKind>): TunerOutcome {
  const report = runSpendAlerts(settings);
  const inTime = report.incidents.filter((i) => i.delayMs !== null && i.delayMs <= SPEND_DEADLINE_MS).length;
  const all = COST_INCIDENTS.length;
  return {
    targets: [
      { met: report.caught === all, text: `${report.caught} of ${all} cost incidents caught`, target: "all of them" },
      { met: inTime === all, text: `${inTime} of ${all} caught within 2 hours`, target: "each within 2 hours" },
      { met: report.falsePages.length <= SPEND_FALSE_LIMIT, text: `${report.falsePages.length} false alarm${report.falsePages.length === 1 ? "" : "s"}`, target: `at most ${SPEND_FALSE_LIMIT}` },
    ],
    incidents: report.incidents.map((i) => ({
      title: i.incident.title,
      caught: i.alarm !== null,
      result: i.alarm ? `caught after ${i.delayMs! / HOUR} h (${when(i.alarm.at)})` : `missed (it started ${when(i.incident.from)})`,
    })),
    falsePages: report.falsePages.map((a) => `${when(a.at)}${Object.values(a.slice).length ? ` (${Object.values(a.slice).join(", ")})` : ""}`),
  };
}
