"use client";

import { motion } from "motion/react";
import { Database, Search } from "lucide-react";
import type { Chunk } from "@/lib/rag/types";
import AnimFrame from "./AnimFrame";
import { HITS, MANUAL, OTHERS, QUESTION, ROWS } from "./vectorRecordData";

/** A vector drawn as a small bar code: one bar per concept. */
function Bars({ vector }: { vector: readonly number[] }) {
  return (
    <span className="flex h-3.5 shrink-0 items-end gap-px">
      {vector.map((v, i) => (
        <span key={i} className="w-[3px] bg-ink" style={{ height: `${2 + v * 12}px` }} />
      ))}
    </span>
  );
}

const RECORD = MANUAL[0];

const PARTS = [
  { label: "id", value: <code className="font-mono">{RECORD.id}</code> },
  { label: "vector", value: <Bars vector={RECORD.vector} /> },
  { label: "text", value: <span className="line-clamp-2">{RECORD.text}</span> },
  { label: "metadata", value: `access: ${RECORD.meta.access} · status: ${RECORD.meta.status} · page: ${RECORD.page}` },
];

function TableRow({ chunk, tag, struck = false, rank }: { chunk: Chunk; tag?: string; struck?: boolean; rank?: number }) {
  return (
    <p className={`flex items-center gap-2 rounded border px-2 py-1 text-xs ${rank ? "border-2 border-ink bg-intermediate-light" : "border-line"}`}>
      <Bars vector={chunk.vector} />
      <span className={`min-w-0 flex-1 truncate font-mono ${struck ? "text-soft line-through" : ""}`}>{chunk.id}</span>
      {tag && <span className="shrink-0 font-semibold">{tag}</span>}
      {rank !== undefined && <span className="shrink-0 font-semibold">#{rank}</span>}
    </p>
  );
}

const TITLES = [
  "One record: ID, vector, text, metadata",
  "Upsert: new records are added",
  "A new manual arrives: the old rows go",
  "…and the new ones take their place",
  "Query: a vector, a filter and k",
];
/** Frames: four for the record's parts, then the operations. */
const FRAMES = PARTS.length + TITLES.length - 1;

export default function VectorRecord() {
  return (
    <AnimFrame
      label={`A record is assembled from an ID, a vector, the chunk's text and metadata, and filed in a table. Upsert adds rows. When the tent manual changes, its ${MANUAL.length} old rows are struck out and ${MANUAL.length} new ones take their place. A query for "${QUESTION.text}" with access = public lights up ${HITS.length} rows in rank order.`}
      caption="Keep the table in step with the documents, and filter as you search."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f < PARTS.length - 1 ? 1000 : f === FRAMES - 1 ? 4000 : 2400)}
    >
      {(frame, { isStatic }) => {
        /** 0 while the record is being built. */
        const stage = Math.max(0, frame - PARTS.length + 1);
        const appear = { initial: isStatic ? false : ({ opacity: 0, x: -10 } as const), animate: { opacity: 1, x: 0 } };
        return (
          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold">
              {stage === TITLES.length - 1 ? <Search aria-hidden className="size-4" /> : <Database aria-hidden className="size-4" />}
              {TITLES[stage]}
            </p>
            {stage === 0 ? (
              <dl className="flex min-h-80 flex-col gap-2 rounded-control border-2 border-ink p-3">
                {PARTS.slice(0, isStatic ? PARTS.length : frame + 1).map((part) => (
                  <motion.div key={part.label} {...appear} className="flex gap-3 text-sm">
                    <dt className="w-20 shrink-0 text-soft">{part.label}</dt>
                    <dd className="min-w-0 flex-1">{part.value}</dd>
                  </motion.div>
                ))}
              </dl>
            ) : (
              <div className="flex min-h-80 flex-col gap-1.5">
                {stage === 4 && (
                  <p className="rounded-control bg-mist px-2 py-1 text-[13px]">
                    “{QUESTION.text}” <span className="font-mono">access = public, k = {HITS.length}</span>
                  </p>
                )}
                {OTHERS.map((chunk) => (
                  <TableRow key={chunk.id} chunk={chunk} rank={stage === 4 ? HITS.find((h) => h.item.id === chunk.id)?.rank : undefined} />
                ))}
                {(stage === 1 || stage >= 4 || stage === 2) &&
                  MANUAL.map((chunk) => (
                    <motion.div key={`${stage}-${chunk.id}`} {...appear}>
                      <TableRow
                        chunk={chunk}
                        tag={stage === 1 ? "added" : stage === 2 ? "old, deleted" : undefined}
                        struck={stage === 2}
                        rank={stage === 4 ? HITS.find((h) => h.item.id === chunk.id)?.rank : undefined}
                      />
                    </motion.div>
                  ))}
                {stage === 3 &&
                  MANUAL.map((chunk) => (
                    <motion.div key={`new-${chunk.id}`} {...appear}>
                      <TableRow chunk={chunk} tag="new version" />
                    </motion.div>
                  ))}
                <p className="text-xs text-soft">{stage === 4 ? "The filter is part of the search, not a step after it." : `${ROWS.length} records`}</p>
              </div>
            )}
          </div>
        );
      }}
    </AnimFrame>
  );
}
