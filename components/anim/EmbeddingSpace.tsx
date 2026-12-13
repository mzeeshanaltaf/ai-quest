"use client";

import { motion } from "motion/react";
import { tint } from "@/lib/palette";
import AnimFrame from "./AnimFrame";

interface Word {
  text: string;
  group: number;
  /** Where it starts, then where it belongs (percent). */
  from: [number, number];
  to: [number, number];
}

const WORDS: Word[] = [
  { text: "dog", group: 0, from: [62, 70], to: [14, 16] },
  { text: "cat", group: 0, from: [20, 45], to: [30, 24] },
  { text: "rabbit", group: 0, from: [85, 30], to: [16, 34] },
  { text: "apple", group: 1, from: [15, 80], to: [68, 14] },
  { text: "banana", group: 1, from: [48, 12], to: [86, 24] },
  { text: "pear", group: 1, from: [30, 20], to: [72, 34] },
  { text: "car", group: 2, from: [75, 50], to: [16, 68] },
  { text: "bus", group: 2, from: [40, 82], to: [30, 82] },
  { text: "train", group: 2, from: [55, 32], to: [12, 88] },
  { text: "Python", group: 3, from: [12, 14], to: [68, 70] },
  { text: "Java", group: 3, from: [88, 85], to: [86, 78] },
  { text: "Rust", group: 3, from: [50, 55], to: [70, 88] },
];

const QUERY: [number, number] = [34, 12];
/** The three nearest to the query, with made-up similarity scores. */
const NEIGHBOURS: [word: string, score: number][] = [
  ["cat", 0.87],
  ["dog", 0.71],
  ["rabbit", 0.62],
];

/** Scattered, then clustered, then the query drops in, then its neighbours light up one by one. */
const FRAMES = 3 + NEIGHBOURS.length;

export default function EmbeddingSpace() {
  return (
    <AnimFrame
      label="Word cards drift into groups of animals, fruit, vehicles and programming languages. The query kitten lands among the animals, and its nearest neighbours are cat, dog and rabbit."
      caption="An embedding model places text by meaning. To search, embed the query and take whatever lies nearest."
      illustrative
      frames={FRAMES}
      frameMs={(f) => [1200, 1600, 900, 700, 700, 2800][f]}
    >
      {(frame, { isStatic }) => {
        const clustered = frame >= 1;
        const lit = NEIGHBOURS.slice(0, Math.max(0, frame - 2));
        return (
          <div className="mx-auto max-w-md">
            <div className="relative aspect-square w-full rounded-control bg-mist">
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
                {lit.map(([text]) => {
                  const [x, y] = WORDS.find((w) => w.text === text)!.to;
                  return <line key={text} x1={QUERY[0]} y1={QUERY[1]} x2={x} y2={y} className="stroke-ink" strokeWidth="0.6" strokeDasharray="2 1.5" />;
                })}
              </svg>
              {WORDS.map((word) => {
                const [x, y] = clustered ? word.to : word.from;
                const score = lit.find(([text]) => text === word.text)?.[1];
                const colors = tint(word.group);
                return (
                  <motion.span
                    key={word.text}
                    className="absolute"
                    initial={isStatic ? false : undefined}
                    animate={{ left: `${x}%`, top: `${y}%` }}
                    transition={{ duration: isStatic ? 0 : 1 }}
                  >
                    <span
                      className={`block -translate-x-1/2 -translate-y-1/2 rounded-md border-b-2 px-1.5 text-center text-xs whitespace-nowrap sm:text-sm ${score ? "outline-2 outline-ink" : ""}`}
                      style={{ background: colors.light, borderColor: colors.dark }}
                    >
                      {word.text}
                      {score && <span className="ml-1 font-semibold tabular-nums">{score.toFixed(2)}</span>}
                    </span>
                  </motion.span>
                );
              })}
              {frame >= 2 && (
                <motion.span
                  className="absolute"
                  style={{ left: `${QUERY[0]}%`, top: `${QUERY[1]}%` }}
                  initial={isStatic ? false : { opacity: 0, y: -30 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span className="block -translate-x-1/2 -translate-y-1/2 rounded-md bg-ink px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-white sm:text-sm">
                    kitten?
                  </span>
                </motion.span>
              )}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
