"use client";

import { motion } from "motion/react";
import AnimFrame from "./AnimFrame";

const MESSAGES: { from: "you" | "model"; text: string }[] = [
  { from: "you", text: "My name is Ada." },
  { from: "model", text: "Nice to meet you, Ada." },
  { from: "you", text: "Plan a 3-day trip." },
  { from: "model", text: "Day 1: the old town…" },
  { from: "you", text: "What is my name?" },
  { from: "model", text: "I can't see that any more." },
];

// Six messages, so the last frame still shows the two that fell out of the window.
const ROW = 46;
/** Messages that fit in the window, and the older ones still shown above it. */
const IN_WINDOW = 4;
const ABOVE = 2;

export default function ContextSlide() {
  const frames = MESSAGES.length - 1;
  return (
    <AnimFrame
      label="A chat scrolls up past a window that holds only four messages. Older messages leave the window and the model can no longer see them, so it cannot answer what the user's name is."
      caption="The window holds only so much. Messages that scroll out of it are invisible to the model, even though you can still read them."
      illustrative
      frames={frames}
      frameMs={(f) => (f === frames - 1 ? 3400 : 1300)}
    >
      {(frame, { isStatic }) => {
        const sent = frame + 2;
        return (
          <div className="relative mx-auto max-w-md overflow-hidden" style={{ height: ROW * (IN_WINDOW + ABOVE) + 8 }}>
            <p className="absolute top-0 right-0 left-0 z-10 bg-white/90 text-center text-xs font-semibold text-soft">
              {sent > IN_WINDOW ? "The model can't see these" : " "}
            </p>
            <div
              className="absolute right-0 left-0 rounded-control border-2 border-dashed border-brand-dark bg-brand-light/20"
              style={{ top: ROW * ABOVE, height: ROW * IN_WINDOW + 8 }}
            />
            {MESSAGES.slice(0, sent).map((message, i) => {
              const fromBottom = sent - 1 - i;
              const out = fromBottom >= IN_WINDOW;
              const mine = message.from === "you";
              return (
                <motion.div
                  key={i}
                  className={`absolute right-2 left-2 flex ${mine ? "justify-end" : "justify-start"}`}
                  style={{ top: 4 }}
                  initial={isStatic ? false : { opacity: 0, y: ROW * (IN_WINDOW + ABOVE) }}
                  animate={{
                    y: ROW * (IN_WINDOW + ABOVE - 1 - fromBottom),
                    opacity: fromBottom >= IN_WINDOW + ABOVE ? 0 : 1,
                  }}
                  transition={{ duration: isStatic ? 0 : 0.45 }}
                >
                  <span
                    className={`max-w-[85%] truncate rounded-2xl px-3 py-1.5 text-[15px] ${
                      out ? "border border-dashed border-line-strong bg-white text-soft line-through" : mine ? "bg-ink text-white" : "border border-line bg-white"
                    }`}
                  >
                    {message.text}
                  </span>
                </motion.div>
              );
            })}
          </div>
        );
      }}
    </AnimFrame>
  );
}
