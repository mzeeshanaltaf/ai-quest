"use client";

import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import { tint } from "@/lib/palette";
import AnimFrame from "./AnimFrame";

interface Pass {
  title: string;
  examples: [text: string, label: string][];
  ticket: string;
  output: string;
  right: boolean;
  note: string;
}

const MIXED: Pass = {
  title: "Varied examples",
  examples: [
    ["I was charged twice.", "billing"],
    ["Where is my parcel?", "shipping"],
    ["Can I send these boots back?", "returns"],
  ],
  ticket: "My order hasn't left the warehouse.",
  output: "shipping",
  right: true,
  note: "The answer copies the format: one lower-case word.",
};

const LOPSIDED: Pass = {
  title: "Lopsided examples",
  examples: [
    ["I was charged twice.", "billing"],
    ["My invoice has the wrong name.", "billing"],
    ["Why is the total so high?", "billing"],
  ],
  ticket: "The courier says my parcel is late.",
  output: "billing",
  right: false,
  note: "All three examples say billing, so a shipping question gets it too.",
};

/** Mixed: three examples, the ticket, the answer. Lopsided: examples, ticket, answer. */
const FRAMES = 8;

function PassView({ pass, shown, isStatic }: { pass: Pass; shown: number; isStatic: boolean }) {
  return (
    <div>
      <p className="text-sm font-semibold text-soft">{pass.title}</p>
      <ul className="mt-1 flex flex-col gap-1">
        {pass.examples.map(([text, label], i) => (
          <motion.li
            key={text}
            initial={isStatic ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: i < shown ? 1 : 0, x: i < shown ? 0 : -24 }}
            className="flex flex-wrap items-center justify-between gap-x-2 rounded-control border px-3 py-1 text-[15px]"
            style={{ borderColor: tint(pass.right ? i : 0).dark, background: tint(pass.right ? i : 0).light }}
          >
            <span>{text}</span>
            <span className="font-mono text-sm font-semibold">→ {label}</span>
          </motion.li>
        ))}
      </ul>
      <div className="ml-4 border-l-2 border-dashed border-line-strong py-1 pl-3">
        <p className={`text-[15px] ${shown > 3 ? "" : "invisible"}`}>
          <span className="font-semibold">New ticket:</span> {pass.ticket}
        </p>
        <p className={`flex items-center gap-1.5 font-mono font-semibold ${shown > 4 ? "" : "invisible"}`}>
          → {pass.output}
          {pass.right ? (
            <Check aria-hidden className="size-4 text-brand-ink" />
          ) : (
            <>
              <X aria-hidden className="size-4 text-[#a5262f]" />
              <span className="font-sans text-sm text-[#a5262f]">should be shipping</span>
            </>
          )}
        </p>
      </div>
      <p className={`text-sm text-soft ${shown > 4 ? "" : "invisible"}`}>{pass.note}</p>
    </div>
  );
}

export default function ShotsToPattern() {
  return (
    <AnimFrame
      label="Three varied examples of ticket and category are followed by a new ticket, labelled shipping in the same format. Then three examples that are all billing lead a shipping ticket to be wrongly labelled billing."
      caption="The model copies what the examples show, including their bias."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === 4 || f === FRAMES - 1 ? 3200 : f === 3 ? 1500 : 800)}
    >
      {(frame, { isStatic }) => {
        if (isStatic) {
          return (
            <div className="mx-auto flex max-w-md flex-col gap-3">
              <PassView pass={MIXED} shown={5} isStatic />
              <PassView pass={LOPSIDED} shown={5} isStatic />
            </div>
          );
        }
        const first = frame <= 4;
        return (
          <div className="mx-auto max-w-md">
            {first ? (
              <PassView key="mixed" pass={MIXED} shown={frame + 1} isStatic={false} />
            ) : (
              // The lopsided examples arrive together, then the ticket, then the answer.
              <PassView key="lopsided" pass={LOPSIDED} shown={frame - 2} isStatic={false} />
            )}
          </div>
        );
      }}
    </AnimFrame>
  );
}
