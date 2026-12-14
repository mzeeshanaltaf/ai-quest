"use client";

import { motion } from "motion/react";
import { Check, OctagonAlert, X } from "lucide-react";
import AnimFrame from "./AnimFrame";
import { ASSEMBLED, chosen, LOOSE, STEPS } from "./constrainedData";

/** One frame per choice, then the finished answer. */
const FRAMES = STEPS.length + 1;

export default function ConstrainedDecode() {
  return (
    <AnimFrame
      label="Two replies to the same request. Without a schema the model opens with chatter and a code fence, and the text fails to parse. With a schema, tokens that would break it are crossed out at each step, and valid JSON is assembled."
      caption="With a schema, the model only picks from the tokens that keep the answer valid."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1900)}
    >
      {(frame, { isStatic }) => {
        const done = frame >= STEPS.length;
        const loose = LOOSE.slice(0, done ? LOOSE.length : frame + 1).join("");
        const built = done ? ASSEMBLED : STEPS.slice(0, frame).map(chosen).join("");
        const step = STEPS[Math.min(frame, STEPS.length - 1)];
        return (
          <div className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-soft">No schema</p>
              <p className="mt-1 min-h-28 rounded-control border border-line px-3 py-2 font-mono text-[13px] break-words whitespace-pre-wrap">
                {loose}
              </p>
              <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#a5262f] ${done ? "" : "invisible"}`}>
                <OctagonAlert aria-hidden className="size-4 shrink-0" />
                Parse error
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-soft">With a schema</p>
              <p className="mt-1 min-h-28 rounded-control border-2 border-brand-dark px-3 py-2 font-mono text-[13px] break-words whitespace-pre-wrap">
                {built}
              </p>
              <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold text-brand-ink ${done ? "" : "invisible"}`}>
                <Check aria-hidden className="size-4 shrink-0" />
                Fits the schema
              </p>
            </div>
            <div className="min-h-40 sm:col-span-2">
              <p className="text-sm font-semibold text-soft">{done ? "The last choice" : "Next choice"}</p>
              <ul className="mt-1 flex flex-col gap-1.5">
                {step.map((candidate) => (
                  <li key={`${Math.min(frame, STEPS.length - 1)}-${candidate.token}`} className="flex flex-wrap items-center gap-x-2">
                    {candidate.out ? (
                      <X aria-hidden className="size-4 shrink-0 text-[#a5262f]" />
                    ) : (
                      <Check aria-hidden className="size-4 shrink-0 text-brand-ink" />
                    )}
                    <span className={`w-28 shrink-0 font-mono text-[13px] break-words ${candidate.out ? "text-soft line-through" : "font-semibold"}`}>
                      {candidate.token}
                    </span>
                    <span className="h-3 w-20 shrink-0 rounded-full bg-mist sm:w-32">
                      <motion.span
                        className={`block h-full rounded-full ${candidate.out ? "bg-line-strong" : "bg-brand-dark"}`}
                        initial={isStatic ? false : { width: 0 }}
                        animate={{ width: `${candidate.p}%` }}
                      />
                    </span>
                    {candidate.out && <span className="text-xs text-soft">{candidate.out}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
