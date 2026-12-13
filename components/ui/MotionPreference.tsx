"use client";

import { useEffect } from "react";
import { useProgress } from "@/store/progress";

/**
 * Puts the in-app motion setting on <html>, where the `motion-safe` and `motion-reduce` variants
 * (globals.css) read it. Code-driven motion reads `useReducedMotionPref()` instead.
 */
export default function MotionPreference() {
  const setting = useProgress((s) => s.settings.reducedMotion);
  useEffect(() => {
    const root = document.documentElement;
    if (setting === "system") delete root.dataset.motion;
    else root.dataset.motion = setting === "on" ? "reduce" : "allow";
  }, [setting]);
  return null;
}
