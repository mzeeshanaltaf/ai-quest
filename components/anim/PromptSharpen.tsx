"use client";

import { motion } from "motion/react";
import { tint } from "@/lib/palette";
import AnimFrame from "./AnimFrame";

const CHIPS = [
  "Audience: first-time campers",
  "Format: 3 bullet points",
  "Length: under 60 words",
  "Context: product notes",
];

/** The answer after each chip: entry `n` has the first `n` chips applied. */
const ANSWERS: { bullets: boolean; lines: string[] }[] = [
  {
    bullets: false,
    lines: [
      "Tents are a great way to enjoy the outdoors. Our new tent offers comfort, durability and style, making it a perfect choice for anyone who loves nature. Whether you camp with family or friends, it is sure to meet your needs.",
    ],
  },
  {
    bullets: false,
    lines: [
      "New to camping? Our new tent is a friendly first shelter. It is comfortable and sturdy, and you don't need any experience to enjoy it. Whether it's your first night out or your third, it's a great way to get started outdoors.",
    ],
  },
  {
    bullets: true,
    lines: [
      "New to camping? Our new tent is a friendly first shelter that you don't need any experience to enjoy.",
      "It is comfortable and sturdy, so you can relax after a long day of walking and exploring.",
      "Whether it's your first night out or your third, it's a great way to get started outdoors with family or friends on a relaxing weekend away.",
    ],
  },
  {
    bullets: true,
    lines: ["A friendly first tent, no experience needed.", "Comfortable and sturdy.", "An easy way to start camping."],
  },
  {
    bullets: true,
    lines: ["Goes up in about 5 minutes.", "Waterproof outer layer keeps you dry.", "Sleeps two and weighs 2.4 kg."],
  },
];

/** The bare prompt, one frame per chip, then a pause on the result. */
const FRAMES = CHIPS.length + 2;

export default function PromptSharpen() {
  return (
    <AnimFrame
      label="The vague prompt, Write about our new tent, gets a bland answer. Adding an audience, a format, a length and product notes makes the answer shorter, more useful and specific to the tent."
      caption="Each detail you add removes a guess the model would otherwise have to make."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 2000)}
    >
      {(frame, { isStatic }) => {
        const added = Math.min(frame, CHIPS.length);
        const answer = ANSWERS[added];
        return (
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold text-soft">Prompt</p>
            <div className="mt-1 rounded-control border-2 border-ink px-3 py-2">
              <p className="font-semibold">Write about our new tent</p>
              <ul className="mt-2 flex min-h-20 flex-wrap content-start gap-1.5">
                {CHIPS.slice(0, added).map((chip, i) => (
                  <motion.li
                    key={chip}
                    initial={isStatic ? false : { opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-full px-2.5 py-1 text-sm font-semibold"
                    style={{ background: tint(i).light }}
                  >
                    {chip}
                  </motion.li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-sm font-semibold text-soft">Answer</p>
            {/* A fixed floor, so the page doesn't jump as the answer changes length. */}
            <motion.div
              key={added}
              initial={isStatic ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-1 min-h-40 rounded-control bg-mist px-3 py-2 text-[15px] leading-relaxed"
            >
              {answer.bullets ? (
                <ul className="list-disc pl-5">
                  {answer.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p>{answer.lines[0]}</p>
              )}
            </motion.div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
