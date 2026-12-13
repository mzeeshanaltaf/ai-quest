"use client";

import { motion } from "motion/react";
import { tint } from "@/lib/palette";
import AnimFrame from "./AnimFrame";
import { MID_SENTENCE, PIECES } from "./strawberryData";

/** Question, chips, ID numbers, then the chips crack open one at a time, then the count. */
const FRAMES = 3 + PIECES.length + 1;

export default function StrawberryTokens() {
  return (
    <AnimFrame
      label="Asked how many r's are in strawberry, the model receives three token ID numbers for st, raw and berry. Only when the chunks are opened up do the three r's appear: one in raw and two in berry."
      caption={`The model is given ID numbers, not letters. (GPT-4o tokenizer; other models differ. In the middle of a sentence, “ strawberry” is a single token, ${MID_SENTENCE.id}.)`}
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3000 : f === 2 ? 2000 : 1100)}
    >
      {(frame, { isStatic }) => {
        const opened = frame - 2;
        return (
          <div className="mx-auto max-w-md text-center">
            <p className="rounded-control bg-mist px-3 py-2 text-lg">How many r’s are in “strawberry”?</p>
            <p className="mt-4 text-sm text-soft">{frame >= 2 ? "What the model is given" : "The word as tokens"}</p>
            <div className={`mt-2 flex min-h-24 items-start justify-center gap-2 ${frame >= 1 ? "" : "invisible"}`}>
              {PIECES.map((piece, i) => {
                const open = i < opened;
                const colors = tint(i);
                return (
                  <motion.div
                    key={piece.id}
                    animate={{ scale: i === opened - 1 ? 1.08 : 1 }}
                    transition={{ duration: isStatic ? 0 : 0.3 }}
                    className="rounded-md border-b-2 px-2 py-1 font-mono"
                    style={{ background: colors.light, borderColor: colors.dark }}
                  >
                    {open ? (
                      <span className="flex gap-0.5 text-xl">
                        {[...piece.text].map((letter, k) => (
                          <span key={k} className={`rounded px-1 ${letter === "r" ? "bg-ink font-bold text-white" : "bg-white"}`}>
                            {letter}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="text-xl">{frame >= 2 ? piece.id : piece.text}</span>
                    )}
                    <span className="block text-[11px] text-soft">{open ? `token ${piece.id}` : frame >= 2 ? "a number" : "token"}</span>
                  </motion.div>
                );
              })}
            </div>
            <p className={`text-lg font-semibold ${frame === FRAMES - 1 ? "" : "invisible"}`}>3 r’s, hidden inside the tokens</p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
