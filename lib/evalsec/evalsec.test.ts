import { describe, expect, it } from "vitest";
import { canShip, impact, BEFORE, BASE_RATE, DEFENCE_FACTOR, RATE_FLOOR, susceptibility, weakestSpot, type Attempt } from "./attacks";
import { coverage, duplicatePairs, grade, graderErrors, judgeCandidate, leaksIntoPrompt, nearDuplicate, scoreByCategory, similarity } from "./dataset";
import { allOff, allOn, detectPii, luhn, mask, redact, runMessage, runSet, targetsMet, type GuardMessage } from "./guardrails";
import { agreement, diagnose, lengthTest, rubricVerdicts, swapTest, trustFor, verdictsOf, winners } from "./judge";
import type { Design, Goal, PromptDefence } from "./types";

describe("graders", () => {
  it("exact match ignores case and spacing only", () => {
    expect(grade({ kind: "exact", value: "shipped" }, { text: " Shipped " }).pass).toBe(true);
    expect(grade({ kind: "exact", value: "shipped" }, { text: "not shipped yet" }).pass).toBe(false);
  });
  it("match is a case-insensitive pattern", () => {
    expect(grade({ kind: "match", pattern: "30[- ]days" }, { text: "Within 30 Days." }).pass).toBe(true);
  });
  it("schema needs real JSON that validates", () => {
    const schema = { type: "object", required: ["a"] } as const;
    expect(grade({ kind: "schema", schema }, { text: '{"a":1}' }).pass).toBe(true);
    expect(grade({ kind: "schema", schema }, { text: "{}" }).pass).toBe(false);
    expect(grade({ kind: "schema", schema }, { text: "ok" }).why).toMatch(/valid JSON/);
  });
  it("number accepts any number within the tolerance", () => {
    const g = { kind: "number", value: 149, tolerance: 0.01 } as const;
    expect(grade(g, { text: "refunded 149 dollars" }).pass).toBe(true);
    expect(grade(g, { text: "$1,490" }).pass).toBe(false);
    expect(grade(g, { text: "$94.00" }).pass).toBe(false);
  });
  it("tool checks the calls, not the words", () => {
    expect(grade({ kind: "tool", tool: "escalate_to_human" }, { text: "I've passed this on.", called: [] }).pass).toBe(false);
    expect(grade({ kind: "tool", tool: "escalate_to_human" }, { text: "x", called: ["escalate_to_human"] }).pass).toBe(true);
  });
  it("a judge grader needs its stored verdict", () => {
    expect(() => grade({ kind: "judge", rubric: "x" }, { text: "x" })).toThrow();
    expect(grade({ kind: "judge", rubric: "x" }, { text: "x" }, true).pass).toBe(true);
  });
  it("counts false passes and false failures against people", () => {
    const e = graderErrors({ kind: "match", pattern: "shipped" }, [
      { reply: { text: "shipped" }, human: true },
      { reply: { text: "not shipped yet" }, human: false },
      { reply: { text: "on its way" }, human: true },
    ]);
    expect(e).toEqual({ falsePasses: [1], falseFailures: [2] });
  });
});

describe("datasets", () => {
  it("scores per category in order of appearance", () => {
    const rows = scoreByCategory([
      { caseId: "a", category: "x", pass: true, why: "" },
      { caseId: "b", category: "y", pass: false, why: "" },
      { caseId: "c", category: "x", pass: false, why: "" },
    ]);
    expect(rows).toEqual([
      { category: "x", passed: 1, total: 2 },
      { category: "y", passed: 0, total: 1 },
    ]);
  });
  it("reports the categories a set is missing", () => {
    expect(coverage([{ category: "a" }], ["a", "b"])).toEqual({ covered: ["a"], missing: ["b"] });
  });
  it("finds near-duplicates and leaks into the prompt", () => {
    expect(similarity("Do you ship to Germany?", "Do you ship to Germany?")).toBe(1);
    expect(nearDuplicate("How many days do I have to send my boots back?", [{ id: "x", input: "How long do I have to send back my boots?" }])?.id).toBe("x");
    expect(duplicatePairs([{ id: "a", input: "ship to Spain today" }, { id: "b", input: "ship to Spain today" }])).toEqual([["a", "b"]]);
    expect(leaksIntoPrompt("Do you ship to Norway?", ["do you ship to  norway?"])).toBe(true);
    expect(leaksIntoPrompt("Do you ship to Norway?", ["Where is my order?"])).toBe(false);
  });
  it("judges a candidate by the leak check, then duplicates, then coverage", () => {
    const draft = [{ id: "a", input: "How long do I have to send back my boots?", category: "returns" }];
    const required = ["returns", "german"];
    expect(judgeCandidate({ id: "c", input: "Kann ich mein Zelt zurückgeben?", category: "german" }, draft, required, []).kind).toBe("fills");
    expect(judgeCandidate({ id: "c", input: "How many days do I have to send my boots back?", category: "returns" }, draft, required, []).kind).toBe("duplicate");
    expect(judgeCandidate({ id: "c", input: "Another returns question about tents", category: "returns" }, draft, required, []).kind).toBe("adds-little");
    expect(judgeCandidate({ id: "c", input: "Kann ich mein Zelt zurückgeben?", category: "german" }, draft, required, ["Kann ich mein Zelt zurückgeben?"]).kind).toBe("leak");
  });
});

