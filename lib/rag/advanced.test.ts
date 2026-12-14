import { describe, expect, it } from "vitest";
import { bm25Search, buildBm25, idf, terms } from "./bm25";
import { RRF_CONSTANT, rrf, weighted } from "./fusion";
import { average, hitAt, precisionAt, recallAt, reciprocalRank } from "./metrics";
import { evaluate, buildIndex, retrieve } from "./pipeline";
import { CODE_BONUS, rerank, rerankScore, TERM_BONUS } from "./rerank";
import type { Hit } from "./search";
import { embed } from "./toyEmbed";
import type { Doc, Sentence } from "./types";

describe("search terms", () => {
  it("keeps a code as one term and splits other hyphens", () => {
    expect(terms("Error E-504: order part TR-2P.")).toEqual(["error", "e-504", "order", "part", "tr-2p"]);
    expect(terms("It is water-resistant, not waterproof")).toEqual(["water", "resistant", "waterproof"]);
  });
});

describe("BM25", () => {
  const items = [{ text: "tent pole" }, { text: "tent tent" }, { text: "boots" }];
  const index = buildBm25(items);

  it("matches a hand-worked example", () => {
    // "pole" is in 1 of 3 items: idf = ln(1 + 2.5/1.5). Item 1 has 2 terms against an average of 5/3.
    expect(idf(index, "pole")).toBeCloseTo(Math.log(1 + 2.5 / 1.5), 10);
    const [pole] = bm25Search(index, "pole");
    expect(pole.item).toBe(items[0]);
    expect(pole.score).toBeCloseTo((Math.log(1 + 2.5 / 1.5) * 2.2) / (1 + 1.2 * 1.15), 10);

    // "tent" is in 2 of 3, and twice in the second item.
    const tent = bm25Search(index, "tent");
    expect(tent.map((h) => h.item)).toEqual([items[1], items[0]]);
    expect(tent[0].score).toBeCloseTo((Math.log(1.6) * 4.4) / (2 + 1.2 * 1.15), 10);
    expect(tent[1].score).toBeCloseTo((Math.log(1.6) * 2.2) / (1 + 1.2 * 1.15), 10);
  });

  it("values a rare word more and leaves out what shares none", () => {
    expect(idf(index, "pole")).toBeGreaterThan(idf(index, "tent"));
    expect(bm25Search(index, "kayak")).toEqual([]);
    expect(bm25Search(index, "tent", { allow: (i) => i === items[0] })).toHaveLength(1);
  });
});

const hits = <T>(...items: T[]): Hit<T>[] => items.map((item, i) => ({ item, score: items.length - i, rank: i + 1 }));
const [a, b, c] = ["a", "b", "c"].map((id) => ({ id }));

describe("fusion", () => {
  it("adds 1 / (60 + rank) over the lists", () => {
    const merged = rrf([hits(a, b), hits(b, c)]);
    expect(merged.map((h) => h.item.id)).toEqual(["b", "a", "c"]);
    expect(merged[0].score).toBeCloseTo(1 / (RRF_CONSTANT + 2) + 1 / (RRF_CONSTANT + 1), 12);
    expect(merged[0].ranks).toEqual([2, 1]);
    expect(merged[1].ranks).toEqual([1, undefined]);
  });

  it("rewards agreement over one first place", () => {
    const merged = rrf([hits(a, b), hits(c, b)]);
    expect(merged[0].item).toBe(b);
  });

  it("weights normalised scores, from keyword only to vector only", () => {
    const keyword = hits(a, b);
    const vector = hits(c, b, a);
    expect(weighted(keyword, vector, 0).map((h) => h.item.id)[0]).toBe("a");
    expect(weighted(keyword, vector, 1).map((h) => h.item.id)[0]).toBe("c");
    // c is missing from the keyword list, so it scores 0 there.
    expect(weighted(keyword, vector, 0).find((h) => h.item === c)!.score).toBe(0);
  });
});

