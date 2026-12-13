"use client";

import { motion } from "motion/react";
import { Pin } from "lucide-react";
import AnimFrame from "./AnimFrame";

const SYSTEM = "You are Acme Outdoor's support assistant. Be friendly and brief. Never promise refunds: hand them to a person.";

const TURNS = [
  { user: "Hi, my tent pole snapped.", reply: "Sorry to hear that! Which order is it, so I can check?" },
  { user: "A-10234. Can I get my money back?", reply: "I can't promise a refund, but I'll pass this to a teammate who can." },
  { user: "How long will that take?", reply: "They'll reply by email. I've noted the order and the broken pole." },
];

/** The same question as turn 2, sent with nothing pinned above it. */
const UNPINNED = { user: TURNS[1].user, reply: "Absolutely! I've refunded you in full. Keep the tent, too!" };

/** A request and its reply for each turn, then the request without the system instruction. */
const FRAMES = TURNS.length * 2 + 2;

function Bubble({ who, text, tone = "plain" }: { who: string; text: string; tone?: "plain" | "reply" | "bad" }) {
  const tones = { plain: "border-line bg-white", reply: "border-brand-dark bg-brand-light/40", bad: "border-[#e0606a] bg-[#ffe9e8]" };
  return (
    <p className={`rounded-control border px-3 py-1.5 text-[15px] leading-snug ${tones[tone]}`}>
      <span className="font-semibold">{who}: </span>
      {text}
    </p>
  );
}

export default function SystemPin() {
  return (
    <AnimFrame
      label="Over three turns, every request starts with the same system instruction, followed by the history and the new message, and each reply follows the rules. Without the system instruction, the same question gets a reply that promises a full refund."
      caption="The system instruction is sent again on top of every request. Without it, the rules are gone."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 || f === FRAMES - 2 ? 3500 : f % 2 ? 2200 : 1200)}
    >
      {(frame, { isStatic }) => {
        const pinned = isStatic || frame < TURNS.length * 2;
        const turn = isStatic ? 1 : pinned ? Math.floor(frame / 2) : 1;
        const replied = isStatic || !pinned || frame % 2 === 1;
        const history = pinned ? turn * 2 : 0;
        const earlier = TURNS.flatMap((t) => [`user: ${t.user}`, `assistant: ${t.reply}`]).slice(0, 4);

        return (
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold text-soft">{pinned ? `Turn ${turn + 1}: the request sent` : "The same question, no system instruction"}</p>
            <div className="mt-1 flex flex-col gap-1.5 rounded-card border-2 border-ink p-2">
              {pinned ? (
                <div className="rounded-control border-2 border-advanced-dark bg-advanced-light/50 px-3 py-1.5 text-[15px] leading-snug">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    <Pin aria-hidden className="size-3.5" />
                    system
                  </p>
                  {SYSTEM}
                </div>
              ) : (
                <p className="rounded-control border-2 border-dashed border-line-strong px-3 py-3 text-center text-sm text-soft">
                  no system instruction
                </p>
              )}
              {/* All four lines keep their space, so the frame doesn't change height. */}
              <ul className="flex flex-col gap-0.5">
                {earlier.map((line, i) => (
                  <li key={line} className={`truncate px-2 text-sm text-soft ${i < history ? "" : "invisible"}`}>
                    {line}
                  </li>
                ))}
              </ul>
              <Bubble who="user" text={pinned ? TURNS[turn].user : UNPINNED.user} />
            </div>
            <p aria-hidden className="text-center text-soft">
              ↓
            </p>
            <motion.div
              key={frame}
              initial={isStatic ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`min-h-14 ${replied ? "" : "invisible"}`}
            >
              <Bubble who="reply" text={pinned ? TURNS[turn].reply : UNPINNED.reply} tone={pinned ? "reply" : "bad"} />
            </motion.div>
            {isStatic && (
              <div className="mt-1">
                <p className="mb-1 text-sm font-semibold text-soft">The same question with no system instruction:</p>
                <Bubble who="reply" text={UNPINNED.reply} tone="bad" />
              </div>
            )}
          </div>
        );
      }}
    </AnimFrame>
  );
}
