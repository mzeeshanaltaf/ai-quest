"use client";

import { useEffect, useRef } from "react";

/**
 * Moves focus to the returned element when `key` changes, but not on first mount. For screens that
 * replace the button just pressed, so keyboard users stay inside the game.
 */
export function useFocusOnChange<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  const previous = useRef(key);
  useEffect(() => {
    if (previous.current === key) return;
    previous.current = key;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest" });
  }, [key]);
  return ref;
}
