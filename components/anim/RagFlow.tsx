"use client";

import { motion } from "motion/react";
import { Database, FileText } from "lucide-react";
import { HELP_PAGES } from "@/data/topics/rag/corpus";
import { HELP_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";
import { search } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";
import AnimFrame from "./AnimFrame";

const QUESTION = questionById("return-window");
const HITS = search(embed(QUESTION.concepts), HELP_INDEX, { k: 3 });
const PICKED = new Set(HITS.map((h) => h.item.id));

/** A vector drawn as a small bar code: one bar per concept. */
function Bars({ vector }: { vector: readonly number[] }) {
  return (
    <span className="flex h-4 items-end gap-px">
      {vector.map((v, i) => (
        <span key={i} className="w-[3px] bg-ink" style={{ height: `${2 + v * 14}px` }} />
      ))}
    </span>
  );
}

const FRAMES = 8;

export default function RagFlow() {
  return (
    <AnimFrame
      label={`Two lanes. Ingestion, ahead of time: ${HELP_PAGES.length} help pages are split into ${HELP_INDEX.length} chunks, each chunk becomes a vector, and the vectors are stored in a database. Querying, for each question: "${QUESTION.text}" becomes a vector, the three closest chunks are retrieved, placed in the prompt beside the question, and the model answers: 30 days from delivery, citing source 1.`}
      caption="Ingestion runs ahead of time. Querying runs for every question."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1300)}
    >
      {(frame, { isStatic }) => {
        const enter = { initial: isStatic ? false : ({ opacity: 0, y: -8 } as const), animate: { opacity: 1, y: 0 } };
        return (
          <div className="flex flex-col gap-3">
            <div className="rounded-control border-2 border-dashed border-line-strong p-3">
              <p className="text-sm font-semibold">Ingestion</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {HELP_PAGES.map((doc) => (
                  <li key={doc.meta.doc_id} className="flex items-center gap-1 rounded bg-mist px-2 py-1 text-xs">
                    <FileText aria-hidden className="size-3.5" />
                    {doc.meta.title}
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex min-h-20 flex-wrap items-start gap-1.5">
                {frame >= 1 &&
                  HELP_INDEX.map((chunk, i) => (
                    <motion.div
                      key={chunk.id}
                      {...enter}
                      transition={{ delay: isStatic ? 0 : i * 0.03 }}
                      className={`flex flex-col items-center gap-1 rounded border px-1.5 py-1 ${
                        frame >= 4 && PICKED.has(chunk.id) ? "border-2 border-ink bg-intermediate-light" : "border-line-strong"
                      }`}
                    >
                      {frame >= 2 ? <Bars vector={chunk.vector} /> : <span className="h-4 w-8 rounded-sm bg-line-strong" />}
                    </motion.div>
                  ))}
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-soft">
                <Database aria-hidden className="size-3.5" />
                {frame >= 3 ? `${HELP_INDEX.length} chunks stored with their vectors` : frame >= 2 ? "Embedding each chunk" : "Splitting into chunks"}
              </p>
            </div>

            <div className="rounded-control border-2 border-ink p-3">
              <p className="text-sm font-semibold">Query</p>
              <div className="mt-2 flex min-h-8 flex-wrap items-center gap-2">
                <p className="rounded-control bg-intermediate-light/60 px-2 py-1 text-[15px] font-semibold">“{QUESTION.text}”</p>
                {frame >= 3 && (
                  <motion.span {...enter}>
                    <Bars vector={embed(QUESTION.concepts)} />
                  </motion.span>
                )}
              </div>
              <div className="mt-2 min-h-40">
                {frame >= 5 && (
                  <motion.ol {...enter} className="flex flex-col gap-1 rounded bg-mist p-2 font-mono text-xs">
                    {HITS.map((hit) => (
                      <li key={hit.item.id} className="truncate">
                        [{hit.rank}] {hit.item.text}
                      </li>
                    ))}
                    <li>Question: {QUESTION.text}</li>
                  </motion.ol>
                )}
                {frame >= 6 && (
                  <motion.p {...enter} className="mt-2 text-[15px] font-semibold">
                    {frame >= 7 ? "“You have 30 days from delivery. [1]”" : "“You have 30 days…”"}
                  </motion.p>
                )}
              </div>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
