// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { initialFlow } from "@/lib/lessonFlow";
import Check from "./Check";
import CheckSet from "./CheckSet";
import { LessonContext, StepContext } from "./context";

beforeAll(() => {
  // jsdom has no innerText, which Feedback reads to announce itself.
  Object.defineProperty(HTMLElement.prototype, "innerText", { get() { return this.textContent; }, configurable: true });
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | undefined;
afterEach(() => act(() => root?.unmount()));

function mount(resolve = vi.fn(), recordFirstTry = vi.fn()) {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  const tf = (q: string) => <Check type="true-false" question={q} answer={true} why="because" />;
  act(() =>
    root!.render(
      <LessonContext
        value={{
          lessonId: "llm-fundamentals/beginner/tokens",
          steps: [],
          flow: initialFlow,
          resolve,
          recordFirstTry,
          continueLesson: () => {},
        }}
      >
        <StepContext value={{ index: 2, revealed: true }}>
          <CheckSet>
            {tf("First?")}
            {tf("Second?")}
            {tf("Third?")}
          </CheckSet>
        </StepContext>
      </LessonContext>,
    ),
  );
  const click = (label: string) =>
    act(() => {
      [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === label && !b.closest("[hidden]"))!.click();
    });
  return { host, click, resolve, recordFirstTry };
}

describe("CheckSet", () => {
  it("shows one question at a time and the total up front", () => {
    const { host } = mount();
    expect(host.textContent).toContain("Question 1 of 3");
    expect(host.querySelectorAll("ol[aria-label='Questions'] button")).toHaveLength(3);
    expect(host.querySelector("[tabindex='-1']:not([hidden])")?.textContent).toContain("First?");
  });

  it("keeps later questions locked until the current one is answered, then offers Next", () => {
    const { host, click } = mount();
    const tabs = () => [...host.querySelectorAll("ol[aria-label='Questions'] button")];
    expect(tabs()[1].getAttribute("aria-disabled")).toBe("true");
    expect(host.textContent).not.toContain("Next question");
    click("True");
    expect(host.textContent).toContain("Next question");
    expect(tabs()[1].getAttribute("aria-disabled")).toBe("false");
  });

  it("reports each first try by position and resolves the step after the last answer", () => {
    const { host, click, resolve, recordFirstTry } = mount();
    click("True");
    click("Next question");
    expect(host.textContent).toContain("Question 2 of 3");
    click("True");
    click("Next question");
    expect(resolve).not.toHaveBeenCalled();
    click("True");
    expect(recordFirstTry.mock.calls).toEqual([
      [2, true, 0],
      [2, true, 1],
      [2, true, 2],
    ]);
    expect(resolve).toHaveBeenCalledExactlyOnceWith(2);
    expect(host.textContent).not.toContain("Next question");
  });
});
