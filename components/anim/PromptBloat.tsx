"use client";

import { motion } from "motion/react";
import { ArrowLeftRight, FileText } from "lucide-react";
import AnimFrame from "./AnimFrame";

/** Patches added one bug at a time. `clash` marks the ones that contradict another. */
const PATCHES = [
  { rule: "Keep replies short.", bug: "rambling answer", clash: true },
  { rule: "Mention the 30-day return window.", bug: "missed the policy" },
  { rule: "Never say no to a customer.", bug: "sounded rude", clash: true },
  { rule: "Refuse gift card refunds.", bug: "refunded a gift card", clash: true },
  { rule: "Explain everything in full detail.", bug: "answer too thin", clash: true },
];

/** Made-up figures per frame: prompt tokens and test cases passed out of 10. */
const TOKENS = [120, 260, 450, 700, 960, 1300, 240];
const PASSING = [6, 7, 8, 9, 6, 4, 10];

const REFACTORED = TOKENS.length - 1;
const MAX_TOKENS = Math.max(...TOKENS);

/** The passing count as a line, up to `frame`. */
function History({ frame }: { frame: number }) {
  const point = (i: number) => `${(i / REFACTORED) * 100},${40 - PASSING[i] * 3.6}`;
  return (
    <svg viewBox="-3 0 106 44" className="h-14 w-full" preserveAspectRatio="none">
      <polyline
        points={PASSING.slice(0, frame + 1).map((_, i) => point(i)).join(" ")}
        fill="none"
        stroke="var(--color-brand-ink)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {PASSING.slice(0, frame + 1).map((_, i) => {
        const [x, y] = point(i).split(",");
        return <rect key={i} x={Number(x) - 0.8} y={Number(y) - 1.5} width="1.6" height="3" fill="var(--color-ink)" />;
      })}
    </svg>
  );
}

export default function PromptBloat() {
  return (
    <AnimFrame
      label="A system prompt grows one patch at a time. Its token count climbs from 120 to 1,300. Passing tests rise from 6 to 9 out of 10, then fall to 4 as patches contradict each other. Replacing the patches with a short prompt, one example and the one relevant document brings tokens down to 240 and passing tests to 10."
      caption="Patching helps at first. Then the patches fight each other, and a rewrite beats another rule."
      illustrative
      frames={TOKENS.length}
      frameMs={(f) => (f === REFACTORED ? 4000 : f === REFACTORED - 1 ? 2800 : 1400)}
    >
      {(frame, { isStatic }) => {
        const enter = { initial: isStatic ? false : ({ opacity: 0, x: -12 } as const), animate: { opacity: 1, x: 0 } };
        const refactored = frame === REFACTORED;
        const clashing = frame === REFACTORED - 1;
        return (
          <div className="mx-auto max-w-md">
            <div className="min-h-64 rounded-control border-2 border-ink p-3">
              <p className="text-sm font-semibold">System prompt{refactored ? ", rewritten" : ""}</p>
              <p className="mt-1 text-[15px]">You are Acme Outdoor&apos;s support assistant.</p>
              {refactored ? (
                <motion.ul {...enter} className="mt-1 flex flex-col gap-1.5 text-[15px]">
                  <li>Friendly and under 80 words. Follow the shop&apos;s refund rules. If unsure, offer a person.</li>
                  <li className="rounded bg-mist px-2 py-1 font-mono text-xs">&lt;example&gt; one tricky case &lt;/example&gt;</li>
                  <li className="flex items-center gap-1.5 rounded bg-mist px-2 py-1 text-sm">
                    <FileText aria-hidden className="size-4" />
                    Only the document this question needs
                  </li>
                </motion.ul>
              ) : (
                <ul className="mt-1 flex flex-col gap-1">
                  {PATCHES.slice(0, frame).map((patch) => {
                    const hot = clashing && patch.clash;
                    return (
                      <motion.li
                        key={patch.rule}
                        {...enter}
                        className={`rounded px-2 py-0.5 text-[15px] leading-snug ${hot ? "bg-[#ffe9e8] outline outline-[#e0606a]" : ""}`}
                      >
                        {patch.rule} <span className="text-xs text-soft">patch: {patch.bug}</span>
                        {hot && <ArrowLeftRight aria-hidden className="ml-1 inline size-3.5 text-[#a5262f]" />}
                      </motion.li>
                    );
                  })}
                </ul>
              )}
              {clashing && <p className="mt-1 text-sm font-semibold text-[#a5262f]">The marked rules contradict each other</p>}
            </div>

            <div className="mt-3 text-sm font-semibold tabular-nums">
              <p>{TOKENS[frame].toLocaleString("en-US")} tokens</p>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-mist">
                <div
                  className="h-full rounded-full bg-advanced-dark motion-safe:transition-[width] motion-safe:duration-500"
                  style={{ width: `${(TOKENS[frame] / MAX_TOKENS) * 100}%` }}
                />
              </div>
              <p className="mt-2">{PASSING[frame]} of 10 tests pass</p>
              <History frame={frame} />
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
