"use client";

import { useCallback } from "react";

const FOCUSABLE = [
  'button:not(:disabled):not([aria-disabled="true"])',
  "a[href]",
  "input:not(:disabled)",
  "select:not(:disabled)",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Keeps a keyboard user inside a game or a question. Answering often removes the button that was
 * pressed, which drops focus to the page. Then focus goes to the element marked `data-focus-next`
 * (the button that moves on), else to the first control, else to the container itself, which needs
 * `tabIndex={-1}`. Returns the container's ref.
 */
export function useKeepFocus<T extends HTMLElement>() {
  return useCallback((root: T | null) => {
    if (!root) return;
    let last: Element | null = null;

    const remember = (event: FocusEvent) => {
      last = event.target as Element;
    };
    root.addEventListener("focusin", remember);

    const observer = new MutationObserver(() => {
      if (!last || last.isConnected) return;
      last = null;
      const active = document.activeElement;
      // Something else has already taken focus on purpose.
      if (active && active !== document.body) return;
      const target = root.querySelector<HTMLElement>("[data-focus-next]") ?? root.querySelector<HTMLElement>(FOCUSABLE) ?? root;
      target.focus({ preventScroll: true });
      // Only keyboard users need the page to follow.
      if (target.matches(":focus-visible")) target.scrollIntoView({ block: "nearest" });
    });
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", remember);
    };
  }, []);
}