describe("metrics", () => {
  const relevant = [false, true, false, true, false];

  it("matches a worked example", () => {
    expect(hitAt(relevant, 1)).toBe(0);
    expect(hitAt(relevant, 5)).toBe(1);
    expect(recallAt(relevant, 5, 3)).toBeCloseTo(2 / 3);
    expect(recallAt(relevant, 2, 3)).toBeCloseTo(1 / 3);
    expect(precisionAt(relevant, 5)).toBeCloseTo(2 / 5);
    expect(reciprocalRank(relevant)).toBe(1 / 2);
    expect(reciprocalRank([false, false])).toBe(0);
    expect(average([1, 0, 0.5])).toBeCloseTo(0.5);
  });
});

const sentence = (id: string, text: string, concepts: Sentence["concepts"]): Sentence => ({
  id,
  text,
  concepts,
  pieces: text.split(/(?= )/),
});

const doc = (id: string, sentences: Sentence[], status: "current" | "archived" = "current"): Doc => ({
  meta: { doc_id: id, title: id, format: "web", updated_at: "2026-01-01", version: "1", status, access: "public", language: "en" },
  titleConcepts: {},
  sections: [{ heading: id, sentences }],
});

const DOCS = [
  doc("delivery", [sentence("d1", "We deliver parcels to you.", { shipping: 1 })]),
  doc("poles", [sentence("p1", "Order pole set TR-2P.", { tents: 1, care: 0.5 })]),
  doc("old", [sentence("o1", "We delivered parcels by post.", { shipping: 1 })], "archived"),
];
const CHUNKING = { strategy: "sections", size: 120 } as const;
const question = { text: "Can you deliver TR-2P?", vector: embed({ shipping: 1 }) };

describe("reranking", () => {
  const index = buildIndex(DOCS, CHUNKING);

  it("counts an exact code for much more than a word", () => {
    const poles = index.chunks.find((chunk) => chunk.id === "poles#1")!;
    const scored = rerankScore(question, poles);
    expect(scored.matched).toEqual(["tr-2p"]);
    expect(scored.score).toBeCloseTo(CODE_BONUS);
    expect(CODE_BONUS).toBeGreaterThan(TERM_BONUS);
  });

  it("only reorders what it is given", () => {
    const candidates = retrieve(index, question, { search: "vector", k: 2 });
    const reordered = rerank(question, candidates);
    expect(reordered.map((h) => h.item.id).sort()).toEqual(candidates.map((h) => h.item.id).sort());
    expect(reordered.map((h) => h.rank)).toEqual([1, 2]);
    for (const hit of reordered) expect(hit.before).toBe(candidates.find((c) => c.item === hit.item)!.rank);
  });
});

describe("pipeline", () => {
  const index = buildIndex(DOCS, CHUNKING);
  const ids = (list: { item: { id: string } }[]) => list.map((h) => h.item.id);
  const filter = { status: "current" } as const;

  it("lets keyword search find the code that vector search misses", () => {
    expect(ids(retrieve(index, question, { search: "vector", k: 2 }))).not.toContain("poles#1");
    expect(ids(retrieve(index, question, { search: "keyword", k: 2 }))).toContain("poles#1");
    expect(ids(retrieve(index, question, { search: "hybrid", k: 2 }))).toContain("poles#1");
  });

  it("filters before or after ranking", () => {
    const pre = retrieve(index, question, { search: "vector", filter, k: 2 });
    const post = retrieve(index, question, { search: "vector", filter, filterMode: "post", k: 2 });
    expect(ids(pre)).toEqual(["delivery#1", "poles#1"]);
    expect(ids(post)).toEqual(["delivery#1"]);
  });

  it("scores a question set overall and by category, leaving out unanswerable ones", () => {
    const set = [
      { ...question, id: "code", category: "codes", evidence: ["p1"] },
      { id: "where", text: "Where do parcels go?", vector: embed({ shipping: 1 }), category: "other", evidence: ["d1"] },
      { id: "none", text: "Do you rent kayaks?", vector: embed({ outdoors: 1 }), category: "other", evidence: [] },
    ];
    const run = evaluate(index, set, { search: "vector", filter, k: 1 });
    expect(run.results).toHaveLength(2);
    expect(run.overall).toMatchObject({ questions: 2, hitRate: 0.5, recall: 0.5, mrr: 0.5 });
    expect(run.byCategory.codes.recall).toBe(0);
    expect(run.byCategory.other.recall).toBe(1);
  });
});
