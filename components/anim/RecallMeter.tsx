"use client";

import { motion } from "motion/react";
import { Check, Minus } from "lucide-react";
import AnimFrame from "./AnimFrame";
import { A, after, B, CATEGORIES, K } from "./recallData";

const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Frames: an empty table, one question at a time, then the two configurations side by side. */
const FRAMES = A.results.length + 2;

export default function RecallMeter() {
  return (
    <AnimFrame
      label={`Six test questions run against configuration A, one by one, with the right chunks in each top ${K} ticked while hit rate, recall and MRR add up. Then configuration B runs, and bars compare recall by category.`}
      caption="Score the same questions for each setup, and compare by kind of question."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 5500 : f === 0 ? 1000 : 1400)}
    >
      {(frame, { isStatic }) => {
        const comparing = frame === FRAMES - 1;
        const done = Math.min(frame, A.results.length);
        const scores = after(done);
        const counters = [
          [`Hit rate@${K}`, done ? percent(scores.hitRate) : "–"],
          [`Recall@${K}`, done ? percent(scores.recall) : "–"],
          ["MRR", done ? scores.mrr.toFixed(2) : "–"],
        ];
        return (
          <div className="flex flex-col gap-3">
            <p className="text-center text-sm font-semibold">A: {A.label}</p>
            <ul className="flex flex-col gap-1">
              {A.results.map((result, i) => (
                <li key={result.question.id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] leading-snug">
                  <span className="min-w-0 flex-1 basis-40 truncate">{result.question.text}</span>
                  <span className="flex gap-0.5">
                    {Array.from({ length: K }, (_, j) => {
                      const shown = i < done;
                      const right = shown && result.relevant[j];
                      return (
                        <span
                          key={j}
                          className={`flex size-5 items-center justify-center rounded border ${right ? "border-brand-dark bg-brand-light" : "border-line"}`}
                        >
                          {shown && (right ? <Check className="size-3.5 text-brand-ink" /> : <Minus className="size-3 text-soft" />)}
                        </span>
                      );
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="grid grid-cols-3 gap-2 text-center">
              {counters.map(([label, value]) => (
                <div key={label} className="rounded-control bg-mist px-2 py-1">
                  <dt className="text-xs text-soft">{label}</dt>
                  <dd className="text-lg font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            {/* Always laid out, so the picture doesn't jump when the bars arrive. */}
            <motion.div initial={isStatic ? false : { opacity: 0 }} animate={{ opacity: comparing ? 1 : 0 }}>
              <p className="text-sm font-semibold">Recall@{K} by category: A against B ({B.label.toLowerCase()})</p>
              <ul className="mt-1 flex flex-col gap-1.5">
                {CATEGORIES.map((category) => (
                  <li key={category} className="text-[13px]">
                    <p>{category}</p>
                    {[
                      ["A", A.byCategory[category].recall, "bg-intermediate-dark"],
                      ["B", B.byCategory[category].recall, "bg-advanced-dark"],
                    ].map(([id, value, color]) => (
                      <p key={id as string} className="flex items-center gap-2">
                        <span className="w-3 font-semibold">{id}</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                          <span className={`block h-full rounded-full ${color}`} style={{ width: percent(value as number) }} />
                        </span>
                        <span className="w-10 text-right tabular-nums">{percent(value as number)}</span>
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
