/** Grading for the question types used by lesson checks and level reviews. */
import type { Question } from "@/data/types";
import { hashSeed, seededRandom, shuffle, type Rng } from "./random";

export type Response =
  | { type: "mcq"; choice: number }
  | { type: "true-false"; choice: boolean }
  | { type: "order"; items: readonly string[] }
  | { type: "match"; matches: Readonly<Record<string, string>> }
  | { type: "estimate"; value: number };

export function isCorrect(question: Question, response: Response): boolean {
  switch (question.type) {
    case "mcq":
      return response.type === "mcq" && response.choice === question.answer;
    case "true-false":
      return response.type === "true-false" && response.choice === question.answer;
    case "order":
      return (
        response.type === "order" &&
        response.items.length === question.items.length &&
        question.items.every((item, i) => response.items[i] === item)
      );
    case "match":
      return response.type === "match" && question.pairs.every((p) => response.matches[p.left] === p.right);
    case "estimate":
      return response.type === "estimate" && Math.abs(response.value - question.answer) <= question.tolerance;
  }
}

/**
 * The starting arrangement of an order or match question. The default seed comes from the question,
 * so the server and the client render the same thing. It is never already correct.
 */
export function scramble(items: readonly string[], rng: Rng = seededRandom(hashSeed(items.join("|")))): string[] {
  const out = shuffle(items, rng);
  if (out.length > 1 && out.every((item, i) => item === items[i])) out.push(out.shift()!);
  return out;
}

/** Reorders a multiple-choice question's options, keeping the answer on the right one. */
export function shuffleOptions(question: Question, rng: Rng): Question {
  if (question.type !== "mcq") return question;
  const order = shuffle(
    question.options.map((_, i) => i),
    rng,
  );
  return {
    ...question,
    options: order.map((i) => question.options[i]),
    answer: order.indexOf(question.answer),
  };
}
