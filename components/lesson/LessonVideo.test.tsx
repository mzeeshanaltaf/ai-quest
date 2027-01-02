// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import type { LessonId } from "@/data/types";
import LessonVideo from "./LessonVideo";

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root;
let host: HTMLElement;
const umami = { track: vi.fn() };

beforeEach(() => {
  umami.track.mockClear();
  window.umami = umami;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const show = (slug: string, youtubeId: string) => {
  const lessonId: LessonId = `llm-fundamentals/beginner/${slug}`;
  act(() => root.render(<LessonVideo key={lessonId} lessonId={lessonId} title={slug} video={{ youtubeId, seconds: 222 }} />));
};
const press = () => act(() => host.querySelector("button")!.click());

it("loads nothing from YouTube before play is pressed", () => {
  show("tokens", "KEuYpMXsD0g");
  expect(host.textContent).toContain("3\u00a0min\u00a042\u00a0s");
  expect(host.querySelector("iframe, img, link, script")).toBeNull();
  expect(umami.track).not.toHaveBeenCalled();
});

it("replaces the card with the focused player and records one event", () => {
  show("tokens", "KEuYpMXsD0g");
  press();
  const iframe = host.querySelector("iframe")!;
  expect(iframe.src).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/KEuYpMXsD0g\?autoplay=1/);
  expect(iframe.title).toBe("Video: tokens");
  // YouTube's own "Copy link" button fails without it.
  expect(iframe.getAttribute("allow")).toContain("clipboard-write");
  expect(iframe.getAttribute("referrerpolicy")).toBe("strict-origin-when-cross-origin");
  expect(document.activeElement).toBe(iframe);
  expect(host.querySelector("button")).toBeNull();
  expect(umami.track.mock.calls).toEqual([["video-play", { lessonId: "llm-fundamentals/beginner/tokens" }]]);
});

it("shows the next lesson's card, not the previous player", () => {
  show("tokens", "KEuYpMXsD0g");
  press();
  show("tokenization", "g7EcgdwBfq4");
  expect(host.querySelector("iframe")).toBeNull();
  expect(host.querySelector("a")!.href).toContain("g7EcgdwBfq4");
});
