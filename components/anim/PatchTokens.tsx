"use client";

import { motion } from "motion/react";
import AnimFrame from "./AnimFrame";

const COLUMNS = 4;
const ROWS = 3;
/** Revenue per quarter, as bar heights in percent. Q3 is the one asked about. */
const BARS: [label: string, value: string, height: number][] = [
  ["Q1", "2.9", 45],
  ["Q2", "3.4", 55],
  ["Q3", "4.2", 72],
  ["Q4", "3.8", 62],
];
const QUESTION = ["What", " was", " Q3", " revenue", "?"];
const ANSWER = ["Q3", " revenue", " was", " $4.2", "M", "."];

/** Whole chart, cut, one row of patches at a time, the question, then the answer. */
const QUESTION_FRAME = 2 + ROWS;
const FRAMES = QUESTION_FRAME + 1 + ANSWER.length + 1;

function Chart() {
  return (
    <span className="flex size-full items-end justify-around gap-2 bg-white px-2 pt-2">
      {BARS.map(([label, value, height]) => (
        <span key={label} className="flex h-full flex-1 flex-col items-center justify-end">
          <span className="text-[10px] leading-tight font-semibold">${value}M</span>
          <span className="w-full rounded-t-sm bg-advanced" style={{ height: `${height}%` }} />
          <span className="text-[10px] leading-tight text-soft">{label}</span>
        </span>
      ))}
    </span>
  );
}

/** One cell of the chart: the whole picture, shifted so only this cell shows. */
function Patch({ index }: { index: number }) {
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  return (
    <span className="relative block size-full overflow-hidden">
      <span
        className="absolute block"
        style={{ width: `${COLUMNS * 100}%`, height: `${ROWS * 100}%`, left: `${-column * 100}%`, top: `${-row * 100}%` }}
      >
        <Chart />
      </span>
    </span>
  );
}

export default function PatchTokens() {
  return (
    <AnimFrame
      label="A bar chart of quarterly revenue is cut into twelve patches. The patches join the tokens of the question “What was Q3 revenue?”, and the model answers that Q3 revenue was 4.2 million dollars."
      caption="An image is cut into patches, and each patch becomes input the model attends to next to your words. So a picture takes up context and costs tokens."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3000 : f === 0 ? 1600 : f < QUESTION_FRAME ? 800 : f === QUESTION_FRAME ? 1200 : 300)}
    >
      {(frame, { isStatic }) => {
        const cut = frame >= 1;
        const sentRows = Math.max(0, Math.min(ROWS, frame - 1));
        const asked = frame >= QUESTION_FRAME;
        const answered = Math.max(0, Math.min(ANSWER.length, frame - QUESTION_FRAME));
        return (
          <div className="mx-auto flex max-w-sm flex-col gap-3">
            <div className="mx-auto grid w-56 grid-cols-4 grid-rows-3" style={{ gap: cut ? 3 : 0, aspectRatio: "4 / 3" }}>
              {Array.from({ length: COLUMNS * ROWS }, (_, i) => (
                <span key={i} className={`${cut ? "border border-line-strong" : ""} ${Math.floor(i / COLUMNS) < sentRows ? "opacity-35" : ""}`}>
                  <Patch index={i} />
                </span>
              ))}
            </div>

            <div className="flex min-h-24 flex-wrap content-start items-center gap-1 rounded-control bg-mist p-2">
              {Array.from({ length: sentRows * COLUMNS }, (_, i) => (
                <motion.span
                  key={i}
                  className="block h-6 w-8 border border-line-strong"
                  initial={isStatic ? false : { opacity: 0, y: -40 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span className="block size-full overflow-hidden [zoom:0.57]">
                    <span className="block h-[42px] w-14">
                      <Patch index={i} />
                    </span>
                  </span>
                </motion.span>
              ))}
              {asked &&
                QUESTION.map((token, i) => (
                  <motion.span
                    key={token}
                    className="rounded border-b-2 border-advanced-dark bg-advanced-light px-1 font-mono text-xs whitespace-pre"
                    initial={isStatic ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: isStatic ? 0 : i * 0.1 }}
                  >
                    {token.trim()}
                  </motion.span>
                ))}
            </div>

            <p className="min-h-10 rounded-control bg-brand-light/40 px-3 py-2 font-mono text-[15px] whitespace-pre-wrap">
              {ANSWER.slice(0, answered).join("")}
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
