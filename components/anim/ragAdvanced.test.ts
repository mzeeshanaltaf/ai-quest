/** What the Advanced RAG animations show, held to the engine. */
import { describe, expect, it } from "vitest";
import * as cite from "./citeData";
import * as knowledge from "./knowledgeData";
import * as merge from "./mergeData";
import * as recall from "./recallData";
import * as shuffle from "./shuffleData";

describe("TwoListsMerge", () => {
  const holds = (hit: { item: { sentenceIds: readonly string[] } }) => hit.item.sentenceIds.includes(merge.ANSWER_ID);

  it("has the code first by keyword, not by vector, and first once merged", () => {
    expect(holds(merge.KEYWORD[0])).toBe(true);
    expect(holds(merge.VECTOR[0])).toBe(false);
    expect(holds(merge.MERGED[0])).toBe(true);
    expect(merge.MERGED[0].score).toBeGreaterThan(merge.MERGED[1].score);
    expect(merge.PARTS.reduce((sum, p) => sum + p.adds, 0)).toBeCloseTo(merge.MERGED[0].score, 12);
  });
});

describe("RerankShuffle", () => {
  it("drops the first candidate and sends the chunk with the answer first", () => {
    expect(shuffle.CANDIDATES).toHaveLength(10);
    expect(shuffle.FIRST_ENDS_AT).toBeGreaterThanOrEqual(5);
    expect(shuffle.RERANKED[0].item.sentenceIds).toContain("sh-late");
  });
});

describe("CiteTrail", () => {
  it("finds each supported span in its cited source, and leaves the third with none", () => {
    for (const sentence of cite.ANSWER) if (sentence.span) expect(cite.SOURCES[sentence.cite - 1].text).toContain(sentence.span);
    expect(cite.ANSWER.map((s) => s.span !== null)).toEqual([true, true, false]);
    for (const source of cite.SOURCES) expect(source.text).not.toContain("same day");
  });
});

describe("RecallMeter", () => {
  it("shows each setup winning a different category", () => {
    expect(recall.A.results).toHaveLength(6);
    expect(recall.B.byCategory["Exact codes"].recall).toBeGreaterThan(recall.A.byCategory["Exact codes"].recall);
    expect(recall.A.byCategory.Paraphrases.recall).toBeGreaterThan(recall.B.byCategory.Paraphrases.recall);
    expect(recall.after(6)).toEqual(recall.A.overall);
  });
});

describe("KnowledgePipeline", () => {
  it("answers the staff question from the expense policy", () => {
    expect(knowledge.STAFF_HITS.flatMap((h) => h.item.sentenceIds)).toContain("ex-receipt");
  });

  it("strikes out what the customer may not see, the pay bands among it", () => {
    expect(knowledge.STRUCK.map((h) => h.item.meta.doc_id)).toContain("pay-bands");
    expect(knowledge.STRUCK).toHaveLength(knowledge.UNFILTERED.length);
  });
});
