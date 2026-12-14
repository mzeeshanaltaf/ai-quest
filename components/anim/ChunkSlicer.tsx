"use client";

import { motion } from "motion/react";
import { Scissors, TriangleAlert } from "lucide-react";
import { docById } from "@/data/topics/rag/corpus";
import { chunkDocument } from "@/lib/rag/chunk";
import type { Chunk } from "@/lib/rag/types";
import { TOKENIZER_LABEL } from "@/lib/tokenizer";
import AnimFrame from "./AnimFrame";

const DOC = docById("returns-policy");
const FIXED = chunkDocument(DOC, { strategy: "fixed", size: 40 }).slice(0, 3);
const SECTIONS = chunkDocument(DOC, { strategy: "sections", size: 120 });
const OVERLAP = chunkDocument(DOC, { strategy: "sentences", size: 45, overlap: 9 }).slice(0, 3);

/** A sentence that two neighbouring overlap chunks both hold. */
const SHARED = new Set(
  OVERLAP.flatMap((c, i) => c.sentenceIds.filter((id) => OVERLAP[i + 1]?.sentenceIds.includes(id))),
);

const STAGES: { title: string; chunks: Chunk[] | null }[] = [
  { title: "The returns page", chunks: null },
  { title: "Cut every 40 tokens", chunks: FIXED },
  { title: "Cut along the headings: one chunk per section", chunks: SECTIONS },
  { title: "With overlap: neighbouring chunks share a sentence", chunks: OVERLAP },
];

export default function ChunkSlicer() {
  return (
    <AnimFrame
      label={`The returns page is cut every 40 tokens. One cut falls inside the sentence "Returns are accepted within 30 days of delivery", leaving "within" in one chunk and "30 days" in the next, and both are flagged. Cut along its headings, each section is one whole chunk. With overlap, a sentence is shared by two neighbouring chunks. Token counts use the GPT-4o tokenizer.`}
      caption={`A cut can fall anywhere, unless you cut along the document's own structure. ${TOKENIZER_LABEL}.`}
      frames={STAGES.length}
      frameMs={(f) => (f === 0 ? 2200 : 4200)}
    >
      {(frame, { isStatic }) => {
        const { title, chunks } = STAGES[frame];
        return (
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Scissors aria-hidden className="size-4" />
              {title}
            </p>
            <div className="mt-2 flex min-h-80 flex-col gap-2">
              {chunks === null ? (
                <div className="rounded-control border border-line-strong p-3 text-[15px] leading-relaxed">
                  {DOC.sections.map((section) => (
                    <div key={section.heading} className="mb-2 last:mb-0">
                      <p className="font-semibold">{section.heading}</p>
                      <p>{section.sentences.map((s) => s.text).join(" ")}</p>
                    </div>
                  ))}
                </div>
              ) : (
                chunks.map((chunk, i) => (
                  <motion.div
                    key={`${frame}-${chunk.id}`}
                    initial={isStatic ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: isStatic ? 0 : i * 0.15 }}
                    className="rounded-control border border-line-strong px-3 py-2"
                  >
                    <p className="flex flex-wrap justify-between gap-x-3 text-xs text-soft">
                      <span>
                        Chunk {i + 1}
                        {frame === 2 && ` · ${chunk.section}`}
                      </span>
                      <span className="tabular-nums">{chunk.tokens} tokens</span>
                    </p>
                    <p className="text-[14px] leading-relaxed wrap-anywhere">
                      {chunk.parts.map((part, j) => (
                        <span key={j}>
                          {j > 0 && " "}
                          {part.whole ? (
                            <span className={frame === 3 && SHARED.has(part.sentenceId) ? "rounded bg-intermediate-light underline underline-offset-4" : ""}>
                              {part.text}
                            </span>
                          ) : (
                            <span className="rounded bg-[#ffe9e8]">
                              <TriangleAlert aria-label="Cut sentence:" className="mr-0.5 inline size-3.5 text-[#a5262f]" />
                              {part.text}
                            </span>
                          )}
                        </span>
                      ))}
                    </p>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
