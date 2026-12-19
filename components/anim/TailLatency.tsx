"use client";

import { Siren } from "lucide-react";
import { TTFT_TARGET_MS, streamed } from "@/data/topics/ai-observability/incidents";
import { at, trafficDay } from "@/data/topics/ai-observability/traffic";
import { bucketOf, exemplars, histogram, summarise } from "@/lib/obs/metrics";
import { traceOf } from "@/lib/obs/traffic";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";
import { formatMs } from "./Waterfall";

const BOUNDS = [500, 750, 1000, 1500, 2000, 2500, 3000];
const LABELS = [...BOUNDS.map((b) => `≤ ${formatMs(b)}`), `over ${formatMs(BOUNDS.at(-1)!)}`];

/** 200 replies, spread evenly over a stretch of the day. */
function take(from: number, to: number) {
  const all = streamed(from, to);
  const step = Math.max(1, all.length / 200);
  return Array.from({ length: Math.min(200, all.length) }, (_, i) => all[Math.floor(i * step)]);
}

function view(from: number, to: number) {
  const requests = take(from, to);
  const values = requests.map((r) => r.ttftMs!);
  return { requests, values, counts: histogram("ttft", values, BOUNDS).counts, stats: summarise(values) };
}

const CALM = view(at(11), at(13));
const SLOW = view(at(10), at(10, 40));
const LONG = trafficDay()
  .requests.filter((r) => r.feature === "reply" && r.promptVersion === "reply-v8" && r.status === 200 && (r.ttftMs ?? 9999) < 700)
  .reduce((a, b) => (b.durationMs > a.durationMs ? b : a));
const PICK = exemplars(
  SLOW.requests.map((r) => ({ value: r.ttftMs!, traceId: r.traceId })),
  BOUNDS,
).at(-1)!;
const SPANS = traceOf(trafficDay(), SLOW.requests.find((r) => r.traceId === PICK.traceId)!);

const CAPTIONS = [
  `Time to first token of ${CALM.values.length} replies on a normal late morning. The average, the middle (p50) and the tail (p95, p99) are different numbers.`,
  `10:00: Provider A slows down. p95 goes from ${formatMs(CALM.stats.p95)} to ${formatMs(SLOW.stats.p95)}, over the ${formatMs(TTFT_TARGET_MS)} target.`,
  "First token and total time are different. A long reply can start quickly and still take a long while to finish.",
  "An exemplar: the point in the slowest bucket carries a trace ID, so a tall bar opens the trace behind it.",
];

function Chart({ data, alarm }: { data: typeof CALM; alarm: boolean }) {
  const max = Math.max(...data.counts);
  const marks: [string, number][] = [
    ["mean", data.stats.mean],
    ["p50", data.stats.p50],
    ["p95", data.stats.p95],
    ["p99", data.stats.p99],
  ];
  return (
    <div className="flex flex-col gap-1">
      {data.counts.map((count, i) => (
        <div key={LABELS[i]} className="flex items-center gap-2 text-xs">
          <span className="w-20 shrink-0 text-right font-mono whitespace-nowrap">{LABELS[i]}</span>
          <span className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className={`h-4 rounded-sm ${i >= bucketOf(TTFT_TARGET_MS + 1, BOUNDS) ? "bg-intermediate" : "bg-brand"}`} style={{ width: `${(count / max) * 70}%` }} />
            <span className="font-mono">{count}</span>
          </span>
        </div>
      ))}
      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-xs">
        {marks.map(([label, value]) => (
          <span key={label}>
            <span className="font-semibold">{label}</span> {formatMs(value)}
          </span>
        ))}
      </p>
      <p className="flex min-h-6 items-center gap-1.5 text-sm font-semibold">
        {alarm ? (
          <>
            <Siren aria-hidden className="size-4" /> p95 over the {formatMs(TTFT_TARGET_MS)} target
          </>
        ) : (
          <span className="font-normal text-soft">Target: p95 under {formatMs(TTFT_TARGET_MS)}</span>
        )}
      </p>
    </div>
  );
}

function Bar({ label, ms, of }: { label: string; ms: number; of: number }) {
  return (
    <div className="text-xs">
      <p className="flex justify-between gap-2">
        <span className="font-semibold">{label}</span>
        <span className="font-mono">{formatMs(ms)}</span>
      </p>
      <span className="mt-0.5 block h-4 rounded-sm bg-brand" style={{ width: `${Math.max(2, (ms / of) * 100)}%` }} />
    </div>
  );
}

export default function TailLatency() {
  return (
    <AnimFrame
      label={`A histogram of time to first token. On a normal late morning p95 is ${formatMs(CALM.stats.p95)}; when Provider A slows down it rises to ${formatMs(SLOW.stats.p95)}, over the ${formatMs(TTFT_TARGET_MS)} target. A long reply starts quickly but takes ${formatMs(LONG.durationMs)} in total, and a slow bucket opens the trace of one of its requests.`}
      caption={SIMULATED_TRAFFIC_LABEL}
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={1}
    >
      {(frame) => (
        <div className="flex flex-col gap-2.5">
          <Stacked frame={frame}>
            {CAPTIONS.map((c) => (
              <p key={c} className="text-sm font-semibold">
                {c}
              </p>
            ))}
          </Stacked>
          <Stacked frame={frame}>
            {[
              <Chart key="calm" data={CALM} alarm={CALM.stats.p95 > TTFT_TARGET_MS} />,
              <Chart key="slow" data={SLOW} alarm={SLOW.stats.p95 > TTFT_TARGET_MS} />,
              <div key="long" className="flex flex-col gap-2">
                <p className="font-mono text-xs">
                  one reply · {LONG.promptVersion} · {LONG.outputTokens} output tokens
                </p>
                <Bar label="First token" ms={LONG.ttftMs!} of={LONG.durationMs} />
                <Bar label="Total" ms={LONG.durationMs} of={LONG.durationMs} />
              </div>,
              <div key="exemplar" className="flex flex-col gap-1.5">
                <p className="text-xs">
                  <span className="font-semibold">Exemplar</span> in “{LABELS[PICK.bucket]}”: first token {formatMs(PICK.value)} · trace <span className="font-mono">{PICK.traceId.slice(0, 12)}…</span>
                </p>
                <ul className="flex flex-col gap-0.5 rounded-control border-2 border-ink px-3 py-2 font-mono text-xs">
                  {SPANS.map((s) => (
                    <li key={s.spanId} className="flex justify-between gap-2">
                      <span className="min-w-0 wrap-anywhere">
                        {s.parentSpanId ? "↳ " : ""}
                        {s.name}
                        {s.status === "error" ? " · error" : ""}
                      </span>
                      <span className="shrink-0">{formatMs((s.end ?? s.start) - s.start)}</span>
                    </li>
                  ))}
                </ul>
              </div>,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
