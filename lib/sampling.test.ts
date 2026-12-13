import { describe, expect, it } from "vitest";
import { seededRandom } from "./random";
import { byProbability, distribution, formatPercent, sample, softmax, topK } from "./sampling";

const LOGITS = [3.2, 2.9, 1.9, 1.6, 1.4, 0.6, -0.5, -1.0, -1.2];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const entropy = (probs: number[]) => -sum(probs.map((p) => (p > 0 ? p * Math.log(p) : 0)));
const keptCount = (temperature: number, topP: number) => distribution(LOGITS, temperature, topP).kept.filter(Boolean).length;

describe("softmax and temperature", () => {
  it("is the argmax at temperature 0", () => {
    expect(softmax(LOGITS, 0)).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(distribution([1, 5, 2], 0).final).toEqual([0, 1, 0]);
  });

  it("gets more spread out as temperature rises", () => {
    const entropies = [0.25, 0.5, 1, 1.5, 2].map((t) => entropy(softmax(LOGITS, t)));
    expect([...entropies].sort((a, b) => a - b)).toEqual(entropies);
    expect(new Set(entropies).size).toBe(entropies.length);
  });

  it("adds up to 1 at any setting", () => {
    for (const t of [0, 0.05, 0.7, 1, 2]) {
      for (const p of [0.05, 0.5, 0.9, 1]) expect(sum(distribution(LOGITS, t, p).final)).toBeCloseTo(1, 10);
    }
  });

  it("never overflows on large scores", () => {
    expect(sum(softmax([4000, 3999], 0.05))).toBeCloseTo(1, 10);
  });
});

describe("top-p", () => {
  it("keeps the smallest set of top tokens whose total reaches p", () => {
    for (const p of [0.05, 0.3, 0.5, 0.75, 0.9, 0.99]) {
      const { raw, kept } = distribution(LOGITS, 1, p);
      const order = byProbability(raw);
      const count = kept.filter(Boolean).length;
      // The kept ones are exactly the most likely `count`.
      expect(order.slice(0, count).every((i) => kept[i])).toBe(true);
      expect(sum(order.slice(0, count).map((i) => raw[i]))).toBeGreaterThanOrEqual(p - 1e-9);
      expect(sum(order.slice(0, count - 1).map((i) => raw[i]))).toBeLessThan(p);
    }
  });

  it("matches the curriculum's example", () => {
    const logits = [0.5, 0.3, 0.15, 0.05].map(Math.log);
    expect(distribution(logits, 1, 0.8).kept).toEqual([true, true, false, false]);
  });

  it("keeps everything at p = 1, however small", () => {
    expect(keptCount(1, 1)).toBe(LOGITS.length);
    expect(keptCount(0.05, 1)).toBe(LOGITS.length);
  });

  it("keeps fewer tokens when the model is more confident", () => {
    expect(keptCount(0.3, 0.9)).toBeLessThan(keptCount(1.5, 0.9));
  });
});

describe("top-k", () => {
  it("keeps the k most likely and rescales them", () => {
    const result = topK([0.1, 0.5, 0.15, 0.25], 2);
    expect(result.kept).toEqual([false, true, false, true]);
    expect(result.final[1]).toBeCloseTo(2 / 3);
    expect(sum(result.final)).toBeCloseTo(1);
  });

  it("always keeps at least one", () => {
    expect(topK([0.6, 0.4], 0).final).toEqual([1, 0]);
  });
});

describe("sample", () => {
  it("picks by the random draw, and never a token with no chance", () => {
    const probs = [0, 0.7, 0.3, 0];
    expect(sample(probs, () => 0)).toBe(1);
    expect(sample(probs, () => 0.69)).toBe(1);
    expect(sample(probs, () => 0.71)).toBe(2);
    expect(sample(probs, () => 1)).toBe(2);
  });

  it("roughly follows the probabilities", () => {
    const rng = seededRandom(7);
    const picks = Array.from({ length: 5000 }, () => sample([0.8, 0.2], rng));
    expect(picks.filter((i) => i === 0).length / picks.length).toBeCloseTo(0.8, 1);
  });
});

describe("formatPercent", () => {
  it("shows slivers as possible", () => {
    expect([0, 0.0002, 0.05, 0.4, 0.999].map(formatPercent)).toEqual(["0%", "<0.1%", "5.0%", "40%", "100%"]);
  });
});
