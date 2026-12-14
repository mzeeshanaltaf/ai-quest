"use client";

import { motion } from "motion/react";
import { KeyRound } from "lucide-react";
import type { Hit } from "@/lib/rag/search";
import type { Chunk } from "@/lib/rag/types";
import { RRF_CONSTANT } from "@/lib/rag/fusion";
import AnimFrame from "./AnimFrame";
import { ANSWER_ID, KEYWORD, MERGED, PARTS, QUESTION, VECTOR } from "./mergeData";

const holds = (chunk: Chunk) => chunk.sentenceIds.includes(ANSWER_ID);

function List({ title, hits, shown, digits, isStatic }: { title: string; hits: Hit<Chunk>[]; shown: boolean; digits: number; isStatic: boolean }) {
  return (
    <div className="min-w-0 rounded-control border-2 border-line-strong p-2.5">
      <p className="text-sm font-semibold">{title}</p>
      {/* Laid out from the first frame and faded in, so the picture doesn't change height. */}
      <motion.ol className="mt-1 flex flex-col gap-1" initial={isStatic ? false : { opacity: 0 }} animate={{ opacity: shown ? 1 : 0 }}>
        {hits.map((hit) => (
          <li key={hit.item.id} className={`flex items-start gap-1.5 text-[13px] leading-snug ${holds(hit.item) ? "font-semibold" : ""}`}>
            <span className="font-mono">#{hit.rank}</span>
            <span className="min-w-0 flex-1">
              {holds(hit.item) && <KeyRound className="mr-1 inline size-3 text-brand-ink" />}
              {hit.item.section}
            </span>
            <span className="tabular-nums text-soft">{hit.score.toFixed(digits)}</span>
          </li>
        ))}
      </motion.ol>
    </div>
  );
}

/** Frames: the question, the keyword list, the vector list, the winner's sum, the merged list. */
const FRAMES = 5;

export default function TwoListsMerge() {
  return (
    <AnimFrame
      label={`"${QUESTION}" searched two ways. Keyword search puts the E-504 chunk first. Vector search puts general checkout problems first. Reciprocal Rank Fusion adds each chunk's shares from both lists, and the E-504 chunk comes out first.`}
      caption="Each list adds 1 / (60 + rank). Being near the top of both beats being first in one."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 4500 : f === 3 ? 3400 : 1900)}
    >
      {(frame, { isStatic }) => {
        const show = (from: number) => ({ initial: isStatic ? false : ({ opacity: 0 } as const), animate: { opacity: frame >= from ? 1 : 0 } });
        return (
          <div className="flex flex-col gap-3">
            <p className="mx-auto rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">
              “{QUESTION}”
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <List title="Keyword (BM25)" hits={KEYWORD} shown={frame >= 1} digits={2} isStatic={isStatic} />
              <List title="Vector (cosine)" hits={VECTOR} shown={frame >= 2} digits={2} isStatic={isStatic} />
            </div>
            <motion.p className="rounded-control bg-mist px-3 py-2 text-center font-mono text-[13px]" {...show(3)}>
              {PARTS.map((p) => `1/(${RRF_CONSTANT}+${p.rank})`).join(" + ")} ={" "}
              {PARTS.reduce((sum, p) => sum + p.adds, 0).toFixed(4)}
            </motion.p>
            <List title="Merged (RRF)" hits={MERGED} shown={frame >= 4} digits={4} isStatic={isStatic} />
          </div>
        );
      }}
    </AnimFrame>
  );
}
