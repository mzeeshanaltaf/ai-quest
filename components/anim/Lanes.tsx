import type { ReactNode } from "react";

export type BarTone = "work" | "wait" | "hold" | "refused";

export interface LaneBar {
  id: string;
  start: number;
  end: number;
  label: string;
  tone: BarTone;
}

export interface LaneRow {
  label: string;
  bars: LaneBar[];
}

const TONES: Record<BarTone, string> = {
  work: "border-intermediate-dark bg-white",
  wait: "border-line-strong bg-[repeating-linear-gradient(45deg,#e3e2ea_0_3px,#ffffff_3px_6px)]",
  hold: "border-[#e0606a] bg-[repeating-linear-gradient(45deg,#e0606a_0_3px,#ffe9e8_3px_6px)]",
  refused: "border-[#e0606a] bg-[#ffe9e8]",
};

/**
 * Rows of bars on a time axis, drawn up to `now`. Waiting is striped grey, holding is striped red, and
 * each bar carries its label, so no meaning rests on color alone. `blocks` shade the whole chart.
 */
export default function Lanes({
  rows,
  now,
  scale,
  blocks = [],
  rowClass = "h-6",
}: {
  rows: readonly LaneRow[];
  now: number;
  scale: number;
  blocks?: readonly { start: number; end: number; label: ReactNode }[];
  rowClass?: string;
}) {
  const pct = (seconds: number) => `${Math.min(100, Math.max(0, (seconds / scale) * 100))}%`;
  return (
    <div className="flex flex-col gap-1 text-xs">
      <div className="relative flex flex-col gap-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-soft sm:w-20">{row.label}</span>
            <div className={`relative min-w-0 flex-1 rounded-sm bg-mist ${rowClass}`}>
              {row.bars.map((bar) => {
                if (now < bar.start) return null;
                const done = Math.min(1, (now - bar.start) / Math.max(0.001, bar.end - bar.start));
                return (
                  <div
                    key={bar.id}
                    className={`absolute inset-y-0 overflow-hidden rounded-sm border-2 ${TONES[bar.tone]}`}
                    style={{ left: pct(bar.start), width: pct((bar.end - bar.start) * (bar.tone === "work" ? 1 : done)) }}
                  >
                    {bar.tone === "work" && <span className="absolute inset-y-0 left-0 bg-intermediate-light" style={{ width: `${done * 100}%` }} />}
                    <span className="relative px-1 font-semibold whitespace-nowrap">{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {blocks.map((block, i) =>
          now < block.start ? null : (
            <div key={i} className="pointer-events-none absolute inset-y-0 right-0 left-[4.5rem] sm:left-[5.5rem]">
              <div
                className="absolute inset-y-0 border-x-2 border-[#a5262f] bg-[repeating-linear-gradient(45deg,rgba(224,96,106,0.35)_0_4px,transparent_4px_8px)]"
                style={{ left: pct(block.start), width: pct((Math.min(now, block.end) - block.start) as number) }}
              />
            </div>
          ),
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className="w-16 shrink-0 sm:w-20" />
        <div className="relative h-4 min-w-0 flex-1 border-t border-line-strong text-soft">
          <span className="absolute left-0">0 s</span>
          <span className="absolute right-0">{scale} s</span>
          <span className="absolute -top-2 h-3 border-l-2 border-ink" style={{ left: pct(now) }} />
        </div>
      </div>
      {blocks.map((block, i) => (
        // Always laid out, so the chart doesn't grow when the block begins.
        <p key={i} className={`font-semibold text-[#a5262f] ${now < block.start ? "invisible" : ""}`}>
          {block.label}
        </p>
      ))}
    </div>
  );
}
