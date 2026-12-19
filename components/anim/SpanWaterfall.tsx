"use client";

import { ArrowRight } from "lucide-react";
import { spansOf, WATERFALL_DEMO } from "@/data/topics/ai-observability/traces";
import { encodeTraceparent, waterfall } from "@/lib/obs/trace";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import AnimFrame from "./AnimFrame";
import { AttributeList, formatMs, SpanBar } from "./Waterfall";

const SPANS = spansOf("span-waterfall", WATERFALL_DEMO);
const { rows: ROWS, total: TOTAL } = waterfall(SPANS);
const ROOT = ROWS[0].span;
const REMOTE = ROWS.find((r) => r.span.resource.service === "ops-agent")!.span;
const FAILED = ROWS.find((r) => r.span.status === "error")!;
const HEADER = encodeTraceparent({
  traceId: ROOT.traceId,
  spanId: REMOTE.parentSpanId!,
  sampled: true,
});

/** One frame per span start, then the header, the critical path and one span opened up. */
const STEPS = [...new Set(ROWS.map((r) => r.span.start))].sort((a, b) => a - b);
const HEADER_FRAME = STEPS.indexOf(REMOTE.start);
const CRITICAL_FRAME = STEPS.length;
const OFF_PATH = ROWS.filter((r) => !r.critical);
const OPEN_FRAME = STEPS.length + 1;

function caption(frame: number) {
  if (frame === 0)
    return "A request arrives. Its server span is the root of the trace.";
  if (frame === HEADER_FRAME)
    return "The API calls the agent service. The trace ID travels in the traceparent header, so the agent's spans join the same tree.";
  if (frame < CRITICAL_FRAME) {
    const starting = ROWS.filter((r) => r.span.start === STEPS[frame] && !ROWS.some((c) => c.span.parentSpanId === r.span.spanId));
    if (starting.length > 1) return `${starting.map((r) => r.span.name).join(" and ")} start at the same time: they run side by side.`;
    const row = starting[0] ?? ROWS.find((r) => r.span.start === STEPS[frame])!;
    if (row.span.status === "error")
      return `${row.span.name} times out: an error. The agent retries it.`;
    return `${row.span.name} starts, nested under the span that started it.`;
  }
  if (frame === CRITICAL_FRAME)
    return `The critical path: the chain of spans that decided the ${formatMs(TOTAL)} total. The timeout is on it; ${OFF_PATH.map((r) => r.span.name).join(" and ")}, beside the retrieval, is not.`;
  return "Open a span to read its attributes: what it did, and why it failed.";
}

export default function SpanWaterfall() {
  return (
    <AnimFrame
      label={`A trace waterfall for one request taking ${formatMs(TOTAL)}. The root span POST /v1/chat holds a retrieval, then a call to the agent service, whose spans join the same trace through the traceparent header. Inside it a model call, a get_order tool call that times out with an error, a retry that succeeds and a final model call. The critical path runs through the agent call, the timeout and the final model call. The failed span's attributes are shown.`}
      caption={SIMULATED_TRAFFIC_LABEL}
      illustrative
      frames={OPEN_FRAME + 1}
      frameMs={(f) => (f >= CRITICAL_FRAME || f === HEADER_FRAME ? 4200 : 1500)}
    >
      {(frame) => {
        const cursor = frame < CRITICAL_FRAME ? STEPS[frame] : Infinity;
        const critical = frame >= CRITICAL_FRAME;
        return (
          <div className="flex flex-col gap-3 text-sm">
            <p className="min-h-12 font-semibold">{caption(frame)}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-soft">
              <span className="font-mono wrap-anywhere">
                trace {ROOT.traceId}
              </span>
              <span>total {formatMs(TOTAL)}</span>
            </div>
            <ol className="flex flex-col gap-2" aria-label="Spans">
              {ROWS.map((row) => {
                const shown = row.span.start <= cursor;
                return (
                  <li
                    key={row.span.spanId}
                    className={shown ? "" : "invisible"}
                  >
                    <SpanBar row={row} showCritical={critical} reserveCritical />
                  </li>
                );
              })}
            </ol>
            <div className="min-h-36">
              {frame >= HEADER_FRAME && frame < CRITICAL_FRAME && (
                <p className="flex flex-wrap items-center gap-1.5 rounded-control border border-line bg-mist px-3 py-2 text-xs">
                  <span className="font-semibold">acme-assist-api</span>
                  <ArrowRight aria-hidden className="size-3.5" />
                  <span className="font-mono wrap-anywhere">
                    traceparent: {HEADER}
                  </span>
                  <ArrowRight aria-hidden className="size-3.5" />
                  <span className="font-semibold">ops-agent</span>
                </p>
              )}
              {frame === OPEN_FRAME && (
                <div className="rounded-control border-2 border-ink px-3 py-2">
                  <p className="mb-1 font-semibold">
                    {FAILED.span.name} · status error:{" "}
                    {FAILED.span.statusMessage}
                  </p>
                  <AttributeList attributes={FAILED.span.attributes} />
                </div>
              )}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
