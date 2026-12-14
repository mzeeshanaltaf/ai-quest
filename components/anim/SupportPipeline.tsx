"use client";

import { motion } from "motion/react";
import { Check, RotateCcw, UserRound, X } from "lucide-react";
import AnimFrame from "./AnimFrame";
import { isValid, route, RUNS } from "./pipelineData";

const STAGES = ["User", "LLM", "Structured response", "Business logic", "Response"];

const OUTCOMES = {
  approve: { text: "Refund approved by code", reply: "I've started your $40 refund." },
  person: { text: "Over the limit: to a person", reply: "A colleague will check your refund." },
  answer: { text: "Just answer", reply: "Here is what I found." },
};

/** What each frame shows: which run, how far down the pipeline, and whether the retry has happened. */
const FRAMES: { run: number; stage: number; attempt: number }[] = [
  { run: 0, stage: 0, attempt: 0 },
  { run: 0, stage: 1, attempt: 0 },
  { run: 0, stage: 2, attempt: 0 },
  { run: 0, stage: 3, attempt: 0 },
  { run: 0, stage: 4, attempt: 0 },
  { run: 1, stage: 0, attempt: 0 },
  { run: 1, stage: 1, attempt: 0 },
  { run: 1, stage: 2, attempt: 0 },
  { run: 1, stage: 1, attempt: 1 },
  { run: 1, stage: 2, attempt: 1 },
  { run: 1, stage: 3, attempt: 1 },
  { run: 1, stage: 4, attempt: 1 },
];

export default function SupportPipeline() {
  return (
    <AnimFrame
      label="Five boxes: user, LLM, structured response, business logic and response. A first message asks to refund $40: the model returns JSON, it validates, code approves it and a reply goes out. A second asks for $250: the model's JSON has an intent that isn't allowed, the validator catches it, the model is asked once more, and code sends the refund to a person."
      caption="The model reads and writes. Code checks and decides."
      frames={FRAMES.length}
      frameMs={(f) => (f === 4 || f === FRAMES.length - 1 ? 3200 : f === 7 ? 2200 : 1300)}
    >
      {(frame, { isStatic }) => {
        const { run, stage, attempt } = FRAMES[frame];
        const { message, replies } = RUNS[run];
        const reply = replies[attempt];
        const valid = isValid(reply);
        const outcome = valid ? OUTCOMES[route(reply)] : null;
        const detail = [
          <span key="m">“{message}”</span>,
          <span key="l">{attempt ? "Asked again, with the error" : "Reads the message"}</span>,
          <span key="s">
            <span className="block font-mono text-[13px] break-words">{reply}</span>
            <span className={`flex items-center gap-1 font-semibold ${valid ? "text-brand-ink" : "text-[#a5262f]"}`}>
              {valid ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
              {valid ? "Valid" : "“money-back” isn't an allowed intent"}
              {!valid && (
                <span className="ml-1 flex items-center gap-1 text-soft">
                  <RotateCcw aria-hidden className="size-4" />
                  retry
                </span>
              )}
            </span>
          </span>,
          <span key="b" className="flex items-center gap-1.5">
            {outcome && route(reply) === "person" && <UserRound aria-hidden className="size-4" />}
            {outcome?.text}
          </span>,
          <span key="r">“{outcome?.reply}”</span>,
        ];
        return (
          <ol className="mx-auto flex max-w-md flex-col gap-1.5">
            {STAGES.map((name, i) => {
              const reached = i <= stage;
              return (
                <li
                  key={name}
                  className={`rounded-control border-2 px-3 py-1.5 ${
                    i === stage ? "border-ink bg-intermediate-light/50" : reached ? "border-line-strong" : "border-dashed border-line-strong"
                  }`}
                >
                  <p className="text-sm font-semibold">{name}</p>
                  <div className="min-h-11 text-[15px] leading-snug">
                    {reached && (
                      <motion.div key={`${run}-${attempt}-${i}`} initial={isStatic ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                        {detail[i]}
                      </motion.div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        );
      }}
    </AnimFrame>
  );
}
