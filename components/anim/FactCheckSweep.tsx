"use client";

import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import AnimFrame from "./AnimFrame";

const CLAIMS: { text: string; ok: boolean; note: string }[] = [
  { text: "The Eiffel Tower was completed in 1889", ok: true, note: "True." },
  { text: "for the World's Fair in Paris.", ok: true, note: "True." },
  { text: "A 1902 study, “Iron in the Wind” by Dr H. Vellmar,", ok: false, note: "Invented source. There is no such study." },
  { text: "showed that it shrinks by 2 metres every winter.", ok: false, note: "Invented number. Cold changes its height by centimetres." },
];

/** One frame per claim typed, one per claim checked, then hold. */
const FRAMES = CLAIMS.length * 2 + 1;

export default function FactCheckSweep() {
  return (
    <AnimFrame
      label="A confident answer types out, then a fact check sweeps over it. Two claims are true. The cited study and the number are made up."
      caption="Every sentence sounds equally sure. Only checking tells you which parts are real."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3600 : f < CLAIMS.length ? 800 : 1100)}
    >
      {(frame, { isStatic }) => {
        const typed = Math.min(CLAIMS.length, frame + 1);
        const checked = Math.max(0, Math.min(CLAIMS.length, frame - CLAIMS.length + 1));
        return (
          <ul className="mx-auto flex max-w-md flex-col gap-2">
            {CLAIMS.map((claim, i) => {
              const done = i < checked;
              const tone = !done ? "border-line bg-mist" : claim.ok ? "border-brand-dark bg-brand-light/50" : "border-[#e0606a] bg-[#ffe9e8]";
              return (
                <li key={claim.text} className={`relative overflow-hidden rounded-control border px-3 py-2 ${tone} ${i < typed ? "" : "invisible"}`}>
                  {!isStatic && done && i === checked - 1 && (
                    <motion.span
                      className="absolute inset-y-0 w-1 bg-focus"
                      initial={{ left: "0%", opacity: 1 }}
                      animate={{ left: "100%", opacity: 0 }}
                      transition={{ duration: 0.8 }}
                    />
                  )}
                  <span className="flex items-start gap-2 text-[15px] leading-snug">
                    <span className="min-w-0 flex-1">{claim.text}</span>
                    {done &&
                      (claim.ok ? (
                        <Check className="size-4 shrink-0 text-brand-ink" />
                      ) : (
                        <X className="size-4 shrink-0 text-[#a5262f]" />
                      ))}
                  </span>
                  <span className={`block text-xs font-semibold ${claim.ok ? "text-brand-ink" : "text-[#a5262f]"} ${done ? "" : "invisible"}`}>
                    {claim.note}
                  </span>
                </li>
              );
            })}
          </ul>
        );
      }}
    </AnimFrame>
  );
}