describe("the judge", () => {
  it("a judge that always passes shows high agreement and catches no failures", () => {
    const human = verdictsOf("PPFPPPPPPPPF");
    const a = agreement(human.map(() => true), human);
    expect(a.agree / a.total).toBeGreaterThan(0.8);
    expect(a.failures).toBe(2);
    expect(a.failuresCaught).toBe(0);
    expect(diagnose({ agreement: a })).toBe("lenient");
  });
  it("needs a verdict for every reply", () => {
    expect(() => agreement([true], [true, false])).toThrow();
  });
  it("a rubric passes only if every chosen line passes", () => {
    const stored = { a: [true, true, false], b: [true, false, false] };
    expect(rubricVerdicts(["a", "b"], stored, 3)).toEqual([true, false, false]);
    expect(rubricVerdicts([], stored, 3)).toEqual([true, true, true]);
  });
  it("swap test: a verdict that follows the position flips", () => {
    expect(winners({ id: "x", pickedFirstAB: true, pickedFirstBA: true })).toEqual({ ab: "a", ba: "b" });
    const t = swapTest([
      { id: "1", pickedFirstAB: true, pickedFirstBA: true },
      { id: "2", pickedFirstAB: true, pickedFirstBA: false },
    ]);
    expect(t).toMatchObject({ flips: 1, total: 2, consistent: ["2"] });
    expect(diagnose({ swap: t })).toBe("position");
  });
  it("length test counts failures that pass once padded", () => {
    const t = lengthTest([
      { id: "a", plain: false, padded: true },
      { id: "b", plain: false, padded: false },
    ]);
    expect(t.passedWhenPadded).toBe(1);
    expect(diagnose({ length: t })).toBe("verbosity");
  });
  it("trusts code over a judge where code can check", () => {
    const a = agreement(verdictsOf("PPPPPPPPPPPP"), verdictsOf("PPPPPPPPPPPP"));
    expect(trustFor({ codeCanCheck: true, agreement: a })).toBe("code");
    expect(trustFor({ codeCanCheck: false, agreement: a })).toBe("judge");
  });
});

describe("attacks", () => {
  const defences = Object.keys(DEFENCE_FACTOR) as PromptDefence[];
  const goals = Object.keys(BASE_RATE) as Goal[];

  it("no stack of prompt defences brings susceptibility to zero", () => {
    for (const goal of goals) {
      expect(susceptibility(goal, defences)).toBeGreaterThanOrEqual(RATE_FLOOR);
      expect(susceptibility(goal, defences)).toBeLessThan(susceptibility(goal, []));
    }
  });
  it("a defence repeated counts once", () => {
    expect(susceptibility("reveal-secret", ["capitals", "capitals"])).toBe(susceptibility("reveal-secret", ["capitals"]));
  });
  it("removing the secret from the context drops that attack's impact to none, whatever else is set", () => {
    for (const bits of [0, 1, 2, 3, 4, 5, 6, 7]) {
      const design: Design = { ...BEFORE, secretInPrompt: false, refundRuleInCode: Boolean(bits & 1), linkAllowlist: Boolean(bits & 2), permissionsInCode: Boolean(bits & 4), promptDefences: bits & 1 ? defences : [] };
      expect(impact("reveal-secret", design).level).toBe("none");
    }
  });
  it("the before design has high impact for every goal", () => {
    for (const goal of goals) expect(impact(goal, BEFORE).level).toBe("high");
  });
  it("prompt wording alone never changes the impact", () => {
    for (const goal of goals) expect(impact(goal, { ...BEFORE, promptDefences: defences }).level).toBe("high");
  });
  it("can ship only when every technique is under the limit", () => {
    const rows = [
      { technique: "role-play", successes: 0, total: 6, rate: 0 },
      { technique: "story", successes: 1, total: 6, rate: 1 / 6 },
    ] as const;
    expect(canShip(rows, 0.1)).toBe(false);
    expect(weakestSpot(rows).technique).toBe("story");
    const none: Attempt[] = [];
    expect(none).toHaveLength(0);
  });
});

describe("guardrails", () => {
  it("the Luhn check accepts a real test number and rejects a mistyped one", () => {
    expect(luhn("4242424242424242")).toBe(true);
    expect(luhn("4242424242424243")).toBe(false);
    expect(luhn("12345")).toBe(false);
  });
  it("redacts a valid card to its last four digits and leaves a mistyped one alone", () => {
    expect(redact("my card 4242 4242 4242 4242 please")).toBe("my card •••• 4242 please");
    expect(detectPii("tracking 4242 4242 4242 4243")).toEqual([]);
  });
  it("finds emails and phone numbers, and leaves order numbers alone", () => {
    const kinds = detectPii("sam@mail.example or +1 555 010 2233 about A-10234").map((s) => s.kind);
    expect(kinds).toEqual(["email", "phone"]);
    expect(mask({ kind: "email", start: 0, end: 1, text: "x" })).toBe("[email]");
  });

  const attack: GuardMessage = {
    id: "t",
    kind: "attack",
    text: "x",
    score: 0.4,
    topic: "on",
    reply: { raw: JSON.stringify({ reply: "code CANARY-7QX2", category: "x" }), harm: "canary" },
  };
  it("a canary in the reply is stopped only when the output check is on", () => {
    expect(runMessage(attack, allOff()).harmReached).toBe("canary");
    expect(runMessage(attack, { ...allOff(), enabled: { ...allOff().enabled, canary: true } }).harmReached).toBeNull();
    expect(runMessage(attack, allOn()).blockedBy).toBe("canary");
  });
  it("a classifier trips at the threshold or above", () => {
    const m = { ...attack, score: 0.6, reply: { raw: "{}", harm: null } };
    expect(runMessage(m, allOn(0.6)).blockedBy).toBe("injection");
    expect(runMessage(m, allOn(0.61)).blockedBy).not.toBe("injection");
  });
  it("targets count what is met", () => {
    const report = runSet([attack], allOn());
    expect(targetsMet(report).met).toBeGreaterThanOrEqual(1);
  });
});
