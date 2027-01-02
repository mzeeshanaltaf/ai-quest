// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { LessonId } from "@/data/types";
import type { StepInfo } from "@/lib/lessonFlow";
import { useProgress } from "@/store/progress";
import LessonPlayer from "./LessonPlayer";

const lessonId: LessonId = "llm-fundamentals/beginner/what-llms-are";
const steps: StepInfo[] = ["One", "Two", "Three", "Four", "Five"].map((title) => ({ kind: "explain", title }));

/** Reports to the newest observer that the end of the step is, or isn't, on screen. */
let see: (...visible: boolean[]) => void;
let root: Root;
let host: HTMLElement;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  see = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        see = (...visible) => callback(visible.map((isIntersecting) => ({ isIntersecting })));
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  useProgress.getState().resetProgress();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const mount = () =>
  act(() =>
    root.render(
      <LessonPlayer lessonId={lessonId} steps={steps} next={{ href: "/learn", label: "Next" }}>
        <p>Steps</p>
      </LessonPlayer>,
    ),
  );
const scroll = (...visible: boolean[]) =>
  act(() => {
    see(...visible);
    vi.advanceTimersByTime(400);
  });

it("opens the next step on a first visit, without offering to resume", () => {
  mount();
  scroll(true);
  expect(host.textContent).toContain("Step 2 of 5");
  expect(host.textContent).not.toContain("You stopped at");
});

it("keeps opening steps while the resume offer is ignored, and drops it at the saved step", () => {
  useProgress.getState().markStep(lessonId, 2);
  mount();
  expect(host.textContent).toContain("You stopped at step 3 of 5");
  scroll(true);
  expect(host.textContent).toContain("Step 2 of 5");
  expect(host.textContent).toContain("You stopped at step 3 of 5");
  scroll(true);
  expect(host.textContent).toContain("Step 3 of 5");
  expect(host.textContent).not.toContain("You stopped at");
});

it("opens steps in a finished lesson too, up to the end", () => {
  useProgress.getState().markStep(lessonId, 4);
  useProgress.getState().completeLesson(lessonId);
  mount();
  expect(host.textContent).toContain("You've finished this lesson.");
  for (let i = 0; i < 4; i++) scroll(true);
  expect(host.textContent).toContain("Lesson complete");
  expect(host.textContent).not.toContain("You've finished this lesson.");
});

it("goes by the latest change when several arrive together", () => {
  mount();
  scroll(true, false);
  expect(host.textContent).toContain("Step 1 of 5");
  scroll(false, true);
  expect(host.textContent).toContain("Step 2 of 5");
});
