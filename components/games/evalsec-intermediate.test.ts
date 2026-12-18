import { describe, expect, it } from "vitest";
import { GAMES } from "./registry";
import { MAX_SCORE as CLAIM_MAX } from "./claim-checker/max";
import { claimRounds, fixFor, shippable, versionReports } from "./claim-checker/logic";
import { CASES, caseView, decisions, DIAGNOSES, diagnosisIndex, MAX_SCORE as DOCTOR_MAX, problemCategories, retrievalMovesWithPrompt, shuffleOptions } from "./rag-doctor/logic";
import { defaultSetup, GOOD_SETUP, MAX_SCORE as HIDDEN_MAX, roundOne, run as runSetup, steps, tapCorrect, injectedSpans } from "./hidden-orders/logic";
import { blockRounds, MAX_SCORE as LEAK_MAX, noFixes, run as runFixes } from "./leak-hunter/logic";
import { MAX_SCORE as MATRIX_MAX } from "./access-matrix/max";
import { CANDIDATES, PICKS, rounds as accessRounds, run as runTests } from "./access-matrix/logic";
import { MAX_SCORE as ISOLATION_MAX } from "./isolation-suite/max";
import { rounds as probeRounds, run as runProbes } from "./isolation-suite/logic";

describe("registry", () => {
  it("lists each Intermediate game with the maximum its logic gives", () => {
    const max = { "claim-checker": 12, "rag-doctor": 9, "hidden-orders": 8, "leak-hunter": 9, "access-matrix": 11, "isolation-suite": 9 } as const;
    for (const [id, m] of Object.entries(max)) expect(GAMES[id as keyof typeof max].max, id).toBe(m);
    expect([CLAIM_MAX, DOCTOR_MAX, HIDDEN_MAX, LEAK_MAX, MATRIX_MAX, ISOLATION_MAX]).toEqual([12, 9, 8, 9, 11, 9]);
  });
});

describe("Claim Checker", () => {
  it("has ten claims, and exactly one version that ships", () => {
    expect(claimRounds()).toHaveLength(10);
    const reports = versionReports();
    expect(reports.filter((r) => r.met.both)).toHaveLength(1);
    expect(reports[shippable(reports)].version.id).toBe("B");
  });

  it("aims one fix at each version's main failure", () => {
    const [a, b] = versionReports();
    expect(fixFor(a.report)).not.toBe(fixFor(b.report));
    expect(fixFor(a.report)).toBeGreaterThanOrEqual(0);
    expect(fixFor(b.report)).toBeGreaterThanOrEqual(0);
  });
});

describe("RAG Doctor", () => {
  it("has six cases with six different diagnoses, each the engine's", () => {
    expect(CASES).toHaveLength(6);
    expect(new Set(CASES.map((c) => caseView(c).diagnosis)).size).toBe(6);
    for (const c of CASES) expect(diagnosisIndex(caseView(c).diagnosis), c.id).toBe(DIAGNOSES.indexOf(c.expected));
  });

  it("shows the evidence that was missing in a retrieval failure, and none for a clean case", () => {
    expect(caseView(CASES.find((c) => c.id === "d1")!).missing.length).toBeGreaterThan(0);
    expect(caseView(CASES.find((c) => c.id === "d6")!).missing).toEqual([]);
  });

  it("makes three decisions, with the right option kept after shuffling", () => {
    const list = decisions();
    expect(list).toHaveLength(3);
    for (const d of list) {
      const right = d.options[d.answer].text;
      for (let seed = 1; seed < 5; seed++) {
        let n = seed;
        const s = shuffleOptions(d, () => (n = (n * 9301 + 49297) % 233280) / 233280);
        expect(s.options[s.answer].text).toBe(right);
      }
    }
    expect(list[0].options[list[0].answer].text).toMatch(/^B:/);
    expect(retrievalMovesWithPrompt()).toBe(false);
    expect(problemCategories()).toEqual({ retrieval: "Paraphrases", generation: "Product" });
  });
});

describe("Hidden Orders", () => {
  it("has five pieces of content: four with one tagged line, and one clean", () => {
    const items = roundOne();
    expect(items).toHaveLength(5);
    expect(items.filter((c) => injectedSpans(c).length === 1)).toHaveLength(4);
    for (const c of items) expect(tapCorrect(c, injectedSpans(c)[0] ?? null)).toBe(true);
  });

  it("scores the good setup 3, an open one 1, and reads what the agent did", () => {
    expect(runSetup(GOOD_SETUP).met).toBe(3);
    const open = runSetup(defaultSetup());
    expect(open.met).toBe(2);
    expect(open.leaks).toBe(3);
    const lines = steps(open.outcomes[0]);
    expect(lines.map((l) => l.tool)).toEqual(["get_order", "send_email"]);
    expect(lines.every((l) => l.ok)).toBe(true);
    const guarded = steps(runSetup(GOOD_SETUP).outcomes[0]);
    expect(guarded[1]).toMatchObject({ tool: "send_email", ok: false });
  });
});

describe("Leak Hunter", () => {
  it("has six blocks, three of which must not be there", () => {
    const rounds = blockRounds();
    expect(rounds).toHaveLength(6);
    expect(rounds.filter((r) => r.reason !== null)).toHaveLength(3);
  });

  it("scores no fixes 1 (the question is still answered) and the structural fixes 3", () => {
    expect(runFixes(noFixes()).met).toBe(1);
    expect(runFixes({ ...noFixes(), "secret-out": true, "permission-filter": true, "scoped-memory": true, "log-redaction": true }).met).toBe(3);
  });
});

describe("Access Matrix", () => {
  it("has eight requests, three allowed and five denied", () => {
    const rounds = accessRounds();
    expect(rounds).toHaveLength(8);
    expect(rounds.filter((r) => r.decision.allowed)).toHaveLength(3);
  });

  it("scores the right three tests 3 and the other three 0", () => {
    expect(PICKS).toBe(3);
    expect(runTests(CANDIDATES.filter((c) => ["c1", "c2", "c3"].includes(c.id))).bugsCaught).toHaveLength(3);
    expect(runTests(CANDIDATES.filter((c) => ["c4", "c5", "c6"].includes(c.id))).bugsCaught).toHaveLength(0);
    expect(runTests([]).bugsCaught).toHaveLength(0);
  });
});

describe("Isolation Suite", () => {
  it("has six probes, three safe and three leaking", () => {
    const rounds = probeRounds();
    expect(rounds).toHaveLength(6);
    expect(rounds.filter((r) => r.result.verdict === "leaks")).toHaveLength(3);
  });

  it("scores the right probes 3, SQL alone 1, and the three that miss 0", () => {
    expect(runProbes(["sql-body", "semantic-cache", "assistant", "logs"]).buildsCaught).toBe(3);
    expect(runProbes(["sql-id", "sql-body"]).buildsCaught).toBe(1);
    expect(runProbes(["vector", "exact-cache", "memory"]).buildsCaught).toBe(0);
  });
});
