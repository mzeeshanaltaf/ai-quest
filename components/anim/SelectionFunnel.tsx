"use client";

import { motion } from "motion/react";
import { CircleCheck, Filter } from "lucide-react";
import AnimFrame from "./AnimFrame";

const FILTERS = ["Needs images", "Under 1 second", "Data stays in the EU", "Within budget"];

/** Each made-up model, and the first filter (index) it fails. Two fail none. */
const MODELS: [name: string, fails: number | null][] = [
  ["Model A", 0],
  ["Model B", 1],
  ["Model C", null],
  ["Model D", 2],
  ["Model E", 3],
  ["Model F", 0],
  ["Model G", null],
  ["Model H", 1],
];
const WINNER = "Model G";

/** All models, one frame per filter, the two finalists, then the evaluation. */
const FINALISTS = FILTERS.length + 1;
const FRAMES = FINALISTS + 2;

export default function SelectionFunnel() {
  return (
    <AnimFrame
      label="Eight models go into a funnel. Four requirements remove them one by one: needs images, under one second, data stays in the EU, within budget. Two finalists remain, and an evaluation picks Model G."
      caption="Hard requirements narrow the field first. Then your own test set, not a leaderboard, picks between the finalists."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3200 : f === 0 ? 1400 : 1100)}
    >
      {(frame, { isStatic }) => {
        const applied = Math.min(frame, FILTERS.length);
        const evaluating = frame >= FINALISTS;
        const picked = frame >= FRAMES - 1;
        return (
          <div className="mx-auto flex max-w-sm flex-col gap-3">
            <ol className="flex min-h-16 flex-wrap content-start justify-center gap-1.5">
              {FILTERS.slice(0, applied).map((filter) => (
                <motion.li
                  key={filter}
                  className="flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white"
                  initial={isStatic ? false : { opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Filter className="size-3" />
                  {filter}
                </motion.li>
              ))}
            </ol>

            <ul className="grid grid-cols-4 gap-2">
              {MODELS.map(([name, fails]) => {
                const out = fails !== null && fails < applied;
                const winner = picked && name === WINNER;
                return (
                  <motion.li
                    key={name}
                    className={`grid min-h-14 place-items-center rounded-control border-2 px-1 text-center text-xs font-semibold ${
                      winner ? "border-brand-dark bg-brand-light" : out ? "border-dashed border-line text-soft" : "border-advanced-dark bg-white"
                    }`}
                    initial={isStatic ? false : undefined}
                    animate={{ y: out ? 12 : 0, opacity: out ? 0.4 : 1, rotate: out ? (fails! % 2 ? 6 : -6) : 0 }}
                    transition={{ duration: isStatic ? 0 : 0.5 }}
                  >
                    <span>
                      {name}
                      {winner && <CircleCheck className="mx-auto mt-0.5 size-4 text-brand-ink" />}
                    </span>
                  </motion.li>
                );
              })}
            </ul>

            <p
              className={`rounded-control border-2 border-dashed border-ink px-3 py-2 text-center text-sm font-semibold ${evaluating ? "" : "invisible"}`}
            >
              {picked ? `Evaluate on your own examples → ${WINNER}` : "Evaluate the 2 finalists…"}
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
