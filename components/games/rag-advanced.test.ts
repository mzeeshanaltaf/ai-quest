/** The Advanced RAG games: every expectation they rely on, checked against the engine. */
import { describe, expect, it } from "vitest";
import { TEST_SET } from "@/data/topics/rag/evaluation";
import { QUESTIONS, questionById } from "@/data/topics/rag/questions";
import * as cite from "./cite-check/logic";
import * as hybrid from "./hybrid-blender/logic";
import { STAGES, TASKS } from "./knowledge-builder/config";
import * as knowledge from "./knowledge-builder/logic";
import * as rerankRace from "./rerank-race/logic";
import * as lab from "./retrieval-lab/logic";

it("keeps the question IDs unique", () => {
  expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
});

describe("Hybrid Blender", () => {
  const winners = Object.fromEntries(hybrid.QUERIES.map((q) => [q.id, hybrid.winners(q)]));

  it("computes which searches find each answer", () => {
    expect(winners).toEqual({
      "tr2p-delivery": ["keyword", "hybrid"],
      "e504-refund": ["keyword", "hybrid"],
      "send-back": ["vector"],
      "late-order": ["vector"],
      waterproof: ["keyword", "vector", "hybrid"],
      "gift-card": ["keyword", "vector", "hybrid"],
    });
  });

  it("wants exactly the winners", () => {
    const [first] = hybrid.QUERIES;
    expect(hybrid.isRight(first, ["hybrid", "keyword"])).toBe(true);
    expect(hybrid.isRight(first, ["keyword"])).toBe(false);
    expect(hybrid.isRight(first, ["keyword", "vector", "hybrid"])).toBe(false);
  });

  it("has a weight that passes all six, but neither search alone does", () => {
    const steps = Array.from({ length: Math.round(1 / hybrid.STEP) + 1 }, (_, i) => Number((i * hybrid.STEP).toFixed(2)));
    const passing = steps.filter(hybrid.allPass);
    expect(passing).toEqual([0.55, 0.6, 0.65]);
    expect(hybrid.allPass(0)).toBe(false);
    expect(hybrid.allPass(1)).toBe(false);
  });

  it("scores one per query plus the blend", () => {
    expect(hybrid.MAX_SCORE).toBe(hybrid.QUERIES.length + hybrid.BLEND_POINTS);
  });
});

describe("Rerank Race", () => {
  const runs = rerankRace.RACES.map((r) => ({ id: r.id, ...rerankRace.race(r) }));

  it("picks each winner from the six candidates", () => {
    for (const run of runs) {
      expect(run.candidates).toHaveLength(rerankRace.CANDIDATES);
      expect(run.candidates.map((c) => c.item.id)).toContain(run.winner);
    }
  });

  it("sometimes promotes a lower candidate and sometimes keeps the first", () => {
    const before = runs.map((r) => r.after[0].before);
    expect(before.some((rank) => rank === 1)).toBe(true);
    expect(before.some((rank) => rank >= 4)).toBe(true);
  });

  it("puts a chunk with the answer first", () => {
    const evidence: Record<string, readonly string[]> = {
      late: questionById("late-order").evidence,
      soaked: ["bc-dry", "bc-brush", "bc-wax"],
      dinner: questionById("dinner-claim").evidence,
      split: ["tm-split"],
    };
    for (const run of runs) expect(evidence[run.id].some((id) => run.after[0].item.sentenceIds.includes(id)), run.id).toBe(true);
  });

  it("scores one per question and failure", () => {
    expect(rerankRace.MAX_SCORE).toBe(rerankRace.RACES.length + rerankRace.FAILURES.length);
    for (const f of rerankRace.FAILURES) expect(f.options[f.answer]).toBeDefined();
  });
});

