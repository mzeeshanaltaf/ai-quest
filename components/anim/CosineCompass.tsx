"use client";

import { motion } from "motion/react";
import { HELP_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";
import { search } from "@/lib/rag/search";
import { embed, TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import AnimFrame from "./AnimFrame";

const K = 3;
const THRESHOLD = 0.7;
const RUNS = [questionById("return-window"), questionById("kayaks")].map((question) => ({
  question,
  hits: search(embed(question.concepts), HELP_INDEX, { k: 4 }),
}));

const CENTRE = { x: 120, y: 112 };
const LENGTH = 90;

/** The end of an arrow `degrees` away from the question's, which points straight up. */
const tip = (degrees: number, length = LENGTH) => ({
  x: CENTRE.x + Math.sin((degrees * Math.PI) / 180) * length,
  y: CENTRE.y - Math.cos((degrees * Math.PI) / 180) * length,
});

/** An arc from the question's arrow round to `degrees`. */
const arc = (degrees: number, radius: number) => {
  const from = tip(0, radius);
  const to = tip(degrees, radius);
  return `M${from.x},${from.y} A${radius},${radius} 0 0 ${degrees < 0 ? 0 : 1} ${to.x},${to.y}`;
};

/** The angle a cosine similarity stands for, alternating sides so arrows don't overlap. */
const angle = (score: number, i: number) => ((Math.acos(Math.min(1, score)) * 180) / Math.PI) * (i % 2 ? -1 : 1);

/** Frames: the question, then one hit per frame, the cut, the second question, its hits, the threshold. */
const FRAMES = 10;

export default function CosineCompass() {
  return (
    <AnimFrame
      label={`A question arrow with chunk arrows around it: the smaller the angle, the higher the cosine similarity. For "${RUNS[0].question.text}" the closest chunk scores ${RUNS[0].hits[0].score.toFixed(2)}, and a line keeps the top ${K}. For "${RUNS[1].question.text}", which nothing answers, the best score is only ${RUNS[1].hits[0].score.toFixed(2)}: a threshold of ${THRESHOLD} lets nothing through.`}
      caption="Rank by angle, keep the top k, and refuse what scores too low."
      illustrative
      frames={FRAMES}
      staticFrame={4}
      frameMs={(f) => (f === 4 || f === FRAMES - 1 ? 3500 : 1100)}
    >
      {(frame, { isStatic }) => {
        const second = frame >= 5;
        const { question, hits } = RUNS[second ? 1 : 0];
        const shownCount = Math.min(4, second ? frame - 5 : frame);
        const cut = !second && frame >= 4;
        const threshold = second && frame >= FRAMES - 1;
        const passes = (score: number, i: number) => (threshold ? score >= THRESHOLD : !cut || i < K);
        return (
          <div>
            <p className="min-h-11 text-center text-[15px] font-semibold">“{question.text}”</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <svg viewBox="0 0 240 160" className="mx-auto w-full max-w-72">
                <line x1={CENTRE.x} y1={CENTRE.y} x2={tip(0).x} y2={tip(0).y} className="stroke-ink" strokeWidth={4} strokeLinecap="round" />
                <text x={CENTRE.x} y={14} textAnchor="middle" className="fill-ink text-[11px] font-semibold">
                  question
                </text>
                {/* The newest arrow's angle: what the score is measuring. */}
                {shownCount > 0 && (
                  <path d={arc(angle(hits[shownCount - 1].score, shownCount - 1), 32)} fill="none" className="stroke-ink" strokeWidth={2} />
                )}
                {hits.slice(0, shownCount).map((hit, i) => {
                  const end = tip(angle(hit.score, i));
                  // Later labels sit further out, so two arrows at nearly the same angle stay readable.
                  const label = tip(angle(hit.score, i), LENGTH + (i < 2 ? 10 : 26));
                  const on = passes(hit.score, i);
                  return (
                    <motion.g key={`${second}-${hit.item.id}`} initial={isStatic ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
                      <line
                        x1={CENTRE.x}
                        y1={CENTRE.y}
                        x2={end.x}
                        y2={end.y}
                        className={on ? "stroke-intermediate-dark" : "stroke-line-strong"}
                        strokeDasharray={on ? undefined : "5 4"}
                        strokeWidth={3}
                        strokeLinecap="round"
                      />
                      <text x={label.x} y={label.y} textAnchor="middle" className="fill-ink text-[11px] font-semibold">
                        {i + 1}
                      </text>
                    </motion.g>
                  );
                })}
              </svg>
              <ol className="flex min-h-48 flex-col gap-1">
                {hits.slice(0, shownCount).map((hit, i) => (
                  <li key={`${second}-${hit.item.id}`}>
                    {cut && i === K && <p className="mb-1 border-t-2 border-ink text-center text-xs font-semibold">k = {K}</p>}
                    <p className={`flex items-baseline gap-2 text-[14px] ${passes(hit.score, i) ? "" : "text-soft line-through"}`}>
                      <span className="font-mono">{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate">{hit.item.section}</span>
                      <span className="tabular-nums">{hit.score.toFixed(2)}</span>
                    </p>
                  </li>
                ))}
                {threshold && <li className="mt-1 text-sm font-semibold">Threshold {THRESHOLD}: nothing passes.</li>}
              </ol>
            </div>
            <p className="mt-1 text-xs text-soft">{TOY_EMBEDDING_LABEL}</p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
