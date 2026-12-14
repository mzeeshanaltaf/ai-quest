"use client";

import { motion } from "motion/react";
import { Check, Clock, Languages, Lock } from "lucide-react";
import type { Chunk } from "@/lib/rag/types";
import AnimFrame from "./AnimFrame";
import { K, POST, PRE, QUESTION, UNFILTERED } from "./filterFunnelData";

/** Why the filter drops a chunk, with the icon that says so. */
function reason({ meta }: Chunk) {
  if (meta.access !== "public") return { Icon: Lock, text: `${meta.access} only` };
  if (meta.status !== "current") return { Icon: Clock, text: "archived" };
  if (meta.language !== "en") return { Icon: Languages, text: meta.language };
  return null;
}

function Row({ chunk, checked }: { chunk: Chunk; checked: boolean }) {
  const dropped = checked ? reason(chunk) : null;
  const Icon = dropped?.Icon ?? Check;
  return (
    <p className="flex items-start gap-1.5 text-[13px] leading-snug">
      <Icon aria-hidden className={`mt-0.5 size-3.5 shrink-0 ${dropped ? "text-[#a5262f]" : checked ? "text-brand-ink" : "text-transparent"}`} />
      <span className="min-w-0 flex-1">
        <span className={dropped ? "text-soft line-through" : ""}>
          {chunk.meta.title} · {chunk.section}
        </span>
        {dropped && <span className="ml-1 font-semibold">({dropped.text})</span>}
      </span>
    </p>
  );
}

/** Frames: the question, the top results, the post filter, the pre filter's gate, its results. */
const FRAMES = 5;

export default function FilterFunnel() {
  return (
    <AnimFrame
      label={`A customer asks "${QUESTION}". Filtering after the search: the top ${K} come back, then the archived, managers-only and German ones are struck out, leaving ${POST.length}. Filtering before the search: only public, current, English chunks enter it, and ${PRE.length} usable results come back.`}
      caption="Filter before ranking, so the wrong chunks never take a place."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 4500 : f === 2 ? 3200 : 1900)}
    >
      {(frame, { isStatic }) => {
        const appear = { initial: isStatic ? false : ({ opacity: 0 } as const), animate: { opacity: 1 } };
        return (
          <div className="flex flex-col gap-3">
            <p className="mx-auto rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">
              “{QUESTION}”
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-control border-2 border-line-strong p-3">
                <p className="text-sm font-semibold">Post-filtering: search, then drop</p>
                <div className="mt-2 flex min-h-44 flex-col gap-1.5">
                  {frame >= 1 &&
                    UNFILTERED.map((hit) => (
                      <motion.div key={hit.item.id} {...appear}>
                        <Row chunk={hit.item} checked={frame >= 2} />
                      </motion.div>
                    ))}
                </div>
                <p className="mt-2 min-h-5 text-sm font-semibold">{frame >= 2 && `${POST.length} of ${K} left`}</p>
              </div>
              <div className="rounded-control border-2 border-line-strong p-3">
                <p className="text-sm font-semibold">Pre-filtering: drop, then search</p>
                <p className="mt-1 min-h-9 rounded bg-mist px-2 py-1 font-mono text-xs">
                  {frame >= 3 ? "access = public, status = current, language = en" : ""}
                </p>
                <div className="mt-2 flex min-h-32 flex-col gap-1.5">
                  {frame >= 4 &&
                    PRE.map((hit) => (
                      <motion.div key={hit.item.id} {...appear}>
                        <Row chunk={hit.item} checked />
                      </motion.div>
                    ))}
                </div>
                <p className="mt-2 min-h-5 text-sm font-semibold">{frame >= 4 && `${PRE.length} of ${K} usable`}</p>
              </div>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
