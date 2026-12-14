"use client";

import { motion } from "motion/react";
import { Check, Dices, UserRound, X } from "lucide-react";
import { ACME } from "@/data/topics/prompt-engineering/scenario";
import AnimFrame from "./AnimFrame";

const AMOUNT = 250;
const LIMIT = ACME.refundApprovalLimit;

/** The same prompt run three times. Made up: most runs follow the rule, one doesn't. */
const ROLLS = [
  { reply: "“That needs approval.”", followed: true },
  { reply: "“I'll send this for approval.”", followed: true },
  { reply: "“Sure, refund approved!”", followed: false },
];

const FRAMES = ROLLS.length + 2;

export default function RuleSplit() {
  return (
    <AnimFrame
      label={`One $${AMOUNT} refund request goes two ways. With the rule written in the prompt, two replies ask for approval and a third approves the refund. With the rule in code, the model returns the amount as JSON, an if statement sends anything over $${LIMIT} to a person every time, and the model then writes the reply.`}
      caption="A rule in a prompt is usually followed. A rule in code is always followed."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1500)}
    >
      {(frame, { isStatic }) => {
        const enter = { initial: isStatic ? false : ({ opacity: 0, y: -10 } as const), animate: { opacity: 1, y: 0 } };
        return (
          <div>
            <p className="mx-auto w-fit rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">
              “Refund my ${AMOUNT} stove.”
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-control border-2 border-dashed border-line-strong p-3">
                <p className="text-sm font-semibold">The rule in the prompt</p>
                <p className="mt-1 rounded bg-mist px-2 py-1 font-mono text-xs">
                  …be friendly… never refund over ${LIMIT}… reply in the customer&apos;s language…
                </p>
                <ul className="mt-2 flex min-h-32 flex-col gap-1.5">
                  {ROLLS.slice(0, frame).map((roll) => (
                    <motion.li key={roll.reply} {...enter} className="flex items-start gap-1.5 text-[15px] leading-snug">
                      <Dices aria-hidden className="mt-0.5 size-4 shrink-0 text-soft" />
                      <span className="min-w-0 flex-1">{roll.reply}</span>
                      {roll.followed ? (
                        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                      ) : (
                        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#a5262f]">
                          <X aria-hidden className="size-4" />
                          rule broken
                        </span>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </div>
              <div className="rounded-control border-2 border-ink p-3">
                <p className="text-sm font-semibold">The rule in code</p>
                <p className="mt-1 rounded bg-mist px-2 py-1 font-mono text-xs break-words">
                  {`{"intent": "refund", "amount": ${AMOUNT}}`}
                </p>
                <p className="mt-2 rounded bg-ink px-2 py-1 font-mono text-xs text-white">if amount &gt; {LIMIT}: needs_human()</p>
                <div className="mt-2 min-h-20">
                  {frame >= 1 && (
                    <motion.p {...enter} className="flex items-center gap-1.5 text-[15px] font-semibold">
                      <UserRound aria-hidden className="size-4" />
                      Needs a human: every time
                    </motion.p>
                  )}
                  {frame >= FRAMES - 1 && (
                    <motion.p {...enter} className="mt-1 text-[15px] leading-snug">
                      Then the model words it: “A colleague will check your refund.”
                    </motion.p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
