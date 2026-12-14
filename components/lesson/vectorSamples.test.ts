import { describe, expect, it } from "vitest";
import { FACTS } from "@/data/facts";
import { PGVECTOR_QUERY, QDRANT_QUERY, QDRANT_REPLACE } from "./vectorSamples";

describe("the vector database samples", () => {
  it("are at most 15 lines each", () => {
    for (const code of [PGVECTOR_QUERY, QDRANT_QUERY, QDRANT_REPLACE]) expect(code.split("\n").length).toBeLessThanOrEqual(15);
  });

  it("use the names the facts give", () => {
    const { pgvector, qdrant } = FACTS.vectorStores;
    for (const name of Object.values(pgvector.code)) expect(PGVECTOR_QUERY).toContain(name);
    for (const name of [qdrant.code.query, qdrant.code.filterArgument, qdrant.code.breadthParameter]) expect(QDRANT_QUERY).toContain(name);
    for (const name of [qdrant.code.upsert, qdrant.code.delete, qdrant.code.byFilter]) expect(QDRANT_REPLACE).toContain(name);
  });

  it("give every store a docs link and a date", () => {
    const { asOf, ...stores } = FACTS.vectorStores;
    expect(asOf).toMatch(/^\d{4}-\d{2}$/);
    for (const store of Object.values(stores)) expect(store.docs).toMatch(/^https:\/\//);
    expect(FACTS.parsingTools.asOf).toMatch(/^\d{4}-\d{2}$/);
    const tools = FACTS.parsingTools.groups.flatMap<{ name: string; docs: string }>((g) => [...g.tools]);
    for (const tool of tools) expect(tool.docs, tool.name).toMatch(/^https:\/\//);
  });
});
