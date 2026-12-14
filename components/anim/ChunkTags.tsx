"use client";

import { motion } from "motion/react";
import { Link2, Lock, RefreshCw, Tag } from "lucide-react";
import { docById } from "@/data/topics/rag/corpus";
import { SECTIONS } from "@/data/topics/rag/indexes";
import { chunkDocument } from "@/lib/rag/chunk";
import AnimFrame from "./AnimFrame";

/** A staff PDF, so that citing a page and filtering by access both have something to show. */
const DOC = docById("expense-policy");
const CHUNKS = chunkDocument(DOC, SECTIONS);
const CHUNK = CHUNKS[1];

const TAGS = [
  `title: ${DOC.meta.title}`,
  `page: ${CHUNK.page}`,
  `updated_at: ${DOC.meta.updated_at}`,
  `status: ${DOC.meta.status}`,
  `access: ${DOC.meta.access}`,
];

/** Frames: the bare chunk, one per tag, then one per lane. */
const FRAMES = 1 + TAGS.length + 3;

export default function ChunkTags() {
  return (
    <AnimFrame
      label={`A chunk of the ${DOC.meta.title} receives tags: title, page, updated_at, status and access. Then each is used. Cite: a "${DOC.meta.title}, page ${CHUNK.page}" link appears under an answer. Filter: access staff hides the chunk from a customer's search. Update: the document ID finds all ${CHUNKS.length} chunks of the policy when a new version arrives.`}
      caption="Metadata cites, filters and keeps the index up to date."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f <= TAGS.length ? 1000 : f === FRAMES - 1 ? 3600 : 2600)}
    >
      {(frame, { isStatic }) => {
        const tags = Math.min(frame, TAGS.length);
        const lane = frame - TAGS.length;
        /** Everything is laid out from the start and only fades in, so the figure never changes height. */
        const shown = (on: boolean) => ({
          initial: false,
          animate: { opacity: on ? 1 : 0, y: on || isStatic ? 0 : 6 },
        });
        const box = (on: boolean) => `rounded-control border-2 p-3 ${on ? "border-ink" : "border-dashed border-line-strong"}`;
        return (
          <div className="flex flex-col gap-3">
            <div className="rounded-control border-2 border-ink bg-intermediate-light/40 p-3">
              <p className="text-[14px]">“{CHUNK.text}”</p>
              <ul className="mt-2 flex flex-wrap content-start gap-1.5">
                {TAGS.map((tag, i) => (
                  <motion.li key={tag} {...shown(i < tags)} className="flex items-center gap-1 rounded-full border border-line-strong bg-white px-2 py-0.5 font-mono text-xs">
                    <Tag aria-hidden className="size-3" />
                    {tag}
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className={box(lane >= 1)}>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Link2 aria-hidden className="size-4" />
                Cite
              </p>
              <motion.div className="text-[14px]" {...shown(lane >= 1)}>
                <p>
                  “Claims over $25 need a receipt.”{" "}
                  <span className="underline decoration-brand-dark underline-offset-4">
                    {DOC.meta.title}, p. {CHUNK.page}
                  </span>
                </p>
              </motion.div>
            </div>

            <div className={box(lane >= 2)}>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Lock aria-hidden className="size-4" />
                Filter
              </p>
              <motion.div className="text-[14px]" {...shown(lane >= 2)}>
                <p>
                  A customer searches: <span className="font-mono text-xs text-soft line-through">{CHUNK.id}</span> is left out,
                  because access is staff.
                </p>
              </motion.div>
            </div>

            <div className={box(lane >= 3)}>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <RefreshCw aria-hidden className="size-4" />
                Update
              </p>
              <motion.div className="text-[14px]" {...shown(lane >= 3)}>
                  <p>A new version arrives. Find every chunk with doc_id = {DOC.meta.doc_id}:</p>
                  <p className="mt-1 flex flex-wrap gap-1.5 font-mono text-xs">
                    {CHUNKS.map((chunk) => (
                      <span key={chunk.id} className="rounded bg-mist px-1.5 py-0.5">
                        {chunk.id}
                      </span>
                    ))}
                  </p>
              </motion.div>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
