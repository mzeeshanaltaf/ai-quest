import { describe, expect, it } from "vitest";
import { SENTENCES } from "@/components/anim/tokenStreamData";
import { TEASER_PHRASE } from "@/components/landing/teaserPhrase";
import { BEGINNER_REVIEW } from "@/data/topics/llm-fundamentals/reviews/beginner";
import { tokenize } from "@/lib/tokenizer";
import { ANSWERS } from "./fact-or-fabrication/config";
import { answerPoints, MAX_SCORE as FACT_MAX, totalScore } from "./fact-or-fabrication/logic";
import { formatScore } from "./kit/types";
import { ROUNDS, SENTENCE } from "./next-token-roulette/config";
import { pickScore, SENTENCE_PICKS, sentenceScore } from "./next-token-roulette/logic";
import { GUESS_MAX, PHRASES } from "./token-ninja/config";
import { guessScore } from "./token-ninja/logic";

describe("Token Ninja", () => {
  it("scores exact, close and far guesses", () => {
    expect([6, 7, 8, 9].map((g) => guessScore(g, 7))).toEqual([0.5, 1, 0.5, 0]);
  });

  it("allows 2 off from 10 tokens up", () => {
    expect([9, 11, 12, 13, 14].map((g) => guessScore(g, 12))).toEqual([0, 0.5, 1, 0.5, 0.5]);
    expect(guessScore(8, 10)).toBe(0.5);
    expect(guessScore(7, 9)).toBe(0);
  });

  it("has 8 phrases whose counts fit the guess slider", async () => {
    const counts = await Promise.all(PHRASES.map(async (p) => (await tokenize(p.text)).count));
    expect(PHRASES).toHaveLength(8);
    expect(counts.every((c) => c >= 1 && c <= GUESS_MAX)).toBe(true);
    // The notes and lessons quote these.
    expect(counts).toEqual([13, 10, 12, 16, 7, 9, 13, 8]);
  });
});

describe("token counts the content states", () => {
  const texts = async (text: string) => (await tokenize(text)).tokens.map((t) => t.text);

  it("TokenStream's written-out splits match the tokenizer", async () => {
    for (const { text, pieces } of SENTENCES) {
      const { tokens } = await tokenize(text);
      expect(tokens.map((t) => ({ text: t.text, ...(t.part ? { part: t.part } : {}) }))).toEqual(pieces);
    }
  });

  it("matches the lessons on long words and strawberry", async () => {
    expect((await tokenize("hello")).count).toBe(1);
    expect((await tokenize("antidisestablishmentarianism")).count).toBe(6);
    expect(await texts("strawberry")).toEqual(["st", "raw", "berry"]);
    expect(await texts(" strawberry")).toEqual([" strawberry"]);
  });

  it("matches the review's count question", async () => {
    const question = BEGINNER_REVIEW.find((q) => q.id === "count-guess")!;
    expect(question.type === "estimate" && question.answer).toBe(
      (await tokenize("The quick brown fox jumps over the lazy dog.")).count,
    );
  });

  it("still has the landing teaser's phrase", () => {
    expect(TEASER_PHRASE.length).toBeGreaterThan(0);
  });
});

describe("Next-Token Roulette", () => {
  it("scores the top two words", () => {
    const [{ candidates }] = ROUNDS;
    expect(candidates.map((c) => pickScore(candidates, c.word))).toEqual([1, 0.5, 0, 0]);
  });

  it("rounds the sentence round to a half point", () => {
    expect(sentenceScore([1, 1, 1, 1])).toBe(1);
    expect(sentenceScore([1, 0.5, 0, 0])).toBe(0.5);
    expect(sentenceScore([0, 0, 0, 0])).toBe(0);
  });

  it.each(ROUNDS)("$prompt: 4 candidates, most likely first, at most 100%", ({ candidates }) => {
    expect(candidates).toHaveLength(4);
    expect([...candidates].sort((a, b) => b.p - a.p)).toEqual(candidates);
    expect(candidates.reduce((s, c) => s + c.p, 0)).toBeLessThanOrEqual(1);
  });

  it("can always build a whole sentence, whatever is picked", () => {
    const walk = (node: string, depth: number) => {
      const choices = SENTENCE.nodes[node];
      expect(choices, node).toHaveLength(4);
      expect(new Set(choices.map((c) => c.word)).size).toBe(4);
      expect(choices.reduce((s, c) => s + c.p, 0)).toBeLessThanOrEqual(1);
      if (depth === SENTENCE_PICKS - 1) return;
      for (const choice of choices) walk(choice.next!, depth + 1);
    };
    walk(SENTENCE.start, 0);
  });
});

describe("Fact or Fabrication", () => {
  it("has 6 answers with 1 or 2 made-up claims each", () => {
    expect(ANSWERS).toHaveLength(6);
    for (const answer of ANSWERS) {
      const made = answer.claims.filter((c) => c.fabricated).length;
      expect(made === 1 || made === 2).toBe(true);
    }
    expect(FACT_MAX).toBe(7);
  });

  it("adds 1 per fabrication and takes ½ per true claim flagged", () => {
    const answer = ANSWERS[1];
    expect(answerPoints(answer, new Set([1, 3]))).toBe(2);
    expect(answerPoints(answer, new Set([1, 0]))).toBe(0.5);
    expect(answerPoints(answer, new Set([0, 2]))).toBe(-1);
  });

  it("never goes below zero", () => {
    expect(totalScore([-1, -0.5])).toBe(0);
    expect(totalScore([2, -0.5])).toBe(1.5);
  });
});

describe("formatScore", () => {
  it("writes halves", () => {
    expect([0, 0.5, 4, 4.5].map(formatScore)).toEqual(["0", "½", "4", "4½"]);
  });
});
