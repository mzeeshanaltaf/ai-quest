"use client";

import { ArrowDown, Check, X } from "lucide-react";
import { dayTraces, mustKeep, policies, sample, type SamplingSettings } from "@/data/topics/ai-observability/collector";
import { collect, tailKeeps } from "@/lib/obs/otel";
import type { Span } from "@/lib/obs/types";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";
import { formatMs } from "./Waterfall";

const SETTINGS: SamplingSettings = { head: 1, keepErrors: true, slowMs: 1500, percent: 5, tenant: null };
const DAY_RESULT = sample(SETTINGS);
const TAIL = policies(SETTINGS);

const traces = dayTraces();
const pick = (test: (t: (typeof traces)[number]) => boolean, n: number) => traces.filter(test).slice(0, n);
const SHOWN = [
  ...pick((t) => t.facts.hasError && mustKeep(t), 2),
  ...pick((t) => !t.facts.hasError && mustKeep(t), 1),
  ...pick((t) => !t.facts.hasError && !mustKeep(t) && tailKeeps(TAIL, t.facts), 1),
  // One dropped trace from each route, and a second reply.
  ...["/v1/chat", "/v1/ops", "/v1/replies"].flatMap((route) => pick((t) => t.request.route === route && !tailKeeps(TAIL, t.facts), route === "/v1/replies" ? 2 : 1)),
].map((t) => ({ ...t, kept: tailKeeps(TAIL, t.facts) }));

const DIRTY: Span = {
  traceId: traces[0].facts.traceId,
  spanId: "a1b2c3d4e5f60718",
  parentSpanId: null,
  name: "POST /v1/chat",
  kind: "server",
  start: 0,
  end: 900,
  status: "unset",
  attributes: { "http.route": "/v1/chat", "acme.tenant": "t-books", "user.email": "sam.k@mail.example", "acme.note": "reply to sam.k@mail.example" },
  events: [],
  links: [],
  resource: { service: "web", host: "web-1" },
};
const CLEAN = collect([[DIRTY]], { deleteKeys: ["user.email"], redactKeys: ["acme.note"], dropNames: [], tail: null }).spans[0];

const SERVICES = ["web", "api", "agent-worker"];
const CAPTIONS = [
  "Each service has an SDK. Spans, metrics and logs travel over OTLP to one Collector.",
  "In the Collector, one rule redacts every service's telemetry before it leaves.",
  "Tail sampling decides once a trace is whole: errors and slow traces are kept, and 1 in 20 of the rest.",
  "Then it exports, to as many backends as the configuration lists.",
];

const box = "rounded-control border border-line px-3 py-2 text-center text-xs font-semibold";
const Down = () => <ArrowDown aria-hidden className="size-4 self-center text-soft" />;

export default function CollectorPipeline() {
  return (
    <AnimFrame
      label={`Three services send spans, metrics and logs over OTLP to a Collector with receive, process and export stages. The process stage removes user.email and masks an address in a note, then tail sampling keeps errors and slow traces and 5% of the rest: ${DAY_RESULT.storedSpans} of ${DAY_RESULT.totalSpans} spans in the day are stored. The Collector exports to two backends.`}
      caption="Simulated traffic. The redaction, sampling and counts are computed; the Collector here is a model of the real one."
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={2}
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
              <div key="send" className="flex flex-col gap-2">
                <div className="grid grid-cols-3 gap-2">
                  {SERVICES.map((s) => (
                    <p key={s} className={box}>
                      {s}
                      <span className="mt-1 block rounded-full border border-dashed border-line-strong font-mono font-normal">SDK</span>
                    </p>
                  ))}
                </div>
                <p className="flex justify-center gap-3 font-mono text-xs">
                  <span>▭ spans</span>
                  <span>● metrics</span>
                  <span>≡ logs</span>
                </p>
                <Down />
                <p className={`${box} border-2 border-ink`}>Collector: receive → process → export</p>
              </div>,
              <div key="redact" className="flex flex-col gap-1.5 text-xs">
                <p className="font-mono">{DIRTY.name}</p>
                <ul className="flex flex-col gap-1 rounded-control border-2 border-ink px-3 py-2 font-mono">
                  {Object.entries(DIRTY.attributes).map(([key, value]) => {
                    const after = CLEAN.attributes[key];
                    return (
                      <li key={key} className="wrap-anywhere">
                        {after === undefined ? (
                          <>
                            <span className="line-through">
                              {key} = {String(value)}
                            </span>{" "}
                            <span className="font-sans font-semibold">deleted</span>
                          </>
                        ) : after !== value ? (
                          <>
                            {key} = {String(after)} <span className="font-sans font-semibold">masked</span>
                          </>
                        ) : (
                          `${key} = ${String(value)}`
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>,
              <div key="tail" className="flex flex-col gap-1 text-xs">
                {SHOWN.map((t) => (
                  <p key={t.facts.traceId} className="flex items-center gap-2 rounded-control border border-line px-2 py-1">
                    {t.kept ? <Check aria-hidden className="size-3.5 shrink-0" /> : <X aria-hidden className="size-3.5 shrink-0" />}
                    <span className="min-w-0 flex-1 font-mono wrap-anywhere">
                      {t.request.route}
                      {t.facts.hasError ? " · error" : (t.request.ttftMs ?? 0) > 1500 ? ` · first token ${formatMs(t.request.ttftMs!)}` : ""}
                    </span>
                    <span className="font-semibold">{t.kept ? "kept" : "dropped"}</span>
                  </p>
                ))}
                <p className="mt-1 text-sm font-semibold">
                  Over the day: {DAY_RESULT.storedSpans.toLocaleString("en-US")} spans stored, {(DAY_RESULT.totalSpans - DAY_RESULT.storedSpans).toLocaleString("en-US")} dropped
                </p>
              </div>,
              <div key="export" className="flex flex-col gap-2">
                <p className={`${box} border-2 border-ink`}>Collector: export</p>
                <Down />
                <div className="grid grid-cols-2 gap-2">
                  {["Backend A", "Backend B"].map((b) => (
                    <p key={b} className={box}>
                      {b}
                      <span className="mt-1 block font-mono font-normal">{DAY_RESULT.storedSpans.toLocaleString("en-US")} spans</span>
                    </p>
                  ))}
                </div>
                <p className="text-xs text-soft">Adding or swapping a backend is a change to the Collector&apos;s configuration, not to the services.</p>
              </div>,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
