/** Every verdict the RAG Intermediate games give, held to what the engine computes. */
import { describe, expect, it } from "vitest";
import { sentenceById } from "@/data/topics/rag/corpus";
import { CLEAN_STEPS, type CleanStep } from "@/lib/rag/clean";
import * as funnel from "../anim/filterFunnelData";
import * as hop from "../anim/graphHopData";
import * as record from "../anim/vectorRecordData";
import * as sweep from "./clean-the-extract/logic";
import * as filter from "./filter-first/logic";
import * as graph from "./graph-hopper/logic";
import * as keeper from "./index-keeper/logic";
import * as tags from "./tag-the-chunk/logic";

/** Every subset of the items, the empty one included. */
const subsets = <T>(items: readonly T[]): T[][] => items.reduce<T[][]>((all, item) => [...all, ...all.map((s) => [...s, item])], [[]]);

describe("the animations' numbers", () => {
  it("GraphHop: the narrow search misses one of five, and the wider one finds it", () => {
    expect([hop.narrow.hits, hop.narrow.measured.length]).toEqual([4, 14]);
    expect([hop.wide.hits, hop.wide.measured.length]).toEqual([5, 27]);
    expect(hop.GRAPH.points).toHaveLength(60);
    expect(hop.AFTER_HOP.at(-1)!.size).toBe(hop.narrow.measured.length);
    expect(hop.BEST_AFTER_HOP).toEqual([...hop.BEST_AFTER_HOP].sort((a, b) => b - a));
  });

  it("FilterFunnel: post-filtering leaves two, pre-filtering five", () => {
    expect(funnel.UNFILTERED.map((h) => h.item.meta.access)).toContain("managers");
    expect(funnel.UNFILTERED.map((h) => h.item.meta.status)).toContain("archived");
    expect(funnel.POST).toHaveLength(2);
    expect(funnel.PRE).toHaveLength(funnel.K);
    expect(funnel.PRE.every((h) => h.item.meta.access === "public" && h.item.meta.status === "current")).toBe(true);
  });

  it("VectorRecord: the manual makes four records, and the query finds three", () => {
    expect(record.MANUAL).toHaveLength(4);
    expect(record.HITS).toHaveLength(3);
    expect(record.HITS[0].item.sentenceIds).toContain("tm-split");
  });
});

describe("Clean the Extract", () => {
  const needed: Record<string, CleanStep[]> = {
    "help-page": ["boilerplate"],
    "two-columns": ["columns", "tables"],
    "policy-pages": ["repeated", "hyphens"],
    "delivery-note": ["ocr"],
  };
  const toolSets = subsets(CLEAN_STEPS.map((s) => s.id));

  it("scores two per page", () => {
    expect(sweep.MAX_SCORE).toBe(sweep.ROUNDS.length * 2);
    expect([sweep.roundScore(1, true), sweep.roundScore(3, true), sweep.roundScore(3, false)]).toEqual([2, 1, 0]);
  });

  it.each(sweep.ROUNDS)("$id passes with exactly the tools it needs, out of all 64 choices", (round) => {
    const passing = toolSets.filter((tools) => sweep.evaluate(round, new Set(tools)).passed);
    expect(passing.map((t) => [...t].sort())).toEqual([[...needed[round.id]].sort()]);
  });

  it("shows every problem the lesson names before cleaning", () => {
    const raw = (id: string) =>
      sweep
        .evaluate(sweep.ROUNDS.find((r) => r.id === id)!, new Set())
        .lines.map((l) => l.text)
        .join("\n");
    expect(raw("help-page")).toContain("Accept cookies");
    expect(raw("two-columns")).toContain("Setting up Replacing a pole");
    expect(raw("two-columns")).toContain("Weight 2.1 kg Packed length 48 cm");
    expect(raw("policy-pages")).toContain("ad-\nvance");
    expect(raw("policy-pages")).toContain("re-\nceipt");
    expect(raw("delivery-note")).toBe("");
  });

  it("keeps the OCR mistake, flagged as unsure", () => {
    const note = sweep.ROUNDS.find((r) => r.id === "delivery-note")!;
    const words = sweep.evaluate(note, new Set(["ocr"])).lines.flatMap((l) => l.words ?? []);
    expect(words.find((w) => w.text === "0rder")!.confidence).toBeLessThan(0.8);
  });
});

