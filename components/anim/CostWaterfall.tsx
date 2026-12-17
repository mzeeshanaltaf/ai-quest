"use client";

import { AlertTriangle, Check } from "lucide-react";
import { BUDGET_TARGETS, EVAL_SET } from "@/data/topics/ai-app-engineering/evalSet";
import { applyLevers, LEVERS, waterfall, type LeverId } from "@/lib/appeng/cost";
import AnimFrame from "./AnimFrame";

/** One medium request the small model can answer, so every lever applies to it. */
const REQUEST = EVAL_SET.find((r) => r.difficulty === "medium" && r.ok.small && !r.image && !r.euOnly)!;
const ORDER: LeverId[] = ["trim-prompt", "prompt-cache", "route"];
const TRIED: LeverId = "small-all";
const STEPS = waterfall(REQUEST, ORDER);
const TRIED_STEP = waterfall(REQUEST, [...ORDER.filter((l) => l !== "route"), TRIED]).at(-1)!;
const BASE_QUALITY = applyLevers(EVAL_SET, []).qualityPercent;
const QUALITY = [[], ...ORDER.map((_, i) => ORDER.slice(0, i + 1))].map((levers) => applyLevers(EVAL_SET, levers).qualityPercent);
const TRIED_QUALITY = applyLevers(EVAL_SET, [TRIED]).qualityPercent;

const SEGMENTS = [
  { id: "system", label: "System prompt", color: "bg-advanced" },
  { id: "history", label: "History", color: "bg-intermediate" },
  { id: "retrieved", label: "Retrieved chunks", color: "bg-brand" },
  { id: "question", label: "Question", color: "bg-line-strong" },
  { id: "output", label: "Output", color: "bg-ink" },
] as const;

const TOTAL = STEPS[0].usd;
const cents = (usd: number) => `${(usd * 100).toFixed(2)}¢`;

function Bar({ step }: { step: (typeof STEPS)[number] }) {
  return (
    <div>
      <div className="flex h-5 overflow-hidden rounded-full border border-line-strong" style={{ width: `${Math.max(4, (step.usd / TOTAL) * 100)}%` }}>
        {SEGMENTS.map((s) => (
          <span key={s.id} className={s.color} style={{ width: `${(step.segments[s.id] / step.usd) * 100}%` }} />
        ))}
      </div>
      <p className="mt-0.5 text-xs tabular-nums text-soft">
        {SEGMENTS.map((s) => `${s.label.toLowerCase()} ${cents(step.segments[s.id])}`).join(" · ")}
      </p>
    </div>
  );
}

export default function CostWaterfall() {
  const finalSaving = Math.round((1 - STEPS.at(-1)!.usd / TOTAL) * 100);
  return (
    <AnimFrame
      label={`One request's cost as a stacked bar of system prompt, history, retrieved chunks, question and output. Levers apply one at a time and the bar shrinks: trim the system prompt and history, cache the start of the prompt, and route to the small model, ending ${finalSaving} percent cheaper. A quality meter stays within three points of where it began. Then the small model for everything is tried: its bar is small but the quality meter falls out of range with a warning, and that lever is struck through.`}
      caption="Measure first, then pull levers one at a time, and check quality on the evaluation set after each. Prices and quality labels are Illustrative."
      illustrative
      frames={5}
      frameMs={(f) => (f === 4 ? 4200 : 2200)}
    >
      {(frame) => (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-3">
            {[...STEPS.map((step, i) => ({ step, quality: QUALITY[i], title: i === 0 ? "The request as it is, on the large model" : `+ ${LEVERS[ORDER[i - 1]].label}`, bad: false })), { step: TRIED_STEP, quality: TRIED_QUALITY, title: `Tried: ${LEVERS[TRIED].label}`, bad: true }].map(({ step, quality, title, bad }, i) => {
              const out = BASE_QUALITY - quality > BUDGET_TARGETS.qualityPoints + 1e-9;
              return (
                <li key={title} className={i <= frame ? "" : "invisible"}>
                  <p className={`flex flex-wrap items-center gap-x-2 text-sm font-semibold ${bad ? "text-soft line-through decoration-2" : ""}`}>
                    {title}
                    <span className="font-normal tabular-nums">{cents(step.usd)}</span>
                  </p>
                  <Bar step={step} />
                  <p className="mt-0.5 flex items-center gap-1 text-xs">
                    {out ? <AlertTriangle aria-hidden className="size-3.5 text-[#a5262f]" /> : <Check aria-hidden className="size-3.5 text-brand-ink" />}
                    <span className={out ? "font-semibold text-[#a5262f]" : ""}>
                      Quality {quality.toFixed(1)}% on the evaluation set{out ? ": out of range, so this lever is dropped" : ""}
                    </span>
                  </p>
                </li>
              );
            })}
          </ul>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
            {SEGMENTS.map((s) => (
              <li key={s.id} className="flex items-center gap-1">
                <span aria-hidden className={`size-3 rounded-sm ${s.color}`} />
                {s.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </AnimFrame>
  );
}
