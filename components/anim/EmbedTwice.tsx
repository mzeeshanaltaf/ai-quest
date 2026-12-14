"use client";

import { motion } from "motion/react";
import { HELP_INDEX, STAFF_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";
import { search } from "@/lib/rag/search";
import { asOtherModel, CONCEPTS, embed, type Concept } from "@/lib/rag/toyEmbed";
import AnimFrame from "./AnimFrame";

const QUESTION = questionById("return-window");

/** Where each concept sits on the flat map. A real embedding has far more than two dimensions. */
const ANCHORS: Record<Concept, [number, number]> = {
  returns: [70, 50],
  shipping: [250, 45],
  tents: [255, 165],
  boots: [170, 185],
  money: [105, 90],
  systems: [180, 40],
  staff: [50, 165],
  outdoors: [190, 140],
  care: [215, 185],
  time: [135, 40],
};

/** The centre of a vector's concepts, weighted by their squares so the strongest wins. */
function spot(vector: readonly number[]): [number, number] {
  const total = vector.reduce((sum, v) => sum + v * v, 0);
  const at = (axis: 0 | 1) => vector.reduce((sum, v, i) => sum + v * v * ANCHORS[CONCEPTS[i]][axis], 0) / total;
  return [at(0), at(1)];
}

const CHUNKS = [...new Map([...HELP_INDEX, ...STAFF_INDEX].map((c) => [c.id, c])).values()];
const NEAREST = new Set(search(embed(QUESTION.concepts), CHUNKS, { k: 2 }).map((h) => h.item.id));
const HERE = spot(embed(QUESTION.concepts));
const LOST = spot(asOtherModel(embed(QUESTION.concepts)));

const CLUSTERS = [
  { label: "returns", at: [62, 26] },
  { label: "shipping", at: [262, 22] },
  { label: "tents", at: [266, 200] },
  { label: "boots", at: [170, 214] },
  { label: "staff", at: [30, 196] },
];

const FRAMES = 6;

export default function EmbedTwice() {
  return (
    <AnimFrame
      label={`Chunks pass through embedding model A and land as dots on a map, grouped by meaning: returns, shipping, tents, staff rules. The question "${QUESTION.text}" passes through the same model and lands beside the returns chunks, which light up. Passed through model B instead, the same question lands somewhere meaningless: a different space.`}
      caption="The same model places chunks and questions. Another model's map is a different map."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1600)}
    >
      {(frame, { isStatic }) => {
        const model = frame >= 4 ? "Embedding model B" : "Embedding model A";
        const at = frame >= 4 ? LOST : HERE;
        return (
          <div className="mx-auto max-w-md">
            <p className="mx-auto w-fit rounded-control border-2 border-ink bg-intermediate-light/60 px-3 py-1 text-sm font-semibold">{model}</p>
            <p className="mt-1 min-h-11 text-center text-[15px]">
              {frame === 0 ? "Every chunk goes through the model once, ahead of time." : frame >= 2 ? `“${QUESTION.text}”` : "Chunks land near others that mean the same."}
            </p>
            <svg viewBox="0 0 320 220" className="w-full rounded-control border border-line bg-white">
              {frame >= 1 &&
                CLUSTERS.map((c) => (
                  <text key={c.label} x={c.at[0]} y={c.at[1]} textAnchor="middle" className="fill-soft text-[11px]">
                    {c.label}
                  </text>
                ))}
              {CHUNKS.map((chunk, i) => {
                const [x, y] = spot(chunk.vector);
                const lit = frame === 3 && NEAREST.has(chunk.id);
                return (
                  <motion.circle
                    key={chunk.id}
                    cx={x}
                    cy={y}
                    r={lit ? 7 : 4}
                    className={lit ? "fill-intermediate-dark stroke-ink" : "fill-line-strong stroke-soft"}
                    strokeWidth={lit ? 2 : 1}
                    initial={isStatic ? false : { opacity: 0 }}
                    animate={{ opacity: frame >= 1 ? 1 : 0 }}
                    transition={{ delay: isStatic || frame !== 1 ? 0 : i * 0.04 }}
                  />
                );
              })}
              {frame >= 2 && (
                <motion.g initial={isStatic ? false : { x: HERE[0], y: HERE[1], opacity: 0 }} animate={{ x: at[0], y: at[1], opacity: 1 }}>
                  <path d="M0,-9 L9,7 L-9,7 Z" className="fill-ink" />
                </motion.g>
              )}
            </svg>
            <p className="mt-2 min-h-11 text-center text-sm font-semibold">
              {frame === 3 ? "The closest chunks are retrieved." : frame >= 4 ? "Different space: these positions can't be compared." : ""}
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
