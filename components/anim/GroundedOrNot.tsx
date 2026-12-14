"use client";

import { motion } from "motion/react";
import { Check, CircleHelp, X } from "lucide-react";
import { HELP_INDEX } from "@/data/topics/rag/indexes";
import { NOT_FOUND, questionById } from "@/data/topics/rag/questions";
import { search } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";
import AnimFrame from "./AnimFrame";

const QUESTION = questionById("return-window");
const [BEST] = search(embed(QUESTION.concepts), HELP_INDEX, { k: 1 });
const [SHIPPING] = search(
  embed(QUESTION.concepts),
  HELP_INDEX.filter((c) => c.meta.doc_id === "shipping-policy"),
  { k: 1 },
);

const PANELS = [
  { title: "No sources", source: null, answer: "You have 60 days to return it.", mark: "bad", note: "Confident, and not from Acme's policy." },
  { title: "With the returns chunk", source: BEST.item.text, answer: "You have 30 days from delivery. [1]", mark: "good", note: "From the source, and cited." },
  { title: "With only a shipping chunk", source: SHIPPING.item.text, answer: NOT_FOUND, mark: "honest", note: "The sources don't say, and it says so." },
] as const;

const FRAMES = 7;

export default function GroundedOrNot() {
  return (
    <AnimFrame
      label={`Three answers to "${QUESTION.text}". With no sources the model says 60 days, which is not Acme's policy. With the returns chunk it says 30 days from delivery and cites it. With only a shipping chunk it says it couldn't find that in the documents.`}
      caption="Grounded means from the sources, or saying they don't have it."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1400)}
    >
      {(frame, { isStatic }) => (
        <div className="flex flex-col gap-3">
          <p className="mx-auto rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">“{QUESTION.text}”</p>
          {PANELS.map((panel, i) => {
            const answered = frame >= i * 2 + 1;
            const marked = frame >= i * 2 + 2;
            return (
              <div key={panel.title} className="rounded-control border-2 border-line-strong p-3">
                <p className="text-sm font-semibold">{panel.title}</p>
                {panel.source && <p className="mt-1 rounded bg-mist px-2 py-1 font-mono text-xs break-words">[1] {panel.source}</p>}
                <div className="min-h-14">
                  {answered && (
                    <motion.p initial={isStatic ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mt-1 text-[15px]">
                      “{panel.answer}”
                    </motion.p>
                  )}
                  {marked && (
                    <motion.p
                      initial={isStatic ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`mt-1 flex items-start gap-1.5 text-sm font-semibold ${panel.mark === "bad" ? "text-[#a5262f]" : "text-brand-ink"}`}
                    >
                      {panel.mark === "bad" ? (
                        <X aria-hidden className="mt-0.5 size-4 shrink-0" />
                      ) : panel.mark === "good" ? (
                        <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
                      ) : (
                        <CircleHelp aria-hidden className="mt-0.5 size-4 shrink-0" />
                      )}
                      {panel.note}
                    </motion.p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AnimFrame>
  );
}
