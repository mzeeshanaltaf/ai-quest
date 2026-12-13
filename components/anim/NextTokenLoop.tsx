"use client";

import { motion } from "motion/react";
import { LEVEL_COLORS } from "@/lib/palette";
import AnimFrame from "./AnimFrame";

const PROMPT = "The cat sat on the";

/** One entry per generated token: the candidates, most likely first. Made-up numbers. */
const STEPS: [token: string, probability: number][][] = [
  [["mat", 0.41], ["floor", 0.22], ["sofa", 0.12], ["roof", 0.07]],
  [["and", 0.38], [",", 0.21], [".", 0.19], ["while", 0.06]],
  [["purred", 0.27], ["fell", 0.21], ["looked", 0.18], ["waited", 0.09]],
  [[".", 0.46], ["softly", 0.22], ["loudly", 0.09], ["all", 0.05]],
];

/** Per token: show the candidates, pick one, append it. Then hold the finished sentence. */
const FRAMES = STEPS.length * 3 + 1;

const join = (words: string[]) => words.reduce((text, w) => (/^[.,]/.test(w) ? text + w : `${text} ${w}`), PROMPT);

export default function NextTokenLoop() {
  return (
    <AnimFrame
      label="An LLM adds one token at a time: it scores the candidates for the next token, picks one, appends it and repeats."
      caption="Score every candidate, pick one, add it to the text, and go again with the longer text."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 2400 : f % 3 === 2 ? 800 : 1100)}
      staticFrame={1}
    >
      {(frame, { isStatic, playing }) => {
        const finished = frame === FRAMES - 1;
        const step = finished ? STEPS.length - 1 : Math.floor(frame / 3);
        const phase = finished ? 2 : frame % 3;
        const added = STEPS.slice(0, phase === 2 ? step + 1 : step).map((s) => s[0][0]);
        const shown = join(added);
        return (
          <div className="mx-auto max-w-md">
            <p className="min-h-16 rounded-control bg-mist px-3 py-2 font-mono text-[15px] leading-relaxed">
              {shown}
              <span className={`ml-0.5 inline-block h-[1.1em] w-2 translate-y-0.5 bg-ink ${playing ? "animate-pulse" : ""}`} />
            </p>
            <p className="mt-4 text-sm font-semibold text-soft">Candidates for token {step + 1}</p>
            <ul className="mt-2 flex flex-col gap-2">
              {STEPS[step].map(([word, p], i) => {
                const chosen = i === 0 && phase > 0;
                return (
                  <li key={`${step}-${word}`} className="flex items-center gap-2 font-mono text-sm">
                    <span className={`w-16 shrink-0 text-right ${chosen ? "font-semibold" : ""}`}>{word}</span>
                    <span className="h-5 flex-1 overflow-hidden rounded bg-mist">
                      <motion.span
                        className="block h-full rounded"
                        style={{ background: chosen ? LEVEL_COLORS.beginner.dark : "#cfcbe0" }}
                        initial={isStatic ? false : { width: 0 }}
                        animate={{ width: `${p * 200}%` }}
                        transition={{ duration: isStatic ? 0 : 0.5 }}
                      />
                    </span>
                    <span className="w-10 shrink-0 tabular-nums">{p.toFixed(2)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      }}
    </AnimFrame>
  );
}
