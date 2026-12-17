"use client";

import { Activity, ArrowDown, Gauge, KeyRound, Route } from "lucide-react";
import { INCIDENT_WORLD } from "@/data/topics/ai-app-engineering/incidentDay";
import { answered, replayDay, type Row } from "@/lib/appeng/gateway";
import AnimFrame from "./AnimFrame";

const SERVICES = ["Support bot", "Document ingestion", "Nightly reports"];
const PROVIDERS = ["Provider A", "Provider B"];

const RUN = replayDay(INCIDENT_WORLD, { primary: "a-large", fallback: "b-large", retries: 2, budgets: true, cache: false });

/** Five moments of the incident day, taken from the usage log the gateway wrote. */
function moments(): Row[] {
  const rows = RUN.rows;
  const pick = (test: (r: Row) => boolean) => rows.find(test);
  return [
    pick((r) => r.request.ordinary && r.request.tenant === "t-acme" && r.request.at < 36_000 && answered(r)),
    pick((r) => r.fellBack && answered(r)),
    pick((r) => r.request.tenant === "t-gear" && answered(r)),
    pick((r) => !r.request.ordinary && r.outcome === "ok"),
    pick((r) => !r.request.ordinary && r.outcome === "budget"),
  ].filter((r): r is Row => !!r);
}
const LOG = moments();

const clock = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}`;

const BADGES = [
  { Icon: KeyRound, label: "Keys" },
  { Icon: Route, label: "Routing and fallback" },
  { Icon: Gauge, label: "Budgets" },
  { Icon: Activity, label: "Usage log" },
];

export default function GatewayHub() {
  return (
    <AnimFrame
      label="Before: three services each hold their own copy of the provider keys and their own retry and fallback code, six tangled connections to two providers. After: every service calls one LLM gateway with four jobs, keys, routing and fallback, budgets and a usage log, and only the gateway holds the provider keys. A usage log fills row by row with the tenant, model, tokens, cost, latency and outcome of each call."
      caption="Three services and two providers need six connections and six copies of the keys. With a gateway they need five connections and keys in one place, and every call leaves a row in the log."
      illustrative
      frames={3}
      frameMs={(f) => (f === 2 ? 5000 : 2600)}
    >
      {(frame) => {
        const after = frame >= 1;
        return (
          <div className="flex flex-col gap-3">
            <p className="font-semibold">{after ? "After: one gateway" : "Before: every service for itself"}</p>
            <ul className="grid gap-2 sm:grid-cols-3">
              {SERVICES.map((name) => (
                <li key={name} className="rounded-control border-2 border-line-strong px-3 py-2 text-sm">
                  <p className="font-semibold">{name}</p>
                  <p className={`flex items-center gap-1 ${after ? "text-soft line-through" : ""}`}>
                    <KeyRound aria-hidden className="size-3.5" />
                    keys for A and B, own retries, own fallback
                  </p>
                  <p className={`text-xs text-brand-ink ${after ? "" : "invisible"}`}>no keys: it calls the gateway</p>
                </li>
              ))}
            </ul>
            <div className="grid min-h-[7.5rem]">
              <div className={`[grid-area:1/1] flex flex-col items-center justify-center gap-1 rounded-control border-2 border-dashed border-[#e0606a] px-3 py-2 text-center text-sm ${after ? "invisible" : ""}`}>
                <p className="font-semibold">6 connections, 6 copies of the keys</p>
                <p className="text-soft">Each service writes its own timeout, retry and fallback, a little differently.</p>
              </div>
              <div className={`[grid-area:1/1] flex flex-col items-center gap-1 ${after ? "" : "invisible"}`}>
                <ArrowDown aria-hidden className="size-4" />
                <div className="w-full rounded-control border-2 border-advanced-dark bg-advanced-light/60 px-3 py-2">
                  <p className="text-center font-semibold">LLM gateway</p>
                  <ul className="mt-1 grid grid-cols-2 gap-1 text-sm sm:grid-cols-4">
                    {BADGES.map(({ Icon, label }) => (
                      <li key={label} className="flex items-center gap-1 rounded-full border border-advanced-dark bg-white px-2 py-0.5">
                        <Icon aria-hidden className="size-3.5 shrink-0" />
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
                <ArrowDown aria-hidden className="size-4" />
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-2 text-center text-sm">
              {PROVIDERS.map((p) => (
                <li key={p} className="rounded-control border-2 border-line-strong px-3 py-1.5 font-semibold">
                  {p}
                  <span className={`block text-xs font-normal ${after ? "text-brand-ink" : "text-soft"}`}>{after ? "key held by the gateway" : "key copied into each service"}</span>
                </li>
              ))}
            </ul>
            <div>
              <p className="mb-1 text-sm font-semibold">The usage log</p>
              <ul className="flex flex-col gap-1 text-xs">
                {LOG.map((r, i) => (
                  <li key={r.request.id} className={`grid grid-cols-[3rem_4rem_1fr] gap-x-2 rounded-control border border-line px-2 py-1 sm:grid-cols-[3rem_4rem_6rem_1fr] ${frame >= 2 ? "" : "invisible"}`} style={{ transitionDelay: `${i * 80}ms` }}>
                    <span className="font-mono">{clock(r.request.at)}</span>
                    <span className="font-mono font-semibold">{r.request.tenant}</span>
                    <span className="hidden font-mono sm:block">{r.model ?? "none"}</span>
                    <span className="min-w-0 wrap-anywhere">
                      {r.outcome === "budget" ? "stopped at the budget" : `${r.request.inputTokens}+${r.request.outputTokens} tokens, $${r.usd.toFixed(4)}, ${r.seconds.toFixed(1)} s`}
                      {r.fellBack ? " · fallback" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
