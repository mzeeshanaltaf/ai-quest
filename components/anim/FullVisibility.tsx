"use client";

import { ArrowDown, Box } from "lucide-react";
import { FACTS } from "@/data/facts";
import { BEST, night } from "@/data/topics/ai-observability/nightShift";
import { replayCases, tryFix } from "@/data/topics/ai-observability/toolRuns";
import { storedLog, REFUND_SEQ } from "@/data/topics/ai-observability/auditLog";
import { DAY, trafficDay } from "@/data/topics/ai-observability/traffic";
import { chainOf } from "@/lib/obs/audit";
import { clock } from "@/lib/obs/logs";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import { traceOf } from "@/lib/obs/traffic";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";

const p = FACTS.observabilityPlatforms;
const PLATFORMS = [p.langsmith.name, p.langfuse.name, p.phoenix.name, p.cloud.name];
const PARTS = ["API", "Retrieval", "Agent", "Gateway"];

const day = trafficDay();
const REPORTS = night(BEST);
const slow = day.requests.find((r) => r.incidents.includes("slowdown") && r.fellBack)!;
const slowSpan = traceOf(day, slow).find((s) => s.status === "error")!;
const replayed = tryFix("check")[0];
const refund = storedLog()[REFUND_SEQ - 1];

const LOOP: [string, string][] = [
  ["Alert", `p95 time to first token over target after ${clock(DAY.incidents.slowdown.from).slice(0, 5)}`],
  ["Dashboard slice", "only provider A, only until it recovers"],
  ["Exemplar trace", `${slow.id}, a fallback`],
  ["The span", `${slowSpan.name}: ${String(slowSpan.attributes["error.type"])}`],
  ["Tool log replay", `17:20, run ${replayCases()[0].id.slice(0, 12)}…: ${replayed.verdict === "none" ? "a check blocks the wrong refund" : "still wrong"}`],
  ["Audit entry", chainOf(refund).map((l) => `${l.role.toLowerCase()} ${l.value}`).join(", ")],
  ["Regression case", "the replay joins the suite, so it can't come back unnoticed"],
];

const CAPTIONS = [
  "Acme Assist starts as a black box: requests go in, answers come out.",
  "Instrumented, three signals come out of it into an OpenTelemetry Collector.",
  "The Collector sends them on to a platform, and the box is no longer closed.",
  "A night on call: from an alert to a test that stops it happening again.",
];

const box = "rounded-control border border-line px-2 py-1.5 text-center text-xs font-semibold";
const Down = () => <ArrowDown aria-hidden className="size-4 self-center text-soft" />;

function Signals() {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {["▭ Traces", "● Metrics", "≡ Logs"].map((s) => (
        <p key={s} className={box}>
          {s}
        </p>
      ))}
    </div>
  );
}

export default function FullVisibility() {
  return (
    <AnimFrame
      label={`Acme Assist as a closed box, then sending traces, metrics and logs into an OpenTelemetry Collector, which exports to ${PLATFORMS.join(", ")}. Then an investigation: ${LOOP.map(([a, b]) => `${a}: ${b}`).join("; ")}. With the best setup, ${REPORTS.filter((r) => r.outcome === "handled").length} of ${REPORTS.length} incidents are handled.`}
      caption={SIMULATED_TRAFFIC_LABEL}
      illustrative
      frames={CAPTIONS.length}
      frameMs={(f) => (f === 3 ? 8000 : 4500)}
      staticFrame={3}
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
              <div key="black" className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-card bg-ink px-3 py-6 text-white">
                <Box aria-hidden className="size-8" />
                <p className="text-sm font-semibold">Acme Assist</p>
                <p className="text-xs">? ? ?</p>
              </div>,
              <div key="signals" className="flex flex-col gap-2">
                <p className={`${box} border-2 border-ink`}>Acme Assist</p>
                <Down />
                <Signals />
                <Down />
                <p className={box}>OpenTelemetry Collector</p>
              </div>,
              <div key="platforms" className="flex flex-col gap-2">
                <div className="rounded-card border border-dashed border-line-strong p-2">
                  <p className="mb-1.5 text-center text-xs font-semibold">Acme Assist, seen through</p>
                  <div className="grid grid-cols-4 gap-1">
                    {PARTS.map((part) => (
                      <p key={part} className={`${box} border-brand-dark bg-brand-light`}>
                        {part}
                      </p>
                    ))}
                  </div>
                </div>
                <Down />
                <p className={box}>OpenTelemetry Collector</p>
                <Down />
                <div className="grid grid-cols-2 gap-1.5">
                  {PLATFORMS.map((name) => (
                    <p key={name} className={box}>
                      {name}
                    </p>
                  ))}
                </div>
              </div>,
              <ol key="loop" className="flex flex-col gap-1 text-xs">
                {LOOP.map(([label, what], i) => (
                  <li key={label} className="rounded-control border border-line px-2 py-1">
                    <span className="font-semibold">
                      {i + 1}. {label}
                    </span>{" "}
                    <span className="wrap-anywhere">{what}</span>
                  </li>
                ))}
              </ol>,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
