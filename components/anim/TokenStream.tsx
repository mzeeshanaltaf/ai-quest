"use client";

import { motion } from "motion/react";
import TokenChip from "@/components/landing/TokenChip";
import AnimFrame from "./AnimFrame";
import { SENTENCES } from "./tokenStreamData";

export default function TokenStream() {
  return (
    <AnimFrame
      label="Two sentences break into tokens. The first is 8 tokens of mostly whole words. The second is 12, because an emoji and a long rare word split into several pieces."
      caption="Common words stay whole. A rare word breaks into pieces, and one emoji can cost two tokens. (GPT-4o tokenizer; other models tokenize differently.)"
      frames={5}
      frameMs={(f) => [1400, 2000, 1400, 3200, 800][f]}
      staticFrame={3}
    >
      {(frame, { isStatic }) => (
        <div className="flex flex-col gap-5">
          {SENTENCES.map((sentence, s) => {
            // Frame 0: first sentence whole. 1: split. 2: second whole. 3: split. 4: hold, then loop.
            const visible = s === 0 || frame >= 2;
            const split = frame >= (s === 0 ? 1 : 3);
            return (
              <div key={sentence.text} className={visible ? "" : "invisible"}>
                <div className="flex min-h-24 flex-wrap content-start items-start gap-1.5">
                  {split ? (
                    sentence.pieces.map((piece, i) => (
                      <motion.span
                        key={i}
                        initial={isStatic ? false : { opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: isStatic ? 0 : i * 0.07 }}
                      >
                        <TokenChip text={piece.text} index={i} part={piece.part} />
                      </motion.span>
                    ))
                  ) : (
                    <p className="rounded-control bg-mist px-3 py-2 text-lg">{sentence.text}</p>
                  )}
                </div>
                <p className={`mt-1 text-sm font-semibold tabular-nums ${split ? "" : "invisible"}`}>
                  {sentence.pieces.length} tokens
                  <span className="font-normal text-soft"> · {[...sentence.text].length} characters</span>
                </p>
              </div>
            );
          })}
        </div>
      )}
    </AnimFrame>
  );
}
