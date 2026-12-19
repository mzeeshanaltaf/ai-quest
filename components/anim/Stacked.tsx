import type { ReactNode } from "react";

/**
 * Every frame in one grid cell, only the current one visible: the animation is as tall as its tallest
 * frame from the start, so the page doesn't move while it plays.
 */
export default function Stacked({ frame, children }: { frame: number; children: readonly ReactNode[] }) {
  return (
    <div className="grid">
      {children.map((child, i) => (
        <div key={i} className={`min-w-0 [grid-area:1/1] ${i === frame ? "" : "invisible"}`}>
          {child}
        </div>
      ))}
    </div>
  );
}
