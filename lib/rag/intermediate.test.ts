import { describe, expect, it } from "vitest";
import { buildGraph, distance, exact, makePoints, recall, runBatch, searchGraph } from "./ann";
import { clean, dropRepeated, idleSteps, joinHyphenated, passes, readAcross, readColumns, tableRows, type LayoutBox } from "./clean";
import { ACCESS, filteredSearch, leaks, matches } from "./filter";
import type { Chunk, DocMeta } from "./types";

describe("cleaning", () => {
  const boxes: LayoutBox[] = [
    { x: 0, y: 0, text: "left one" },
    { x: 0, y: 1, text: "left two" },
    { x: 1, y: 0, text: "right one" },
    { x: 1, y: 1, text: "right two" },
  ];

  it("interleaves columns when read across, and not when read by column", () => {
    expect(readAcross(boxes)).toEqual(["left one right one", "left two right two"]);
    expect(readColumns(boxes)).toEqual(["left one", "left two", "right one", "right two"]);
  });

  it("puts each table row on its own line", () => {
    const cells = [
      { x: 0, y: 5, text: "Weight", cell: true },
      { x: 1, y: 5, text: "2 kg", cell: true },
    ];
    expect(tableRows(cells)).toEqual(["Weight: 2 kg"]);
  });

  it("drops lines repeated across pages, page numbers aside", () => {
    const lines = [
      { page: 1, text: "Header" },
      { page: 1, text: "Body one" },
      { page: 1, text: "Page 1" },
      { page: 2, text: "Header" },
      { page: 2, text: "Page 2" },
    ];
    expect(dropRepeated(lines).map((l) => l.text)).toEqual(["Body one"]);
  });

  it("joins a word split by a hyphen, and leaves other dashes alone", () => {
    const join = (...text: string[]) => joinHyphenated(text.map((t) => ({ text: t }))).map((l) => l.text);
    expect(join("deliv-", "ery today")).toEqual(["delivery today"]);
    expect(join("A -", "dash")).toEqual(["A -", "dash"]);
    expect(join("Model X-", "Ray")).toEqual(["Model X-", "Ray"]);
  });

  it("reads nothing from a scan without OCR", () => {
    const scan = { kind: "scan" as const, lines: [[{ text: "hello", confidence: 0.9 }]] };
    expect(clean(scan, new Set())).toEqual([]);
    expect(clean(scan, new Set(["ocr"])).map((l) => l.text)).toEqual(["hello"]);
  });

  it("names the tools that changed nothing", () => {
    const page = { kind: "text" as const, lines: [{ element: "nav" as const, text: "Menu" }, { text: "Words" }] };
    expect(idleSteps(page, new Set(["boilerplate", "hyphens", "ocr"]))).toEqual(["hyphens", "ocr"]);
  });

  it("checks for text that is gone, reads whole or is a line", () => {
    const lines = [{ text: "one two" }, { text: "three" }];
    expect(passes({ kind: "gone", label: "", text: "two" }, lines)).toBe(false);
    expect(passes({ kind: "reads", label: "", text: "two three" }, lines)).toBe(true);
    expect(passes({ kind: "line", label: "", text: "three" }, lines)).toBe(true);
    expect(passes({ kind: "line", label: "", text: "two" }, lines)).toBe(false);
  });
});

describe("the graph index", () => {
  const points = makePoints(200, 42, 8, 14);
  const graph = buildGraph(points, 3);
  const queries = Array.from({ length: 30 }, (_, i) => ({ x: 10 + ((i * 37) % 80), y: 10 + ((i * 53) % 80) }));

  it("makes the same points from the same seed", () => {
    expect(makePoints(200, 42, 8, 14)).toEqual(points);
    expect(makePoints(200, 43, 8, 14)).not.toEqual(points);
  });

  it("links both ways, to at least three points", () => {
    graph.links.forEach((links, i) => {
      expect(links.length).toBeGreaterThanOrEqual(3);
      for (const j of links) expect(graph.links[j]).toContain(i);
    });
  });

  it("finds exact neighbours nearest first", () => {
    const top = exact(points, queries[0], 5);
    const distances = top.map((i) => distance(queries[0], points[i]));
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });

  it("can miss at breadth 1, and finds everything when the breadth covers the graph", () => {
    expect(runBatch(graph, queries, 5, 1).recall).toBeLessThan(0.9);
    expect(runBatch(graph, queries, 5, 200)).toEqual({ recall: 1, computations: 200 });
  });

  it("measures more as the breadth grows", () => {
    const work = [1, 8, 16, 32, 64].map((breadth) => runBatch(graph, queries, 5, breadth).computations);
    expect(work).toEqual([...work].sort((a, b) => a - b));
    expect(new Set(work).size).toBe(work.length);
  });

  it("hops greedily at breadth 1: each hop is closer than the last", () => {
    const { hops } = searchGraph(graph, queries[3], 5, 1);
    const distances = hops.map((i) => distance(queries[3], points[i]));
    distances.slice(1).forEach((d, i) => expect(d).toBeLessThan(distances[i]));
  });

  it("scores recall as the share of the true results", () => {
    expect(recall([1, 2, 3], [1, 2, 4, 5])).toBe(0.5);
  });
});

describe("metadata filters", () => {
  const chunk = (id: string, meta: Partial<DocMeta>, vector: number[]): Chunk => ({
    id,
    meta: { doc_id: id, title: id, format: "web", updated_at: "2026-01-01", version: "1", status: "current", access: "public", language: "en", ...meta },
    section: "",
    parts: [],
    text: "",
    tokens: 0,
    sentenceIds: [],
    vector,
  });
  const chunks = [
    chunk("secret", { access: "managers" }, [1, 0]),
    chunk("old", { status: "archived", updated_at: "2024-01-01" }, [0.9, 0.1]),
    chunk("public", {}, [0.5, 0.5]),
    chunk("german", { language: "de" }, [0.1, 0.9]),
  ];
  const run = (mode: "pre" | "post", k = 2) =>
    filteredSearch([1, 0], chunks, { k, mode, filter: { access: ACCESS.customer, status: "current", language: "en" } });

  it("matches on every condition given", () => {
    expect(chunks.filter((c) => matches(c.meta, {})).length).toBe(4);
    expect(chunks.filter((c) => matches(c.meta, { updatedSince: "2025-01-01" })).map((c) => c.id)).not.toContain("old");
    expect(chunks.filter((c) => matches(c.meta, { doc_id: "old" })).map((c) => c.id)).toEqual(["old"]);
  });

  it("starves a post-filtered search, and not a pre-filtered one", () => {
    expect(run("post")).toEqual([]);
    expect(run("pre").map((h) => h.item.id)).toEqual(["public"]);
  });

  it("never pre-filters in a chunk the filter excludes, and ranks from 1", () => {
    for (const k of [1, 2, 3, 4]) {
      const hits = run("pre", k);
      expect(leaks(hits, "customer")).toEqual([]);
      expect(hits.map((h) => h.rank)).toEqual(hits.map((_, i) => i + 1));
    }
  });

  it("reports what a role should not have been sent", () => {
    const hits = filteredSearch([1, 0], chunks, { mode: "pre", filter: {} });
    expect(leaks(hits, "customer").map((h) => h.item.id)).toEqual(["secret"]);
    expect(leaks(hits, "manager")).toEqual([]);
  });
});