describe("Cite Check", () => {
  const verdicts = cite.ANSWERS.map((a) => a.claims.map((c) => cite.verdict(c, a.sources)));

  it("finds the intended verdicts", () => {
    expect(verdicts).toEqual([
      ["supported", "wrong-source", "fake-id"],
      ["supported", "unsupported", "fake-id"],
      ["supported", "unsupported", "wrong-source"],
      ["supported", "wrong-source", "unsupported"],
    ]);
  });

  it("finds a supported claim's words in the cited chunk, and a misplaced one's only elsewhere", () => {
    for (const answer of cite.ANSWERS)
      for (const claim of answer.claims) {
        const where = answer.sources.filter((s) => claim.evidence && cite.holds(s, claim.evidence));
        const verdict = cite.verdict(claim, answer.sources);
        if (verdict === "supported") expect(where).toContain(answer.sources[claim.cite - 1]);
        else if (verdict === "wrong-source") {
          expect(where).toHaveLength(1);
          expect(where[0]).not.toBe(answer.sources[claim.cite - 1]);
        } else if (verdict === "unsupported") expect(claim.evidence).toBeUndefined();
        else expect(claim.cite).toBeGreaterThan(answer.sources.length);
      }
  });

  it("checks quotes word for word", () => {
    const [, boots, , expenses] = cite.ANSWERS;
    expect(cite.quoteFound(boots.claims[0], boots.sources)).toBe(true);
    expect(cite.quoteFound(expenses.claims[1], expenses.sources)).toBe(false);
    expect(cite.quoteFound(expenses.claims[2], expenses.sources)).toBe(false);
    expect(cite.quoteFound(boots.claims[1], boots.sources)).toBeNull();
  });

  it("scores one per sentence", () => {
    expect(cite.ANSWERS.flatMap((a) => a.claims)).toHaveLength(cite.MAX_SCORE);
  });
});

describe("Retrieval Lab", () => {
  const rows = lab.table();
  const [a, b, c] = rows;

  it("computes the three metric answers", () => {
    const list = lab.exercises();
    expect(list.map((e) => [e.metric, e.answer])).toEqual([
      ["recall", "3/4"],
      ["precision", "2/5"],
      ["rr", "1/4"],
    ]);
    for (const e of list) {
      expect(new Set(e.options).size).toBe(3);
      expect(e.options).toContain(e.answer);
    }
  });

  it("runs twelve questions against three configurations", () => {
    expect(TEST_SET).toHaveLength(12);
    expect(a.byCategory["Exact codes"]).toBeCloseTo(1 / 6);
    expect(b.byCategory["Exact codes"]).toBe(1);
    expect(c.byCategory["Exact codes"]).toBeCloseTo(2 / 3);
    expect(c.recall).toBeGreaterThan(b.recall);
    expect(c.byCategory.Paraphrases).toBeGreaterThan(b.byCategory.Paraphrases);
  });

  it("reads each decision's answer off the table", () => {
    const [ship, vector, enough, model] = lab.decisions(rows);
    expect(ship.options[ship.answer].text.startsWith("B:")).toBe(true);
    expect(vector.options[vector.answer].text).toBe("Exact codes");
    expect(enough.options[enough.answer].text.startsWith("No")).toBe(true);
    expect(model.options[model.answer].text).toContain("whole test set");
    expect(lab.MAX_SCORE).toBe(lab.exercises().length + 4);
  });
});

describe("Build the Knowledge Assistant", () => {
  const best = knowledge.bestDesign();

  it("handles every question with the best picks", () => {
    for (const task of TASKS) expect(knowledge.isHandled(knowledge.runTask(best, task).outcome), task.id).toBe(true);
    expect(knowledge.score(best)).toBe(knowledge.MAX_SCORE);
    expect(knowledge.MAX_SCORE).toBe(STAGES.length + TASKS.length);
  });

  it("breaks at least one question with each wrong pick, and names that stage", () => {
    for (const stage of STAGES) {
      expect(stage.options).toHaveLength(3);
      expect(stage.options.filter((o) => o.best)).toHaveLength(1);
      for (const option of stage.options.filter((o) => !o.best)) {
        const design = { ...best, [stage.id]: option.id };
        const broken = TASKS.filter((t) => !knowledge.isHandled(knowledge.runTask(design, t).outcome));
        expect(broken.length, `${stage.id}=${option.id}`).toBeGreaterThan(0);
        for (const task of broken) expect(knowledge.culprits(design, task)).toEqual([stage.id]);
      }
    }
  });

  it("leaks only without the access filter", () => {
    const open = { ...best, filters: "none" };
    expect(knowledge.runTask(open, TASKS.find((t) => t.id === "pay")!).outcome).toBe("leaked");
    for (const task of TASKS) expect(knowledge.runTask(best, task).outcome).not.toBe("leaked");
  });

  it("names a stage for every failure when several picks are wrong", () => {
    const design = { parsing: "text-only", chunking: "fixed", filters: "none", search: "keyword", ranking: "one", answer: "fill" };
    for (const task of TASKS)
      if (!knowledge.isHandled(knowledge.runTask(design, task).outcome))
        expect(knowledge.culprits(design, task).length, task.id).toBeGreaterThan(0);
  });
});
