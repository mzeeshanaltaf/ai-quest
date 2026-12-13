"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";

export type StepArtKind = "explain" | "see" | "play" | "check";

/**
 * The small looping illustration on a "How it works" card. Decorative: it stops off-screen and
 * holds its last frame when motion is reduced.
 */
export default function StepArt({ kind }: { kind: StepArtKind }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const still = useReducedMotionPref();
  const playing = inView && !still;

  /** Loops each property through its keyframes while playing; otherwise rests on the last ones. */
  const loop = (frames: Record<string, number[]>, times: number[], duration = 3.6) => ({
    animate: playing ? frames : Object.fromEntries(Object.entries(frames).map(([key, v]) => [key, v[v.length - 1]])),
    transition: playing ? { duration, times, repeat: Infinity, repeatDelay: 0.6 } : { duration: 0 },
  });

  return (
    <div ref={ref} aria-hidden className="h-28 w-full overflow-hidden rounded-xl bg-mist">
      <svg viewBox="0 0 200 112" className="size-full">
        {kind === "explain" &&
          [150, 118, 136, 84].map((width, i) => (
            <motion.rect
              key={width}
              x="25"
              y={24 + i * 18}
              height="9"
              rx="4.5"
              width={width}
              fill={i === 0 ? "#1f1c2c" : "#c9c6d6"}
              style={{ originX: 0 }}
              initial={{ scaleX: 1 }}
              {...loop({ scaleX: [0, 0, 1, 1] }, [0, i * 0.14, i * 0.14 + 0.24, 1])}
            />
          ))}

        {kind === "see" &&
          [
            [0.35, 0.9, 0.5],
            [0.8, 0.4, 0.95],
            [0.55, 0.65, 0.25],
            [0.2, 0.5, 0.7],
            [0.45, 0.3, 0.4],
          ].map((heights, i) => (
            <motion.rect
              key={i}
              x={37 + i * 27}
              y="18"
              width="18"
              height="76"
              rx="5"
              fill={["#38c86b", "#ffc078", "#b9a3ee", "#7fd99a", "#c9c6d6"][i]}
              style={{ originY: 1 }}
              initial={{ scaleY: heights[2] }}
              {...loop({ scaleY: heights }, [0, 0.5, 1])}
            />
          ))}

        {kind === "play" && (
          <>
            <rect x="106" y="42" width="66" height="30" rx="8" fill="none" stroke="#8b74cf" strokeWidth="2" strokeDasharray="5 5" />
            <motion.g
              initial={{ x: 82, y: 0 }}
              {...loop({ x: [0, 41, 82, 82], y: [0, -26, 0, 0] }, [0, 0.3, 0.55, 1], 3)}
            >
              <rect x="28" y="43" width="58" height="28" rx="7" fill="#ffe0b5" />
              <rect x="28" y="69" width="58" height="3" rx="1.5" fill="#e8954a" />
              <text x="57" y="62" textAnchor="middle" fontSize="14" fontFamily="var(--font-geist-mono)" fill="#1f1c2c">
                ing
              </text>
            </motion.g>
          </>
        )}

        {kind === "check" &&
          [0, 1, 2].map((i) => (
            <g key={i}>
              <rect x="32" y={16 + i * 28} width="136" height="22" rx="7" fill="#ffffff" stroke="#e3e2ea" />
              <circle cx="45" cy={27 + i * 28} r="5" fill="none" stroke="#b8b4c8" strokeWidth="2" />
              <rect x="58" y={24 + i * 28} width={[82, 96, 68][i]} height="6" rx="3" fill="#c9c6d6" />
              {i === 1 && (
                <motion.g initial={{ opacity: 1 }} {...loop({ opacity: [0, 0, 1, 1] }, [0, 0.35, 0.45, 1])}>
                  <rect x="32" y="44" width="136" height="22" rx="7" fill="#c4f0cf" stroke="#45b06a" />
                  <circle cx="45" cy="55" r="7" fill="#1d7040" />
                  <path d="M41.5 55l2.5 2.5 4.5-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                  <rect x="58" y="52" width="96" height="6" rx="3" fill="#1d7040" />
                </motion.g>
              )}
            </g>
          ))}
      </svg>
    </div>
  );
}
