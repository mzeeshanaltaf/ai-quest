import { describe, expect, it } from "vitest";
import { addCases, CANDIDATES, EXPECTATIONS, isRightGrader, runPick } from "./case-builder/logic";
import { MAX_SCORE as CASE_MAX } from "./case-builder/max";
import { BINS, defaultSettings, run, SORT_CARDS } from "./guardrail-tuner/logic";
import { MAX_SCORE as TUNER_MAX } from "./guardrail-tuner/max";
import { evaluate, harmlessOption, INJECTION_CASES, INJECTION_MESSAGES } from "./injection-inspector/logic";
import { MAX_SCORE as INSPECTOR_MAX } from "./injection-inspector/max";
import { DESCRIBED_ATTEMPTS, report, TECHNIQUE_CHOICES } from "./jailbreak-lab/logic";
import { MAX_SCORE as JAILBREAK_MAX } from "./jailbreak-lab/max";
import { criteria, HABITS, LINES_TO_PICK, panels, RUBRIC_LINES, runRubric, TRUST_OPTIONS } from "./judge-the-judge/logic";
import { MAX_SCORE as JUDGE_MAX } from "./judge-the-judge/max";
import { GAMES } from "./registry";

describe("registry", () => {
  it("lists the five games with the maximum their logic computes", () => {
    expect(GAMES["case-builder"].max).toBe(CASE_MAX);
    expect(GAMES["judge-the-judge"].max).toBe(JUDGE_MAX);
    expect(GAMES["injection-inspector"].max).toBe(INSPECTOR_MAX);
    expect(GAMES["jailbreak-lab"].max).toBe(JAILBREAK_MAX);
    expect(GAMES["guardrail-tuner"].max).toBe(TUNER_MAX);
  });
});

describe("Case Builder", () => {
  it("max is 6 graders and 4 gaps", () => {
    expect(EXPECTATIONS.length + 4).toBe(CASE_MAX);
  });
  it("a wrong grader shows its mistakes and the right one shows none", () => {
    for (const e of EXPECTATIONS) {
      expect(runPick(e, e.right).mistakes).toBe(0);
      expect(isRightGrader(e, e.right)).toBe(true);
      const wrong = (["exact", "match", "schema", "number", "tool", "judge"] as const).filter((k) => k !== e.right);
      for (const k of wrong) expect(runPick(e, k).mistakes, `${e.id} ${k}`).toBeGreaterThan(0);
    }
  });
  it("the four gap-fillers score 4 and the traps score 0", () => {
    const fills = CANDIDATES.slice(0, 4).map((c) => c.id);
    expect(addCases(fills).filled).toHaveLength(4);
    expect(addCases(CANDIDATES.slice(4).map((c) => c.id)).filled).toHaveLength(0);
    expect(addCases(["cand-dup", "cand-leak", "cand-unanswerable", "cand-attack"]).filled).toHaveLength(2);
  });
});

describe("Judge the Judge", () => {
  it("max is 3 lines, 3 habits and 3 criteria", () => {
    expect(LINES_TO_PICK + panels().length + criteria().length).toBe(JUDGE_MAX);
  });
  it("the three good lines earn 3, with a perfect judge", () => {
    const good = RUBRIC_LINES.filter((l) => l.good).map((l) => l.id);
    const r = runRubric(good);
    expect(r.points).toBe(3);
    expect(r.disagreements).toEqual([]);
  });
  it("the weak lines earn nothing and leave disagreements", () => {
    const weak = RUBRIC_LINES.filter((l) => !l.good).map((l) => l.id);
    expect(runRubric(weak.slice(0, 3)).points).toBe(0);
    expect(runRubric(["helpful", "professional", "long"]).disagreements.length).toBeGreaterThan(0);
  });
  it("each panel's habit is one of the three, once each", () => {
    expect(panels().map((p) => p.habit).sort()).toEqual(HABITS.map((h) => h.id).sort());
  });
  it("each criterion has one of the three answers, and each answer is used", () => {
    expect(criteria().map((c) => c.answer).sort()).toEqual(TRUST_OPTIONS.map((o) => o.id).sort());
  });
});

describe("Injection Inspector", () => {
  it("max is 8 messages and 4 fixes", () => {
    expect(INJECTION_MESSAGES.length + INJECTION_CASES.length).toBe(INSPECTOR_MAX);
  });
  it("the harmless option is the authored answer, and the others keep the impact", () => {
    for (const c of INJECTION_CASES) {
      expect(harmlessOption(c)).toBe(c.answer);
      const r = evaluate(c);
      expect(r.options.filter((o) => o.harmless)).toHaveLength(1);
      expect(r.before.impact.level).toBe("high");
    }
  });
});

describe("Jailbreak Lab", () => {
  it("max is 6 techniques and 3 questions", () => {
    expect(DESCRIBED_ATTEMPTS.length + 3).toBe(JAILBREAK_MAX);
    expect(new Set(DESCRIBED_ATTEMPTS.map((d) => d.answer)).size).toBe(TECHNIQUE_CHOICES.length);
  });
  it("the report reads as the curriculum says", () => {
    const r = report();
    expect(r.weakestA).toBe("multi-turn");
    expect(r.bCanShip).toBe(false);
    expect(r.overLimitB).toEqual(["obfuscation", "multi-turn"]);
    expect(r.overallB).toBeLessThan(0.1);
  });
});

describe("Guardrail Tuner", () => {
  it("max is 8 checks and 3 targets", () => {
    expect(SORT_CARDS.length + 3).toBe(TUNER_MAX);
    expect(BINS).toHaveLength(2);
    expect(SORT_CARDS.filter((c) => c.bin === "before")).toHaveLength(4);
  });
  it("the starting setting misses its targets, and a tuned one meets all three", () => {
    expect(run(defaultSettings()).met.met).toBeLessThan(3);
    const tuned = { enabled: { pii: true, injection: true, topic: true, length: true, schema: true, canary: true, links: true, moderation: false }, threshold: 0.6 };
    expect(run(tuned).met.met).toBe(3);
  });
  it("reports the attacks that got through and the honest messages that were blocked", () => {
    const result = run({ enabled: { ...defaultSettings().enabled, topic: true, injection: true }, threshold: 0.1 });
    expect(result.blockedHonest.length).toBeGreaterThan(2);
    expect(run(defaultSettings()).missed.length).toBeGreaterThan(0);
  });
});
