"use client";

import { ArrowDownRight, CircleCheck, Siren } from "lucide-react";
import { judgedSample, runAlerts, SLO } from "@/data/topics/ai-observability/incidents";
import { at, DAY, trafficDay } from "@/data/topics/ai-observability/traffic";
import { budgetUsed, burnRate, classify, countsAgainstSlo, fieldsOf, funnel, passRate, REASON_LABEL, tally } from "@/lib/obs/outcomes";
import { clock } from "@/lib/obs/logs";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";

const { requests } = trafficDay();
const ALL = tally(requests.map(fieldsOf));
const DROPS = funnel(requests.map(fieldsOf));
const STAGES = DROPS.reduce<{ label: string; gone: number; left: number }[]>((out, d) => {
  const left = (out.at(-1)?.left ?? requests.length) - d.count;
  return [...out, { label: REASON_LABEL[d.reason], gone: d.count, left }];
}, []);

const judged = judgedSample();
const english = (from: number) => judged.filter((j) => j.request.feature === "knowledge" && j.request.language === "en" && j.request.at >= from && j.request.at < from + at(1));
const HOURS = [13, 14, 15, 16, 17].map((h) => {
  const rs = requests.filter((r) => r.at >= at(h) && r.at < at(h + 1) && countsAgainstSlo(r));
  const sample = english(at(h));
  return {
    hour: h,
    errors: rs.filter((r) => r.status >= 500).length / rs.length,
    quality: passRate(sample),
    judged: sample.length,
    burn: burnRate(rs.filter((r) => classify(fieldsOf(r)).cls !== "success").length / rs.length, SLO),
    silent: at(h + 1) > DAY.incidents.rerankTimeout.from && at(h) < DAY.incidents.rerankTimeout.to,
  };
});
const CAUGHT = runAlerts({ "error-rate": null, "burn-rate": null, quality: 1, "thumbs-down": null }).incidents.find((i) => i.incident.id === "reranker")!.alarm!;

const counted = requests.filter((r) => countsAgainstSlo(r));
const BAD = counted.filter((r) => classify(fieldsOf(r)).cls !== "success").length;
/** The share of a whole window's error budget this one day used. */
const USED = budgetUsed(BAD, counted.length * SLO.windowDays, SLO);

const percent = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;

const CAPTIONS = [
  "The day's requests, dropping out at each thing that went wrong. What reaches the bottom is success.",
  "From 15:00 the reranker times out and nothing errors. The error rate stays flat; judged quality on the sample dips.",
  `${clock(CAUGHT.at).slice(0, 5)}: the alert on judged quality fires. No error-rate alert would have.`,
  `The objective is ${percent(SLO.target)} success over ${SLO.windowDays} days. Today used ${percent(USED)} of the window's error budget.`,
];

export default function OutcomeFunnel() {
  return (
    <AnimFrame
      label={`Of ${ALL.total} requests in the day, ${ALL.success} succeed; the rest drop out for ${DROPS.map((d) => `${REASON_LABEL[d.reason]} (${d.count})`).join(", ")}. From 15:00 the reranker falls back silently: the error rate stays flat while judged quality dips, and a quality alert fires. The day used ${percent(USED)} of the 28-day error budget.`}
      caption={`${SIMULATED_TRAFFIC_LABEL} The judge's verdicts are stored, not live.`}
      illustrative
      frames={CAPTIONS.length}
      frameMs={5600}
      staticFrame={0}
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
              <div key="funnel" className="flex flex-col gap-1 text-xs">
                <p className="font-mono font-semibold">{ALL.total.toLocaleString("en-US")} requests</p>
                {STAGES.map((s) => (
                  <p key={s.label} className="flex items-center gap-1.5">
                    <ArrowDownRight aria-hidden className="size-3.5 shrink-0" />
                    <span className="min-w-0 flex-1">{s.label}</span>
                    <span className="font-mono">−{s.gone}</span>
                    <span className="w-14 text-right font-mono text-soft">{s.left.toLocaleString("en-US")}</span>
                  </p>
                ))}
                <p className="mt-1 flex items-center gap-1.5 rounded-control border-2 border-ink bg-brand-light px-3 py-1.5 text-sm font-semibold">
                  <CircleCheck aria-hidden className="size-4" /> {ALL.success.toLocaleString("en-US")} succeeded ({percent(ALL.rate)})
                </p>
              </div>,
              ...["quality", "alert"].map((key) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-soft">
                        <th scope="col" className="py-1 font-semibold">
                          Hour
                        </th>
                        <th scope="col" className="py-1 font-semibold">
                          Server errors
                        </th>
                        <th scope="col" className="py-1 font-semibold">
                          Judged quality (English knowledge)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="font-mono">
                      {HOURS.map((h) => (
                        <tr key={h.hour} className={`border-t border-line ${h.silent ? "bg-intermediate-light/60" : ""}`}>
                          <th scope="row" className="py-1 text-left font-normal">
                            {h.hour}:00{h.silent ? " *" : ""}
                          </th>
                          <td className="py-1">{percent(h.errors)}</td>
                          <td className="py-1">
                            {percent(h.quality)} of {h.judged}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-xs text-soft">* the reranker is timing out</p>
                  {key === "alert" && (
                    <p className="flex items-start gap-1.5 rounded-control border-2 border-ink px-3 py-1.5 text-sm font-semibold">
                      <Siren aria-hidden className="mt-0.5 size-4 shrink-0" /> Alert at {clock(CAUGHT.at).slice(0, 5)}: judged quality {percent(CAUGHT.value)} in the last 30 minutes, under 80%
                    </p>
                  )}
                </div>
              )),
              <div key="budget" className="flex flex-col gap-2 text-xs">
                <p className="font-semibold">Burn rate by hour (1× spends exactly the budget)</p>
                {HOURS.map((h) => (
                  <div key={h.hour} className="flex items-center gap-2">
                    <span className="w-12 shrink-0 font-mono">{h.hour}:00</span>
                    <span className="flex min-w-0 flex-1 items-center gap-1.5">
                      <span className="h-4 rounded-sm bg-intermediate" style={{ width: `${Math.min(80, h.burn * 25)}%` }} />
                      <span className="font-mono">{h.burn.toFixed(1)}×</span>
                    </span>
                  </div>
                ))}
                <p className="font-semibold">Error budget used by this one day</p>
                <div className="h-4 w-full rounded-sm border border-line">
                  <div className="h-full rounded-sm bg-ink" style={{ width: `${Math.min(100, USED * 100)}%` }} />
                </div>
                <p className="font-mono">
                  {percent(USED)} of 28 days&apos; budget
                </p>
              </div>,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
