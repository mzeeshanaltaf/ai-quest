"use client";

import { motion } from "motion/react";
import { tint } from "@/lib/palette";
import AnimFrame from "./AnimFrame";

const TOKENS = ["The", "cat", "sat", "because", "it", "was"];
/** Which token is looking, and how much it looks at each earlier one, per layer (made up). */
const QUERY = 4;
const LAYERS: number[][] = [
  [0.3, 0.3, 0.25, 0.15],
  [0.12, 0.6, 0.16, 0.12],
  [0.05, 0.82, 0.08, 0.05],
];
const NEXT: [token: string, p: number][] = [
  ["tired", 0.58],
  ["hungry", 0.19],
  ["cold", 0.09],
  ["there", 0.05],
];
/** Heights of the four values drawn for each token's vector. */
const VECTORS = [
  [40, 90, 60, 30],
  [80, 50, 95, 45],
  [55, 70, 35, 85],
  [90, 30, 65, 55],
  [35, 60, 80, 70],
  [70, 85, 40, 60],
];

/** Tokens, embeddings, one frame per layer, then the probabilities. */
const FRAMES = 2 + LAYERS.length + 1;
const PROBABILITIES = FRAMES - 1;
const center = (i: number) => (i + 0.5) * 100;

export default function TransformerFlow() {
  return (
    <AnimFrame
      label="The words “The cat sat because it was” become tokens, then vectors. They pass through three layers in which “it” looks more and more at “cat”. Finally the model gives probabilities for the next word, with “tired” the most likely."
      caption="Tokens become vectors, every layer lets each token gather context from the earlier ones, and the last position's vector becomes next-token probabilities."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === PROBABILITIES ? 3400 : f === 0 ? 1200 : 1400)}
      staticFrame={PROBABILITIES}
    >
      {(frame, { isStatic }) => {
        const embedded = frame >= 1;
        const layer = frame >= PROBABILITIES ? LAYERS.length - 1 : frame - 2;
        const attending = layer >= 0;
        const weights = attending ? LAYERS[layer] : null;
        return (
          <div className="mx-auto flex max-w-md flex-col gap-1">
            <svg viewBox="0 0 600 70" preserveAspectRatio="none" className={`h-14 w-full ${attending ? "" : "invisible"}`}>
              {weights?.map((w, i) => (
                <motion.path
                  key={`${layer}-${i}`}
                  d={`M${center(QUERY)},68 C${center(QUERY)},${68 - (QUERY - i) * 20} ${center(i)},${68 - (QUERY - i) * 20} ${center(i)},68`}
                  fill="none"
                  className="stroke-advanced-dark"
                  strokeOpacity={0.3 + w * 0.7}
                  strokeWidth={1 + w * 7}
                  vectorEffect="non-scaling-stroke"
                  initial={isStatic ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              ))}
            </svg>

            <div className="grid grid-cols-6 gap-1 text-center">
              {TOKENS.map((token, i) => (
                <span
                  key={token}
                  className={`truncate rounded-md border-b-2 py-0.5 text-xs font-semibold sm:text-sm ${attending && i === QUERY ? "outline-2 outline-ink" : ""}`}
                  style={{ background: tint(i).light, borderColor: tint(i).dark }}
                >
                  {token}
                </span>
              ))}
            </div>

            <div className={`grid grid-cols-6 gap-1 ${embedded ? "" : "invisible"}`}>
              {VECTORS.map((values, i) => (
                <div key={i} className="flex h-9 items-end justify-center gap-0.5">
                  {values.map((v, k) => (
                    <motion.span
                      key={k}
                      className="w-1.5 rounded-t-sm"
                      style={{ background: tint(i).dark }}
                      initial={isStatic ? false : undefined}
                      // Each layer reshapes the vectors a little.
                      animate={{ height: `${attending ? 25 + ((v + (layer + 1) * 23 * (k + 1)) % 75) : v}%` }}
                      transition={{ duration: isStatic ? 0 : 0.5 }}
                    />
                  ))}
                </div>
              ))}
            </div>

            <ol className="flex flex-col gap-1">
              {LAYERS.map((_, i) => (
                <li
                  key={i}
                  className={`rounded-control border-2 px-2 py-1 text-center text-xs font-semibold sm:text-sm ${
                    frame === i + 2 ? "border-advanced-dark bg-advanced-light" : "border-line text-soft"
                  }`}
                >
                  Layer {i + 1}: attention, then feed-forward
                </li>
              ))}
            </ol>

            <div className={`mt-1 ${frame >= PROBABILITIES ? "" : "invisible"}`}>
              <p className="text-xs font-semibold text-soft">Next token</p>
              {NEXT.map(([token, p], i) => (
                <div key={token} className="flex items-center gap-2 text-sm">
                  <span className="w-16 shrink-0 text-right font-mono">{token}</span>
                  <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-mist">
                    <motion.span
                      className={`block h-full rounded-full ${i === 0 ? "bg-brand-dark" : "bg-line-strong"}`}
                      initial={isStatic ? false : { width: 0 }}
                      animate={{ width: frame >= PROBABILITIES ? `${p * 100}%` : "0%" }}
                    />
                  </span>
                  <span className="w-10 shrink-0 text-right tabular-nums">{Math.round(p * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
