import { describe, expect, it } from "vitest";
import { chunkDocument } from "./chunk";
import { covers, isRelevant, search } from "./search";
import { asOtherModel, CONCEPTS, embed, embedChunk } from "./toyEmbed";
import type { Doc, Sentence } from "./types";
import { cosine, dot, mean, norm, normalize } from "./vectors";

/** A sentence of `count` one-letter tokens. */
const sentence = (id: string, count: number, concepts: Sentence["concepts"]): Sentence => {
  const pieces = Array.from({ length: count }, (_, i) => (i === 0 ? id : ` ${id}${i}`));
  return { id, text: pieces.join(""), concepts, pieces };
};

const doc: Doc = {
  meta: { doc_id: "d", title: "D", format: "web", updated_at: "2026-01-01", version: "1", status: "current", access: "public", language: "en" },
  titleConcepts: { money: 1 },
  sections: [
    { heading: "One", sentences: [sentence("a", 6, { returns: 1 }), sentence("b", 6, { returns: 1, time: 1 })] },
    { heading: "Two", page: 2, sentences: [sentence("c", 6, { tents: 1 })] },
    { heading: "Table", table: true, sentences: [sentence("t", 8, { boots: 1 }), sentence("u", 8, { boots: 1 })] },
  ],
};

const ids = (chunks: ReturnType<typeof chunkDocument>) => chunks.map((c) => c.parts.map((p) => p.sentenceId + (p.whole ? "" : "~")).join(""));

describe("vectors", () => {
  it("normalise, multiply and compare", () => {
    expect(normalize([3, 4])).toEqual([0.6, 0.8]);
    expect(normalize([0, 0])).toEqual([0, 0]);
    expect(dot([1, 2], [3, 4])).toBe(11);
    expect(cosine([1, 0], [2, 0])).toBe(1);
    expect(cosine([1, 0], [0, 1])).toBe(0);
    expect(cosine([0, 0], [1, 1])).toBe(0);
    expect(mean([[2, 0], [0, 2]])).toEqual([1, 1]);
    expect(mean([[4, 0], [0, 4]], [3, 1])).toEqual([3, 1]);
  });

  it("rank the same way by cosine and by dot product once normalised", () => {
    const query = embed({ returns: 1, time: 1 });
    for (const concepts of [{ returns: 1 }, { time: 1, tents: 1 }]) {
      const v = embed(concepts);
      expect(dot(query, v)).toBeCloseTo(cosine(query, v));
    }
  });
});

describe("the toy embedding", () => {
  it("has ten named dimensions and unit vectors", () => {
    expect(CONCEPTS).toHaveLength(10);
    expect(norm(embed({ returns: 3, boots: 1 }))).toBeCloseTo(1);
  });

  it("blurs a chunk that mixes topics, so a focused one scores higher", () => {
    const question = embed({ returns: 1 });
    const focused = embedChunk([{ returns: 1 }, { returns: 1 }]);
    const mixed = embedChunk([{ returns: 1 }, { tents: 1 }, { boots: 1 }, { shipping: 1 }]);
    expect(cosine(question, focused)).toBeCloseTo(1);
    expect(cosine(question, mixed)).toBeCloseTo(0.5);
  });

  it("adds a contextual header to the mean", () => {
    const question = embed({ money: 1 });
    expect(cosine(question, embedChunk([{ returns: 1 }], undefined, { money: 1 }))).toBeGreaterThan(
      cosine(question, embedChunk([{ returns: 1 }])),
    );
  });

  it("stands in for a second model whose vectors don't compare with the first's", () => {
    const v = embed({ returns: 1, time: 0.5 });
    expect(norm(asOtherModel(v))).toBeCloseTo(1);
    expect(cosine(asOtherModel(v), asOtherModel(v))).toBeCloseTo(1);
    expect(cosine(asOtherModel(v), v)).toBeLessThan(0.3);
  });
});

describe("chunking", () => {
  it("cuts every N tokens, mid-sentence included", () => {
    const chunks = chunkDocument(doc, { strategy: "fixed", size: 9 });
    expect(ids(chunks).slice(0, 2)).toEqual(["ab~", "b~c"]);
    expect(chunks.every((c) => c.tokens <= 9)).toBe(true);
    expect(chunks.reduce((n, c) => n + c.tokens, 0)).toBe(34);
    // Half a sentence is no evidence.
    expect(chunks[0].sentenceIds).toEqual(["a"]);
  });

  it("repeats the end of a fixed chunk when overlap is on", () => {
    const chunks = chunkDocument(doc, { strategy: "fixed", size: 10, overlap: 4 });
    expect(chunks[0].text.endsWith("b3")).toBe(true);
    expect(chunks[1].text.startsWith("b")).toBe(true);
    expect(chunks.at(-1)!.text.endsWith("u7")).toBe(true);
  });

  it("packs whole sentences, across headings", () => {
    expect(ids(chunkDocument(doc, { strategy: "sentences", size: 18 }))).toEqual(["abc", "tu"]);
    expect(ids(chunkDocument(doc, { strategy: "sentences", size: 12 }))).toEqual(["ab", "c", "t", "u"]);
    // A sentence longer than the size stays whole.
    expect(ids(chunkDocument(doc, { strategy: "sentences", size: 3 }))).toEqual(["a", "b", "c", "t", "u"]);
  });

  it("repeats the last sentence when overlap is on, if it fits", () => {
    expect(ids(chunkDocument(doc, { strategy: "sentences", size: 12, overlap: 2 }))).toEqual(["ab", "bc", "t", "u"]);
  });

  it("keeps sections apart and tables whole", () => {
    const chunks = chunkDocument(doc, { strategy: "sections", size: 6 });
    expect(ids(chunks)).toEqual(["a", "b", "c", "tu"]);
    expect(chunks.map((c) => c.section)).toEqual(["One", "One", "Two", "Table"]);
    expect(chunks[2].page).toBe(2);
  });

  it("keeps the document's metadata and stable IDs", () => {
    const chunks = chunkDocument(doc, { strategy: "sections", size: 100 });
    expect(chunks.map((c) => c.id)).toEqual(["d#1", "d#2", "d#3"]);
    expect(chunks.every((c) => c.meta === doc.meta)).toBe(true);
  });
});

describe("search", () => {
  const items = [
    { id: "far", vector: [0, 1] },
    { id: "near", vector: [1, 0] },
    { id: "twin", vector: [2, 0] },
  ];

  it("ranks by cosine, keeping the order of ties", () => {
    expect(search([1, 0], items).map((h) => [h.item.id, h.rank])).toEqual([["near", 1], ["twin", 2], ["far", 3]]);
  });

  it("returns k results even when nothing is relevant, unless a threshold says otherwise", () => {
    expect(search([0, -1], items, { k: 2 })).toHaveLength(2);
    expect(search([0, -1], items, { k: 2, threshold: 0.5 })).toEqual([]);
  });

  it("knows whether chunks hold the evidence", () => {
    const chunks = chunkDocument(doc, { strategy: "sections", size: 100 });
    expect(isRelevant(chunks[0], ["b", "c"])).toBe(true);
    expect(covers(chunks.slice(0, 1), ["b", "c"])).toBe(false);
    expect(covers(chunks.slice(0, 2), ["b", "c"])).toBe(true);
    expect(covers(chunks, [])).toBe(false);
  });
});
