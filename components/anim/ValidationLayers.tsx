"use client";

import { motion } from "motion/react";
import { RotateCcw, UserRound, X } from "lucide-react";
import AnimFrame from "./AnimFrame";
import { CAUGHT } from "./layersData";

const LAYERS = ["Parse", "Schema", "Values", "Safe to use"];

/** The frame in which each sieve catches its reply, and what happens to it first. */
const LANDS = [1, 2, 3, 6];
const THEN = ["retry 1 of 2", "retry 1 of 2", "retry 1 of 2", "to a person"];

/** Frame 4 is the order failing again, 5 sends it to a person. */
const AGAIN = 4;
const HUMAN = 5;
const FRAMES = 7;

export default function ValidationLayers() {
  return (
    <AnimFrame
      label="Model outputs drop through four stacked sieves: parse, schema, values and safe to use. Each sieve catches a different bad output. A caught output goes back to the model with its error. The order that does not exist fails twice and goes to a person."
      caption="Each layer catches what the ones above it can't. A retry is limited, then a person takes over."
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1700)}
    >
      {(frame, { isStatic }) => (
        <div className="mx-auto max-w-md">
          <ol className="flex flex-col gap-2">
            {LAYERS.map((layer, i) => {
              const caught = CAUGHT[i];
              const shown = frame >= LANDS[i];
              const isOrder = i === 2;
              const note = isOrder && frame >= HUMAN ? "to a person" : isOrder && frame >= AGAIN ? "retry 2 of 2" : THEN[i];
              return (
                <li key={layer} className="rounded-control border-2 border-dashed border-line-strong px-3 py-1.5">
                  <p className="text-sm font-semibold">
                    {i + 1}. {layer}
                  </p>
                  <div className="min-h-16">
                    {shown && (
                      <motion.div initial={isStatic ? false : { opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
                        <p className="font-mono text-[13px] break-words">{caught.shown}</p>
                        <p className="flex flex-wrap items-center gap-x-3 text-sm">
                          <span className="flex items-center gap-1 font-semibold text-[#a5262f]">
                            <X aria-hidden className="size-4" />
                            {isOrder && frame === AGAIN ? "Still no such order" : caught.why}
                          </span>
                          <span className="flex items-center gap-1 text-soft">
                            {note === "to a person" ? <UserRound aria-hidden className="size-4" /> : <RotateCcw aria-hidden className="size-4" />}
                            {note}
                          </span>
                        </p>
                      </motion.div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          <p
            className={`mt-2 flex items-center justify-center gap-2 rounded-control border-2 border-ink px-3 py-2 font-semibold ${frame >= HUMAN ? "bg-intermediate-light/50" : ""}`}
          >
            <UserRound aria-hidden className="size-4" />
            Human queue: {frame >= FRAMES - 1 ? 2 : frame >= HUMAN ? 1 : 0}
          </p>
        </div>
      )}
    </AnimFrame>
  );
}
