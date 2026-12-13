import { describe, expect, it } from "vitest";
import type { Question } from "@/data/types";
import { isCorrect, scramble, shuffleOptions } from "./checks";
import { seededRandom } from "./random";

const mcq: Question = {
  type: "mcq",
  question: "q",
  options: [
    { text: "a", why: "" },
    { text: "b", why: "" },
    { text: "c", why: "" },
  ],
  answer: 1,
};

describe("grading", () => {
  it("multiple choice", () => {
    expect(isCorrect(mcq, { type: "mcq", choice: 1 })).toBe(true);
    expect(isCorrect(mcq, { type: "mcq", choice: 0 })).toBe(false);
  });

  it("true or false", () => {
    const q: Question = { type: "true-false", question: "q", answer: false, why: "" };
    expect(isCorrect(q, { type: "true-false", choice: false })).toBe(true);
    expect(isCorrect(q, { type: "true-false", choice: true })).toBe(false);
  });

  it("order", () => {
    const q: Question = { type: "order", question: "q", items: ["1", "2", "3"], why: "" };
    expect(isCorrect(q, { type: "order", items: ["1", "2", "3"] })).toBe(true);
    expect(isCorrect(q, { type: "order", items: ["2", "1", "3"] })).toBe(false);
    expect(isCorrect(q, { type: "order", items: ["1", "2"] })).toBe(false);
  });

  it("match", () => {
    const q: Question = {
      type: "match",
      question: "q",
      pairs: [
        { left: "a", right: "1" },
        { left: "b", right: "2" },
      ],
      why: "",
    };
    expect(isCorrect(q, { type: "match", matches: { a: "1", b: "2" } })).toBe(true);
    expect(isCorrect(q, { type: "match", matches: { a: "2", b: "1" } })).toBe(false);
    expect(isCorrect(q, { type: "match", matches: { a: "1" } })).toBe(false);
  });

  it("estimate, within the tolerance", () => {
    const q: Question = { type: "estimate", question: "q", answer: 10, tolerance: 1, min: 1, max: 30, why: "" };
    expect([8, 9, 10, 11, 12].map((value) => isCorrect(q, { type: "estimate", value }))).toEqual([
      false,
      true,
      true,
      true,
      false,
    ]);
  });
});

describe("scramble", () => {
  const items = ["read", "score", "pick", "add"];

  it("is the same every time for the same items, so server and client agree", () => {
    expect(scramble(items)).toEqual(scramble(items));
    expect([...scramble(items)].sort()).toEqual([...items].sort());
  });

  it("never starts in the right order", () => {
    for (let seed = 0; seed < 200; seed++) {
      expect(scramble(["a", "b"], seededRandom(seed))).toEqual(["b", "a"]);
    }
  });
});

describe("shuffleOptions", () => {
  it("keeps the answer on the right option", () => {
    for (let seed = 0; seed < 50; seed++) {
      const out = shuffleOptions(mcq, seededRandom(seed));
      expect(out.type === "mcq" && out.options[out.answer].text).toBe("b");
    }
  });
});
