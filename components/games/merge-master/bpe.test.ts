import { describe, expect, it } from "vitest";
import { corpusScore, fewestMerges, greedyMerges, merge, mergeWord, pairCounts, toCorpus, totalTokens } from "./bpe";
import { LEVELS } from "./config";

const corpus = toCorpus([
  ["hug", 4],
  ["pug", 2],
]);

describe("toy BPE", () => {
  it("counts tokens and pairs by how often each word appears", () => {
    expect(totalTokens(corpus)).toBe(18);
    expect(pairCounts(corpus)[0]).toEqual({ left: "u", right: "g", count: 6 });
  });

  it("merges a pair everywhere", () => {
    const merged = merge(corpus, "u", "g");
    expect(merged.map((w) => w.pieces)).toEqual([
      ["h", "ug"],
      ["p", "ug"],
    ]);
    expect(totalTokens(merged)).toBe(12);
  });

  it("merges without overlapping", () => {
    expect(mergeWord(["a", "a", "a"], "a", "a")).toEqual(["aa", "a"]);
  });
});

describe("Merge Master's corpora", () => {
  it.each(LEVELS)("$title: par is the fewest merges, and greedy reaches it", ({ corpus, target, par }) => {
    expect(greedyMerges(corpus, target)).toBe(par);
    expect(fewestMerges(corpus, target)).toBe(par);
  });

  it("scores against par", () => {
    expect([3, 4, 5, 9].map((merges) => corpusScore(merges, 3))).toEqual([3, 2, 1, 1]);
  });
});
