"use client";

import { useSyncExternalStore } from "react";
import { useProgress } from "@/store/progress";
import { useHydrated } from "./useHydrated";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** True when motion should be still. The in-app setting overrides the system preference. */
export function useReducedMotionPref() {
  const system = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  const hydrated = useHydrated();
  const setting = useProgress((s) => s.settings.reducedMotion);
  if (!hydrated || setting === "system") return system;
  return setting === "on";
}
