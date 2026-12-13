"use client";

import { MotionConfig } from "motion/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";

export interface AnimState {
  /** Reduced motion is on: render a still picture, with no transitions. */
  isStatic: boolean;
  /** The clock is running: loop any extra CSS effect only then. */
  playing: boolean;
}

/**
 * The frame around every animation. An animation is a looping sequence of `frames`; this component
 * owns the clock and pauses it off-screen. With reduced motion it shows one still frame.
 */
export default function AnimFrame({
  label,
  caption,
  illustrative = false,
  frames,
  frameMs = 900,
  staticFrame,
  children,
}: {
  /** What the picture shows, for screen readers. */
  label: string;
  caption: ReactNode;
  illustrative?: boolean;
  frames: number;
  /** One duration, or one per frame. */
  frameMs?: number | ((frame: number) => number);
  /** Frame to show with reduced motion. Defaults to the last. */
  staticFrame?: number;
  children: (frame: number, state: AnimState) => ReactNode;
}) {
  const isStatic = useReducedMotionPref();
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const playing = !isStatic && !paused && inView;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const duration = typeof frameMs === "function" ? frameMs(frame) : frameMs;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setFrame((f) => (f + 1) % frames), duration);
    return () => clearTimeout(timer);
  }, [playing, frame, frames, duration]);

  const control = "inline-flex min-h-11 items-center gap-1.5 rounded-control px-3 text-sm font-semibold hover:bg-mist";

  return (
    <figure ref={ref} className="overflow-hidden rounded-card border border-line bg-white shadow-soft">
      <div role="img" aria-label={label} className="relative min-h-56 overflow-hidden p-4 sm:p-6">
        <div aria-hidden>
          <MotionConfig reducedMotion={isStatic ? "always" : "never"}>
            {children(isStatic ? (staticFrame ?? frames - 1) : frame, { isStatic, playing })}
          </MotionConfig>
        </div>
      </div>
      <figcaption className="border-t border-line px-4 py-3">
        <p className="text-[15px] leading-relaxed">{caption}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-1">
          {isStatic ? (
            <span className="min-h-11 content-center text-sm text-soft">
              Still picture: reduced motion is on.{" "}
              <Link href="/progress#settings" className="underline underline-offset-4">
                Motion settings
              </Link>
            </span>
          ) : (
            <>
              <button type="button" className={control} onClick={() => setPaused((p) => !p)}>
                {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
                {paused ? "Play" : "Pause"}
              </button>
              <button
                type="button"
                className={control}
                onClick={() => {
                  setFrame(0);
                  setPaused(false);
                }}
              >
                <RotateCcw aria-hidden className="size-4" />
                Replay
              </button>
            </>
          )}
          {illustrative && (
            <span className="ml-auto rounded-full border border-dashed border-line-strong px-2.5 py-1 text-xs font-semibold text-soft">
              Illustrative
            </span>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