describe("Tag the Chunk", () => {
  const all = new Set(tags.FIELDS.map((f) => f.id));

  it("scores one per requirement and per header", () => {
    expect(tags.MAX_SCORE).toBe(tags.REQUIREMENTS.length + tags.HEADER_ROUNDS.length);
  });

  it("takes the needed fields plus at most one, so choosing everything fails", () => {
    for (const r of tags.REQUIREMENTS) {
      expect(tags.meets(r, new Set(r.needed)), r.id).toBe(true);
      expect(tags.meets(r, new Set())).toBe(false);
      expect(tags.meets(r, all)).toBe(false);
    }
  });

  it.each(tags.HEADER_ROUNDS)("$id: the right header lifts the chunk higher than the others do", (round) => {
    const before = tags.headerRank(round);
    const ranks = round.options.map((option) => tags.headerRank(round, option));
    expect(ranks[round.right].rank).toBeLessThanOrEqual(2);
    expect(before.rank - ranks[round.right].rank).toBeGreaterThanOrEqual(2);
    ranks.forEach((r, i) => i !== round.right && expect(r.rank).toBeGreaterThan(ranks[round.right].rank));
    expect(sentenceById(round.sentenceId).text).toBe(tags.chunkText(round));
  });
});

describe("Index Keeper", () => {
  it("has six events with four operations and three situations", () => {
    expect(keeper.EVENTS).toHaveLength(6);
    for (const e of keeper.EVENTS) {
      expect(e.options).toHaveLength(4);
      expect(e.options[e.answer]).toBeDefined();
    }
    expect(keeper.MAX_SCORE).toBe(keeper.EVENTS.length + keeper.SITUATIONS.length);
  });

  it("asks for each store once, and scores only when store and reason are both right", () => {
    expect(keeper.SITUATIONS.map((s) => s.store).sort()).toEqual(["pgvector", "qdrant", "search-engine"]);
    const [first] = keeper.SITUATIONS;
    expect(keeper.situationPoint(first, first.store, first.reason)).toBe(1);
    expect(keeper.situationPoint(first, first.store, first.reason + 1)).toBe(0);
    expect(keeper.situationPoint(first, "qdrant", first.reason)).toBe(0);
  });
});

describe("Graph Hopper", () => {
  const breadths = Array.from({ length: graph.BREADTH.max }, (_, i) => i + graph.BREADTH.min);

  it("scores two per batch and one per situation", () => {
    expect(graph.MAX_SCORE).toBe(graph.BATCHES.length * 2 + graph.SITUATIONS.length);
  });

  it.each(graph.BATCHES)("$id has breadths that meet both targets, and both ends miss one", (batch) => {
    const results = breadths.map((b) => graph.measure(batch, b));
    expect(results.filter((r) => r.points === 2).length).toBeGreaterThanOrEqual(8);
    expect(results[0].found).toBe(false);
    expect(results.at(-1)!.points).toBe(1);
  });

  it("can't be passed with one breadth for every batch", () => {
    expect(breadths.some((b) => graph.BATCHES.every((batch) => graph.measure(batch, b).points === 2))).toBe(false);
  });
});

describe("Filter First", () => {
  const setups: filter.Setup[] = filter.ACCESS_CHOICES.flatMap(({ value: access }) =>
    [false, true].flatMap((currentOnly) =>
      filter.LANGUAGE_CHOICES.flatMap(({ value: language }) =>
        [false, true].flatMap((manualOnly) => (["pre", "post"] as const).map((mode) => ({ access, currentOnly, language, manualOnly, mode }))),
      ),
    ),
  );
  const best = (user: filter.Case): filter.Setup => ({
    access: user.role,
    currentOnly: true,
    language: user.language,
    manualOnly: false,
    mode: "pre",
  });

  it("scores two per user", () => {
    expect(filter.MAX_SCORE).toBe(filter.CASES.length * 2);
  });

  it.each(filter.CASES)("$id: the right filter scores 2, and any leak scores 0", (user) => {
    expect(filter.runCase(user, best(user)).points).toBe(2);
    for (const setup of setups) {
      const result = filter.runCase(user, setup);
      if (result.leaked.length > 0) expect(result.points).toBe(0);
    }
    // A manager may see everything, so for them the starting setup can be enough.
    if (user.role !== "manager") expect(filter.runCase(user, filter.START).points).toBeLessThan(2);
  });

  it("can starve a post-filtered search", () => {
    const german = filter.CASES.find((c) => c.id === "de")!;
    const post = filter.runCase(german, { ...best(german), mode: "post" });
    expect(post.hits).toEqual([]);
    expect(post.points).toBe(1);
  });

  it("can't be won with one filter for everyone", () => {
    expect(setups.some((setup) => filter.CASES.every((user) => filter.runCase(user, setup).points === 2))).toBe(false);
  });
});
