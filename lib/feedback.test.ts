// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { createFeedback } from "./feedback";

const LESSON = "llm-fundamentals/beginner/tokens";

const stub = () => {
  const track = vi.fn();
  window.umami = { track };
  return track;
};

afterEach(() => {
  delete window.umami;
});

describe("lesson feedback", () => {
  it("sends one event with the lesson, rating and reason", () => {
    const track = stub();
    const feedback = createFeedback(LESSON);
    feedback.rate("up");
    feedback.send("loved-game");
    feedback.send();
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("lesson-feedback", { lessonId: LESSON, rating: "up", reason: "loved-game" });
  });

  it("sends `none` when the reader leaves without a reason", () => {
    const track = stub();
    const feedback = createFeedback(LESSON);
    feedback.rate("down");
    feedback.send();
    expect(track).toHaveBeenCalledWith("lesson-feedback", { lessonId: LESSON, rating: "down", reason: "none" });
  });

  it("sends nothing without a rating", () => {
    const track = stub();
    createFeedback(LESSON).send("too-hard");
    expect(track).not.toHaveBeenCalled();
  });

  it("does nothing when Umami is absent or broken", () => {
    const feedback = createFeedback(LESSON);
    feedback.rate("up");
    expect(() => feedback.send()).not.toThrow();

    window.umami = {
      track: () => {
        throw new Error("blocked");
      },
    };
    feedback.rate("up");
    expect(() => feedback.send()).not.toThrow();
  });
});
