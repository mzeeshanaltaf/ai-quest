"use client";

import { LOGITS, TOKENS } from "@/components/games/turn-the-dial/config";
import { byProbability, distribution, formatPercent } from "@/lib/sampling";
import AnimFrame from "./AnimFrame";

const HIGH = distribution(LOGITS, 1, 0.9);
const LOW = distribution(LOGITS, 1, 0.5);
const ORDER = byProbability(HIGH.raw);
/** How many tokens each cut keeps. */
const KEPT_HIGH = HIGH.kept.filter(Boolean).length;
const KEPT_LOW = LOW.kept.filter(Boolean).length;

/** Running total one word at a time up to p = 0.9, the cut, then the same for p = 0.5. */
const FRAMES = 1 + KEPT_HIGH + 1 + 1 + KEPT_LOW + 1;
const CUT_HIGH = KEPT_HIGH + 1;

export default function NucleusCut() {
  return (
    <AnimFrame
      label={`Words sorted by probability. A running total fills until it reaches 0.9, keeping ${KEPT_HIGH} words and dropping the rest. With p at 0.5 only ${KEPT_LOW} words are kept.`}
      caption="Add up the probabilities from the top. Stop as soon as the total reaches p. Everything below the line is out."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === CUT_HIGH || f === FRAMES - 1 ? 2400 : f === CUT_HIGH + 1 ? 1200 : 600)}
      staticFrame={CUT_HIGH}
    >
      {(frame, { isStatic }) => {
        const second = frame > CUT_HIGH;
        const p = second ? 0.5 : 0.9;
        const kept = second ? KEPT_LOW : KEPT_HIGH;
        const step = second ? frame - CUT_HIGH - 1 : frame;
        const counted = Math.min(step, kept);
        const cut = step > kept;
        const total = ORDER.slice(0, counted).reduce((sum, i) => sum + HIGH.raw[i], 0);
        const move = isStatic ? "" : "transition-all duration-500";
        return (
          <div className="mx-auto max-w-md">
            <div className="flex justify-between gap-3 text-sm">
              <span className="font-semibold">p = {p.toFixed(1)}</span>
              <span className="tabular-nums">running total {total.toFixed(2)}</span>
            </div>
            <div className="relative mt-1 h-4 rounded-full bg-mist">
              <span className={`block h-full rounded-full bg-brand-dark ${move}`} style={{ width: `${total * 100}%` }} />
              <span className={`absolute -top-1 h-6 w-0.5 bg-ink ${move}`} style={{ left: `${p * 100}%` }} />
            </div>
            <ul className="mt-3 flex flex-col gap-1.5">
              {ORDER.map((i, rank) => {
                const inside = rank < counted;
                const out = cut && rank >= kept;
                return (
                  <li
                    key={TOKENS[i].text}
                    className={`flex items-center gap-2 font-mono text-sm ${move} ${out ? "translate-y-1 text-soft" : ""}`}
                  >
                    <span className={`w-20 shrink-0 text-right ${out ? "line-through" : ""}`}>{TOKENS[i].text}</span>
                    <span className={`h-4 flex-1 overflow-hidden rounded bg-mist ${out ? "opacity-40" : ""}`}>
                      <span
                        className={`block h-full rounded ${inside ? "bg-brand-dark" : "bg-line-strong"} ${move}`}
                        style={{ width: `${HIGH.raw[i] * 200}%` }}
                      />
                    </span>
                    <span className="w-12 shrink-0 text-right tabular-nums">{formatPercent(HIGH.raw[i])}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      }}
    </AnimFrame>
  );
}
