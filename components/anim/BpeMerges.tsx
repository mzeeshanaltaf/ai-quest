"use client";

import { motion } from "motion/react";
import { merge, toCorpus, type Corpus } from "@/components/games/merge-master/bpe";
import { tint } from "@/lib/palette";
import AnimFrame from "./AnimFrame";

const MERGES: [string, string][] = [
  ["l", "o"],
  ["lo", "w"],
  ["e", "r"],
];

/** The corpus before the first merge and after each one. */
const STAGES = MERGES.reduce<Corpus[]>(
  (stages, [left, right]) => [...stages, merge(stages[stages.length - 1], left, right)],
  [toCorpus([["low", 1], ["lower", 1], ["lowest", 1], ["newer", 1]])],
);

/** Made-up IDs: each distinct final piece gets one. */
const IDS = new Map(
  [...new Set(STAGES[STAGES.length - 1].flatMap((w) => w.pieces))].map((piece, i) => [piece, 101 + i * 37]),
);

/** Start, then "highlight" and "merged" for each merge, then the IDs. */
const FRAMES = 1 + MERGES.length * 2 + 1;

export default function BpeMerges() {
  return (
    <AnimFrame
      label="The words low, lower, lowest and newer start as single letters. The pairs l o, then lo w, then e r are merged, and each final piece gets an ID number."
      caption="Merge the most frequent neighbouring pair, then repeat. Frequent chunks end up as single tokens, and each token becomes a number."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3200 : 1200)}
    >
      {(frame, { isStatic }) => {
        const showIds = frame === FRAMES - 1;
        // Odd frames highlight the pair about to merge; even frames show the result.
        const highlighting = !showIds && frame % 2 === 1;
        const done = showIds ? MERGES.length : Math.floor(frame / 2);
        const words = STAGES[done];
        const next = highlighting ? MERGES[done] : null;
        return (
          <div className="mx-auto max-w-md">
            <ul className="flex flex-col gap-2">
              {words.map((word, w) => (
                <li key={w} className="flex flex-wrap gap-1 font-mono text-lg">
                  {word.pieces.map((piece, i) => {
                    const inPair =
                      next !== null &&
                      ((piece === next[0] && word.pieces[i + 1] === next[1]) ||
                        (piece === next[1] && word.pieces[i - 1] === next[0]));
                    const colors = tint(piece.length - 1);
                    return (
                      <motion.span
                        key={`${i}-${piece}`}
                        layout={!isStatic}
                        initial={isStatic ? false : { scale: 0.7 }}
                        animate={{ scale: inPair ? 1.12 : 1 }}
                        className={`inline-flex min-w-9 flex-col items-center rounded-md border-b-2 px-2 py-1 ${inPair ? "outline-2 outline-ink" : ""}`}
                        style={{ background: colors.light, borderColor: colors.dark }}
                      >
                        {piece}
                        {showIds && <span className="text-[11px] text-soft">{IDS.get(piece)}</span>}
                      </motion.span>
                    );
                  })}
                </li>
              ))}
            </ul>
            <ol className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-sm" aria-label="Merges so far">
              {MERGES.map(([left, right], i) => (
                <li key={i} className={i < done ? "" : "invisible"}>
                  {i + 1}. {left} + {right} → <strong>{left + right}</strong>
                </li>
              ))}
            </ol>
          </div>
        );
      }}
    </AnimFrame>
  );
}
