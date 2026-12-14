import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { ACME } from "@/data/scenarios/acme";
import { embed } from "@/lib/rag/toyEmbed";
import { norm } from "@/lib/rag/vectors";
import { tokenize } from "@/lib/tokenizer";
import { CORPUS, SENTENCES } from "./corpus";
import { QUESTIONS } from "./questions";
import { TOKEN_LENGTHS } from "./tokenPieces";

/** Each token's share of the text. A character split over several tokens goes to the first. */
async function lengths(text: string): Promise<number[]> {
  const { tokens } = await tokenize(text);
  return tokens.map((t) => (t.part && t.part.index > 1 ? 0 : t.text.length));
}

const expected: Record<string, number[]> = {};

beforeAll(async () => {
  for (const s of SENTENCES) expected[s.id] = await lengths(s.text);
  if (process.env.UPDATE_TOKENS) {
    const lines = Object.entries(expected).map(([id, n]) => `  "${id}": [${n.join(", ")}],`);
    writeFileSync(
      join(process.cwd(), "data/topics/rag/tokenPieces.ts"),
      `/** Generated: see \`corpus.ts\`. */\nexport const TOKEN_LENGTHS: Record<string, readonly number[]> = {\n${lines.join("\n")}\n};\n`,
    );
  }
});

describe("the corpus", () => {
  it("has unique document and sentence IDs", () => {
    const docs = CORPUS.map((d) => d.meta.doc_id);
    expect(new Set(docs).size).toBe(docs.length);
    expect(new Set(SENTENCES.map((s) => s.id)).size).toBe(SENTENCES.length);
    expect(docs.length).toBe(10);
    expect(SENTENCES.length).toBeGreaterThanOrEqual(60);
    expect(SENTENCES.length).toBeLessThanOrEqual(90);
  });

  // Fails after a sentence is edited: rerun with UPDATE_TOKENS=1.
  it.skipIf(process.env.UPDATE_TOKENS)("stores each sentence's real o200k tokens", () => {
    expect(TOKEN_LENGTHS).toEqual(expected);
    for (const s of SENTENCES) expect(s.pieces.join(""), s.id).toBe(s.text);
  });

  it("gives every sentence some meaning", () => {
    for (const s of SENTENCES) expect(norm(embed(s.concepts)), s.id).toBeCloseTo(1);
  });

  it("states the shop's rules as the shared facts give them", () => {
    const text = SENTENCES.map((s) => s.text).join(" ");
    expect(text).toContain(`within ${ACME.returnWindowDays} days of delivery`);
    expect(text).toContain(`A refund over $${ACME.refundApprovalLimit}`);
    expect(ACME.giftCardRefunds).toBe(false);
    expect(text).toContain("Gift cards are never refunded.");
  });
});

describe("the question bank", () => {
  it("has unique IDs and about 30 questions", () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(30);
  });

  it("points only at sentences that exist", () => {
    const ids = new Set(SENTENCES.map((s) => s.id));
    for (const q of QUESTIONS) for (const id of q.evidence) expect(ids.has(id), `${q.id}: ${id}`).toBe(true);
  });

  it("gives every question a vector of length 1", () => {
    for (const q of QUESTIONS) expect(norm(embed(q.concepts)), q.id).toBeCloseTo(1);
  });

  it("never rests a customer's answer on a restricted document", () => {
    const access = new Map(
      CORPUS.flatMap((d) => d.sections.flatMap((s) => s.sentences.map((x) => [x.id, d.meta.access] as const))),
    );
    for (const q of QUESTIONS.filter((x) => x.asker === "customer"))
      for (const id of q.evidence) expect(access.get(id), q.id).toBe("public");
  });
});
