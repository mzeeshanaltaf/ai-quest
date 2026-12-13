"use client";

import { LOGITS, PREFIX, TOKENS } from "@/components/games/turn-the-dial/config";
import { distribution, formatPercent } from "@/lib/sampling";
import AnimFrame from "./AnimFrame";

const SWEEP = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 1.5, 1, 0.5];

export default function SoftmaxBars() {
  return (
    <AnimFrame
      label="The probabilities for the next word as temperature sweeps from 0 to 2. At 0 one word takes everything; as temperature rises the bars even out and unlikely words get a real chance."
      caption="The scores never change. Temperature only changes how sharply they are turned into probabilities."
      illustrative
      frames={SWEEP.length}
      frameMs={(f) => (SWEEP[f] === 0 || SWEEP[f] === 2 ? 1600 : 700)}
      staticFrame={SWEEP.indexOf(1)}
    >
      {(frame, { isStatic }) => {
        const temperature = SWEEP[frame];
        const { final } = distribution(LOGITS, temperature);
        return (
          <div className="mx-auto max-w-md">
            <p className="rounded-control bg-mist px-3 py-2 font-mono text-[15px] leading-relaxed">{PREFIX} …</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-sm font-semibold">Temperature</span>
              <span className="relative h-2 flex-1 rounded-full bg-line">
                <span
                  className={`absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ${isStatic ? "" : "transition-[left] duration-500"}`}
                  style={{ left: `${(temperature / 2) * 100}%` }}
                />
              </span>
              <span className="w-10 text-right font-mono text-sm tabular-nums">{temperature.toFixed(2)}</span>
            </div>
            <ul className="mt-3 flex flex-col gap-1.5">
              {TOKENS.map((token, i) => (
                <li key={token.text} className="flex items-center gap-2 font-mono text-sm">
                  <span className="w-20 shrink-0 text-right">{token.text}</span>
                  <span className="h-4 flex-1 overflow-hidden rounded bg-mist">
                    <span
                      className={`block h-full rounded ${token.odd ? "bg-[#f08a9c]" : "bg-intermediate-dark"} ${isStatic ? "" : "transition-[width] duration-500"}`}
                      style={{ width: `${final[i] * 100}%` }}
                    />
                  </span>
                  <span className="w-12 shrink-0 text-right tabular-nums">{formatPercent(final[i])}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      }}
    </AnimFrame>
  );
}
