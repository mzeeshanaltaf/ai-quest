"use client";

import { motion } from "motion/react";
import { Lock } from "lucide-react";
import AnimFrame from "./AnimFrame";

const PROMPT = ["Name", " a", " colour", " of", " the", " sky", "."];
const OUTPUT = ["The", " sky", " is", " often", " blue", "."];

/** Frame 0: nothing sent. 1: prompt read. Then one output token per frame, then a hold. */
const FRAMES = OUTPUT.length + 4;

/** Weight positions per training frame (percent). Made up: they jitter, then settle. */
const WEIGHTS = [
  [20, 80, 45, 65],
  [70, 35, 80, 25],
  [35, 70, 30, 75],
  [62, 45, 68, 40],
  [48, 62, 45, 60],
  [57, 52, 58, 48],
];
const SETTLED = WEIGHTS[WEIGHTS.length - 1];

const LOSS = [4, 22, 30, 35, 37.5, 39, 40, 40.8, 41.4, 41.8];

function Weights({ values, locked, still }: { values: number[]; locked: boolean; still: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {values.map((value, i) => (
        <div key={i} className="relative h-2 rounded-full bg-white">
          <motion.span
            className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${locked ? "bg-line-strong" : "bg-intermediate-dark"}`}
            initial={still ? false : undefined}
            animate={{ left: `${value}%` }}
            transition={{ duration: still ? 0 : 0.5 }}
          />
        </div>
      ))}
    </div>
  );
}

export default function TrainVsInfer() {
  return (
    <AnimFrame
      label="Training and inference side by side. In training, the weights keep changing while the error falls. In inference, the weights are locked, the whole prompt is read at once, and the answer comes out one token at a time."
      caption="Training changes the weights, once, at great cost. Inference leaves them locked: the prompt goes in all at once and the answer comes out one token at a time."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 2400 : f < 2 ? 1100 : 600)}
      staticFrame={FRAMES - 1}
    >
      {(frame, { isStatic }) => {
        const written = Math.max(0, Math.min(OUTPUT.length, frame - 1));
        const points = LOSS.slice(0, frame + 1)
          .map((y, i) => `${(i / (LOSS.length - 1)) * 100},${y}`)
          .join(" ");
        return (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-control bg-intermediate-light/40 p-3">
              <p className="font-semibold">Training</p>
              <p className="mt-2 text-sm text-soft">Weights keep changing</p>
              <div className="mt-2">
                <Weights values={WEIGHTS[Math.min(frame, WEIGHTS.length - 1)]} locked={false} still={isStatic} />
              </div>
              <p className="mt-3 text-sm text-soft">Error (loss) falls</p>
              <svg viewBox="0 0 100 46" preserveAspectRatio="none" className="mt-1 h-16 w-full rounded bg-white">
                <polyline points={points} fill="none" className="stroke-intermediate-dark" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div className="rounded-control bg-brand-light/40 p-3">
              <p className="flex items-center justify-between gap-2 font-semibold">
                Inference
                <span className="flex items-center gap-1 text-sm text-soft">
                  <Lock className="size-4" /> locked
                </span>
              </p>
              <p className="mt-2 text-sm text-soft">Same weights every time</p>
              <div className="mt-2">
                <Weights values={SETTLED} locked still />
              </div>
              <p className="mt-3 text-sm text-soft">Prompt, read at once</p>
              <p className={`mt-1 flex flex-wrap gap-0.5 font-mono text-sm ${frame >= 1 ? "" : "invisible"}`}>
                {PROMPT.map((token, i) => (
                  <span key={i} className="rounded bg-white px-1 whitespace-pre">
                    {token}
                  </span>
                ))}
              </p>
              <p className="mt-2 flex justify-between gap-2 text-sm text-soft">
                <span>Answer, token by token</span>
                <span className="tabular-nums">{written ? (0.4 + written * 0.1).toFixed(1) : "0.0"} s</span>
              </p>
              <p className="mt-1 flex min-h-12 flex-wrap content-start gap-0.5 font-mono text-sm">
                {OUTPUT.slice(0, written).map((token, i) => (
                  <motion.span
                    key={i}
                    initial={isStatic ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded bg-brand-light px-1 whitespace-pre"
                  >
                    {token}
                  </motion.span>
                ))}
              </p>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
