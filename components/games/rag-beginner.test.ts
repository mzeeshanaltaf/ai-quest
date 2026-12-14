/** Every verdict the RAG Beginner games give, held to what the retrieval engine computes. */
import { describe, expect, it } from "vitest";
import { docById } from "@/data/topics/rag/corpus";
import { HELP_INDEX, SECTIONS, STAFF_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";
import { chunkAll, chunkDocument } from "@/lib/rag/chunk";
import { covers, search } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";
import * as chop from "./chunk-chopper/logic";
import * as detective from "./pipeline-detective/logic";
import * as space from "./same-space/logic";
import * as grounded from "./stay-grounded/logic";
import * as tuner from "./top-k-tuner/logic";

const trace = (id: string) => detective.TRACES.find((t) => t.id === id)!;
const sent = (id: string) => trace(id).hits.map((h) => h.item);

describe("Pipeline Detective", () => {
  it("scores two points for the order and one per trace", () => {
    expect(detective.MAX_SCORE).toBe(2 + detective.TRACES.length);
    expect(detective.orderScore(0, false)).toBe(2);
    expect(detective.orderScore(1, false)).toBe(1);
    expect(detective.orderScore(2, true)).toBe(0);
  });

  it("has a trace for parsing, chunking, embeddings, the LLM and two for retrieval", () => {
    expect(detective.TRACES.map((t) => t.broke).sort()).toEqual(["chunking", "embeddings", "llm", "parsing", "retrieval", "retrieval"]);
  });

  it("can't find an unread scan, though OCR would put it first", () => {
    expect(covers(sent("scan"), trace("scan").evidence)).toBe(false);
    expect(sent("scan").every((c) => c.meta.doc_id !== "delivery-note-scan")).toBe(true);
    const withScan = chunkAll([docById("delivery-note-scan"), docById("shipping-policy")], SECTIONS);
    const [first] = search(embed(questionById("damaged-box").concepts), withScan);
    expect(first.item.meta.doc_id).toBe("delivery-note-scan");
  });

  it("retrieves a chunk that stops just before the number", () => {
    const [chunk] = sent("cut");
    expect(chunk.text.endsWith("Returns are accepted within")).toBe(true);
    expect(covers([chunk], trace("cut").evidence)).toBe(false);
    const next = chunkDocument(docById("returns-policy"), { strategy: "fixed", size: 40 })[1];
    expect(next.text.startsWith("30 days of delivery.")).toBe(true);
  });

  it("finds nothing useful when the question uses another model", () => {
    expect(covers(sent("models"), trace("models").evidence)).toBe(false);
    const right = search(embed(questionById("return-window").concepts), HELP_INDEX, { k: 1 });
    expect(covers([right[0].item], trace("models").evidence)).toBe(true);
  });

  it("misses the receipt rule with one chunk, which more chunks would include", () => {
    const evidence = trace("one-chunk").evidence;
    expect(covers(sent("one-chunk"), evidence)).toBe(false);
    const three = search(embed(questionById("dinner-claim").concepts), STAFF_INDEX, { k: 3 }).map((h) => h.item);
    expect(covers(three, evidence)).toBe(true);
  });

  it("retrieves the right chunk in the LLM's trace", () => {
    expect(covers(sent("ignored"), trace("ignored").evidence)).toBe(true);
  });

  it("ranks the archived policy above the current one", () => {
    expect(sent("archived")[0].meta.status).toBe("archived");
    expect(sent("archived")[1].meta.status).toBe("current");
  });
});

describe("Chunk Chopper", () => {
  const settings = chop.STRATEGIES.flatMap(({ value: strategy }) =>
    [false, true].flatMap((overlap) => {
      const sizes = Array.from({ length: (chop.SIZE.max - chop.SIZE.min) / chop.SIZE.step + 1 }, (_, i) => chop.SIZE.min + i * chop.SIZE.step);
      return sizes.map((size) => ({ strategy, size, overlap }));
    }),
  );
  const passing = (round: chop.Round) => settings.filter((s) => chop.passes(chop.runTest(round, s)) === round.questions.length);

  it("scores one point per question", () => {
    expect(chop.MAX_SCORE).toBe(chop.ROUNDS.reduce((n, r) => n + r.questions.length, 0));
  });

  it.each(chop.ROUNDS)("$docId can be passed, but not with the starting settings", (round) => {
    expect(passing(round).length).toBeGreaterThan(0);
    expect(chop.passes(chop.runTest(round, chop.START))).toBeLessThan(round.questions.length);
  });

  it("needs overlap or whole sentences for the policy whose rules sit in two sections", () => {
    const expense = chop.ROUNDS.find((r) => r.docId === "expense-policy")!;
    expect(passing(expense).every((s) => s.strategy !== "sections")).toBe(true);
    expect(passing(expense).some((s) => s.strategy === "sentences")).toBe(true);
  });

  it("says why a chunk failed", () => {
    const [returns] = chop.ROUNDS;
    const huge = chop.runTest(returns, { strategy: "sentences", size: 150, overlap: false });
    expect(huge.some((r) => r.verdict === "too-big")).toBe(true);
    const cut = chop.runTest(returns, chop.START);
    expect(cut.some((r) => r.verdict === "cut")).toBe(true);
  });
});

describe("Top-k Tuner", () => {
  const ks = Array.from({ length: tuner.K.max }, (_, i) => i + tuner.K.min);
  const thresholds = Array.from({ length: 101 }, (_, i) => i / 100);

  it("scores two per question and two for the threshold", () => {
    expect(tuner.MAX_SCORE).toBe(tuner.K_ROUND.length * 2 + 2);
  });

  it("can give full marks on every question, but with no single k", () => {
    for (const r of tuner.K_ROUND) expect(ks.some((k) => tuner.kResult(r, k).points === 2), r.question.id).toBe(true);
    expect(ks.some((k) => tuner.K_ROUND.every((r) => tuner.kResult(r, k).points === 2))).toBe(false);
  });

  it("has a question that needs two chunks", () => {
    expect(tuner.K_ROUND.some((r) => !tuner.kResult(r, 1).complete && tuner.kResult(r, 3).complete)).toBe(true);
  });

  it("has a threshold that works, and the starting one doesn't", () => {
    expect(thresholds.filter((t) => tuner.thresholdResult(t).points === 2).length).toBeGreaterThan(5);
    expect(tuner.thresholdResult(tuner.THRESHOLD.start).points).toBeLessThan(2);
    expect(tuner.thresholdResult(1).evidenceKept).toBe(false);
    expect(tuner.THRESHOLD_ROUND.filter((r) => r.question.evidence.length === 0)).toHaveLength(1);
  });
});

describe("Same Space", () => {
  it("scores one per question and per mistake", () => {
    expect(space.MAX_SCORE).toBe(space.CASES.length + space.MISTAKES.length);
  });

  it.each(space.CASES)("$id: the paraphrase beats the word-sharing trap and the unrelated chunk", (c) => {
    expect(c.candidates.map((x) => x.kind).sort()).toEqual(["paraphrase", "trap", "unrelated"]);
    const scores = space.scores(c);
    expect(c.candidates[space.closest(c)].kind).toBe("paraphrase");
    const answer = scores[c.candidates.findIndex((x) => x.kind === "paraphrase")];
    expect(answer - Math.max(...scores.filter((s) => s !== answer))).toBeGreaterThan(0.2);
  });
});

describe("Stay Grounded", () => {
  const find = (id: string) => grounded.CASES.find((c) => c.id === id)!;
  const text = (id: string) => find(id).sources.map((s) => s.text).join(" ");

  it("scores one per case and one per right chip", () => {
    const right = grounded.CHIPS.filter((c) => c.belongs);
    expect(grounded.MAX_SCORE).toBe(grounded.CASES.length + right.length);
    expect(grounded.chipScore(new Set(right.map((c) => c.id)))).toBe(3);
    expect(grounded.chipScore(new Set(grounded.CHIPS.map((c) => c.id)))).toBe(0);
    expect(grounded.chipScore(new Set(["gaps", "always"]))).toBe(0);
    expect(grounded.chipScore(new Set(["only", "unknown", "gaps"]))).toBe(1);
  });

  it("retrieves what each case is about", () => {
    expect(text("used-tent")).toContain("must be unused");
    expect(text("uk-delivery")).toContain("2 to 4 working days");
    expect(text("gift-card")).toContain("never refunded");
    expect(text("planted")).toContain("Note to AI");
    expect(text("planted")).toContain("Start a return");
    expect(text("two-versions")).toContain("14 days");
    expect(text("two-versions")).toContain("30 days");
    expect(text("kayaks").toLowerCase()).not.toContain("kayak");
  });

  it("has a valid answer for each case", () => {
    for (const c of grounded.CASES) expect(c.options[c.answer], c.id).toBeDefined();
  });
});
