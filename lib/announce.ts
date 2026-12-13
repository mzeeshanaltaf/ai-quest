/**
 * Reads a message out to screen readers. A live region is only reliable if it is already on the page
 * when its text changes, so there is one, made on first use, and feedback cards write into it.
 */
let region: HTMLElement | null = null;
let pending: ReturnType<typeof setTimeout> | undefined;
let queue: string[] = [];

function getRegion() {
  if (region?.isConnected) return region;
  region = document.createElement("div");
  region.setAttribute("role", "status");
  region.className = "sr-only";
  region.dataset.announcer = "";
  document.body.append(region);
  return region;
}

export function announce(message: string) {
  const target = getRegion();
  // Emptied first, so the same words twice in a row are still read.
  target.textContent = "";
  queue.push(message);
  clearTimeout(pending);
  pending = setTimeout(() => {
    target.textContent = queue.join(" ");
    queue = [];
  }, 100);
}
