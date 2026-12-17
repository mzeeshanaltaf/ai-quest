"use client";

import { AlertTriangle, ArrowRight, Check, X } from "lucide-react";
import { EVAL_SET } from "@/data/topics/ai-app-engineering/evalSet";
import { ALL_LARGE, answer, evaluate, MODELS, type Answer, type Conditions, type Strategy } from "@/lib/appeng/modelRouter";
import AnimFrame from "./AnimFrame";

const ROUTED: Strategy = { base: "cascade", image: true, classifier: true, short: true };
const OUTAGE: Conditions = { down: ["A"], fallback: true };

/** Eight requests that show each track: easy, short, hard, an escalation, an image and an EU tenant. */
const SAMPLE_IDS = ["r-01", "r-02", "r-27", "r-33", "r-36", "r-39", "r-04", "r-30"];
const SAMPLE = SAMPLE_IDS.map((id) => EVAL_SET.find((r) => r.id === id)!);

const SCENES = [
  { strategy: ALL_LARGE, conditions: {} as Conditions, title: "Everything to the large model" },
  { strategy: ROUTED, conditions: {} as Conditions, title: "Routed by rules, with a cascade" },
  { strategy: ROUTED, conditions: OUTAGE, title: "Provider A is down: fall back to Provider B" },
];

const BASE = evaluate(EVAL_SET, ALL_LARGE);
const METERS = SCENES.map((s) => evaluate(EVAL_SET, s.strategy, s.conditions));

const modelName = (id: keyof typeof MODELS) => `${MODELS[id].provider} ${MODELS[id].size}`;

function Track({ a }: { a: Answer }) {
  return (
    <span className="flex flex-wrap items-center gap-1">
      {a.failed ? (
        <span className="font-semibold">no model could answer</span>
      ) : (
        a.models.map((id, i) => (
          <span key={id} className="flex items-center gap-1">
            {i > 0 && (
              <>
                <X aria-hidden className="size-3.5 text-[#a5262f]" />
                <span className="text-xs text-soft">check failed</span>
                <ArrowRight aria-hidden className="size-3.5" />
              </>
            )}
            <span className={`rounded-full border-2 px-2 py-0.5 text-xs font-semibold ${MODELS[id].size === "large" ? "border-advanced-dark bg-advanced-light" : "border-brand-dark bg-brand-light"}`}>
              {modelName(id)}
              {MODELS[id].eu ? " · EU" : ""}
            </span>
          </span>
        ))
      )}
    </span>
  );
}

export default function ModelSwitchyard() {
  return (
    <AnimFrame
      label="Eight requests roll onto tracks. First everything goes to the large model. Then rules and a cascade send most to the small model, an image and hard requests to the large one, and one small-model answer that fails its check escalates to the large model. Then Provider A goes down and the tracks switch to Provider B, while the EU tenant stays on EU-hosted models. Meters show quality, cost and 95th-percentile latency."
      caption="Most requests are easy, so most ride the small track. A failed check sends one up to the large model, and an outage changes the provider, never the policy."
      illustrative
      frames={3}
      frameMs={2800}
    >
      {(frame) => {
        const meter = METERS[frame];
        return (
          <div className="flex flex-col gap-3">
            <p className="min-h-12 font-semibold">{SCENES[frame].title}</p>
            <ul className="flex flex-col gap-1.5 text-sm">
              {SAMPLE.map((r) => (
                <li key={r.id} className="grid gap-x-3 gap-y-0.5 rounded-control border border-line px-3 py-1.5 sm:grid-cols-[1fr_auto]">
                  <span className="min-w-0 wrap-anywhere">
                    {r.text}
                    {r.image ? " (photo)" : ""}
                    {r.euOnly ? " · t-gear" : ""}
                  </span>
                  <span className="grid">
                    {SCENES.map((s, i) => (
                      <span key={i} className={`[grid-area:1/1] ${i === frame ? "" : "invisible"}`}>
                        <Track a={answer(r, s.strategy, s.conditions)} />
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-control border border-line px-2 py-1.5">
                <dt className="text-xs text-soft">Quality</dt>
                <dd className="flex items-center justify-center gap-1 font-semibold">
                  <Check aria-hidden className="size-3.5 text-brand-ink" />
                  {Math.round(meter.quality * 1000) / 10}%
                </dd>
              </div>
              <div className="rounded-control border border-line px-2 py-1.5">
                <dt className="text-xs text-soft">Cost, all-large = 100%</dt>
                <dd className="font-semibold">{Math.round((meter.usd / BASE.usd) * 100)}%</dd>
              </div>
              <div className="rounded-control border border-line px-2 py-1.5">
                <dt className="text-xs text-soft">95th percentile</dt>
                <dd className="font-semibold">{meter.p95.toFixed(1)} s</dd>
              </div>
            </dl>
            <p className={`flex items-center gap-1.5 text-xs text-soft ${frame === 2 ? "" : "invisible"}`}>
              <AlertTriangle aria-hidden className="size-3.5" />
              Provider A is down. The EU tenant was never on it.
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
