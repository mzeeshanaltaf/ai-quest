/** Umami custom events. Without the Umami script (local runs, blockers) these do nothing. */
declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string>) => unknown };
  }
}

/** Never put personal data in `data`. */
export function track(event: string, data: Record<string, string>) {
  try {
    window.umami?.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
}
