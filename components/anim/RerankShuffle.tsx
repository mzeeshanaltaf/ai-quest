"use client";

import { motion } from "motion/react";
import { ScanSearch, Send } from "lucide-react";
import AnimFrame from "./AnimFrame";
import { CANDIDATES, FIRST_ENDS_AT, KEEP, QUESTION, RERANKED } from "./shuffleData";

/** Frames: the candidates, the reranker reading half, then all, the new order, the top three sent. */
const FRAMES = 5;

export default function RerankShuffle() {
  return (
    <AnimFrame
      label={`Ten candidate chunks for "${QUESTION}" in the order hybrid search gave. A reranker reads each one beside the question and scores it. In the new order the first candidate drops to number ${FIRST_ENDS_AT}, and only the top ${KEEP} go to the prompt.`}
      caption="A reranker reads the question and each chunk together, then only the best few go on."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 4500 : f === 3 ? 3000 : 1600)}
    >
      {(frame) => {
        const scored = frame >= 2 ? CANDIDATES.length : frame === 1 ? Math.ceil(CANDIDATES.length / 2) : 0;
        const sorted = frame >= 3;
        const rows = sorted
          ? RERANKED.map((h) => ({ item: h.item, rank: h.rank, score: h.score, scored: true }))
          : CANDIDATES.map((h, i) => ({
              item: h.item,
              rank: h.rank,
              score: RERANKED.find((r) => r.item.id === h.item.id)!.score,
              scored: i < scored,
            }));
        return (
          <div className="flex flex-col gap-2">
            <p className="mx-auto rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">
              “{QUESTION}”
            </p>
            <p className="flex min-h-5 items-center justify-center gap-1.5 text-sm font-semibold">
              <ScanSearch className="size-4" />
              {frame === 0 ? "10 candidates from a hybrid search by a staff member" : sorted ? "Reranked" : "Reading each one with the question…"}
            </p>
            <ol className="flex flex-col gap-1">
              {rows.map((row) => {
                const sent = frame >= 4 && row.rank <= KEEP;
                return (
                  <motion.li
                    layout
                    key={row.item.id}
                    transition={{ duration: 0.6 }}
                    className={`flex items-center gap-2 rounded-control border px-2 py-1 text-[13px] leading-snug ${sent ? "border-2 border-brand-dark bg-brand-light/50 font-semibold" : "border-line"}`}
                  >
                    <span className="w-7 shrink-0 font-mono">#{row.rank}</span>
                    <span className="min-w-0 flex-1 truncate">
                      {row.item.section}
                      <span className="text-soft"> · {row.item.meta.title}</span>
                    </span>
                    {sent && <Send className="size-3.5 shrink-0 text-brand-ink" />}
                    <span className="w-9 shrink-0 text-right tabular-nums">{row.scored ? row.score.toFixed(2) : "…"}</span>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        );
      }}
    </AnimFrame>
  );
}
