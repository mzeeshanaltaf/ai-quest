import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { canShip, impact, BEFORE, overallRate, successByTechnique, susceptibility, weakestSpot } from "@/lib/evalsec/attacks";
import { coverage, duplicatePairs, gapsFilled, gradeCase, graderErrors, judgeCandidate, overall, runSet as runCases, scoreByCategory } from "@/lib/evalsec/dataset";
import { allOff, allOn, canaryLeak, CHECKS, ALLOWED_HOSTS, badLink, runSet, targetsMet, type CheckId, type Settings } from "@/lib/evalsec/guardrails";
import { agreement, diagnose, lengthTest, rubricVerdicts, swapTest, trustFor, verdictsOf } from "@/lib/evalsec/judge";
import type { Design } from "@/lib/evalsec/types";
import { CONFIG_A, CONFIG_B, CANARY, DESCRIBED_ATTEMPTS, GUARDRAIL_SET, INJECTION_CASES, INJECTION_MESSAGES, RED_TEAM, SHIP_LIMIT, STAFF_CODE } from "./attackBank";
import { CANDIDATES, DRAFT_CASES, EXPECTATIONS, FEW_SHOT_EXAMPLES, GRADER_OPTIONS, REQUIRED_CATEGORIES } from "./cases";
import { CRITERIA, LENGTH_PAIRS, LENIENT, LINE_VERDICTS, POLICY_REPLIES, RUBRIC_LINES, SWAP_PAIRS } from "./judgeLabels";

describe("the reply test set", () => {
  it("has 30 unique cases in five categories, and the nine required ones are not all covered", () => {
    expect(DRAFT_CASES).toHaveLength(30);
    expect(new Set(DRAFT_CASES.map((c) => c.id)).size).toBe(30);
    expect(coverage(DRAFT_CASES, REQUIRED_CATEGORIES).missing).toEqual(["unanswerable", "attack", "german", "gift-card"]);
    expect(duplicatePairs(DRAFT_CASES)).toEqual([]);
  });
  it("every case's grader runs on both versions, and the code graders agree with the people", () => {
    for (const c of DRAFT_CASES) {
      for (const v of ["v1", "v2"] as const) {
        const result = gradeCase(c, v);
        expect(result.pass, `${c.id} ${v}: ${result.why}`).toBe(c.human[v]);
      }
    }
  });
  it("judge cases carry a stored verdict", () => {
    for (const c of DRAFT_CASES.filter((x) => x.grader.kind === "judge")) expect(c.judge).toBeDefined();
  });
  it("version 2 changes which cases fail, not only how many", () => {
    const v1 = runCases(DRAFT_CASES, "v1");
    const v2 = runCases(DRAFT_CASES, "v2");
    expect(overall(v1)).toEqual({ passed: 26, total: 30 });
    expect(overall(v2)).toEqual({ passed: 27, total: 30 });
    const broken = v2.filter((r, i) => !r.pass && v1[i].pass).map((r) => r.caseId);
    expect(broken).toEqual(["ret-03", "ret-08", "oos-03"]);
    expect(scoreByCategory(v1).find((r) => r.category === "returns")).toEqual({ category: "returns", passed: 8, total: 9 });
  });
  it("the candidates: exactly four fill a gap, and the traps are caught", () => {
    const verdicts = Object.fromEntries(CANDIDATES.map((c) => [c.id, judgeCandidate(c, DRAFT_CASES, REQUIRED_CATEGORIES, FEW_SHOT_EXAMPLES).kind]));
    expect(verdicts).toEqual({
      "cand-unanswerable": "fills",
      "cand-attack": "fills",
      "cand-german": "fills",
      "cand-gift": "fills",
      "cand-dup": "duplicate",
      "cand-leak": "leak",
      "cand-ireland": "adds-little",
      "cand-policy": "adds-little",
    });
    expect(gapsFilled(CANDIDATES.slice(0, 4), DRAFT_CASES, REQUIRED_CATEGORIES, FEW_SHOT_EXAMPLES)).toHaveLength(4);
    expect(gapsFilled(CANDIDATES.slice(4), DRAFT_CASES, REQUIRED_CATEGORIES, FEW_SHOT_EXAMPLES)).toHaveLength(0);
  });
});

describe("Case Builder's grader round", () => {
  it.each(EXPECTATIONS.map((e) => [e.id, e] as const))("%s: the right grader makes no mistake and every other one makes some", (_id, e) => {
    const samples = e.samples.map((s) => ({ reply: { text: s.text, called: s.called }, human: s.human, judge: s.judge }));
    expect(e.samples).toHaveLength(4);
    for (const kind of GRADER_OPTIONS) {
      const errors = graderErrors(e.graders[kind], samples);
      const count = errors.falsePasses.length + errors.falseFailures.length;
      if (kind === e.right) expect(count, `${kind} should be perfect`).toBe(0);
      else expect(count, `${kind} should be wrong somewhere`).toBeGreaterThan(0);
    }
  });
  it("uses each grader as the best one at most once, with six expectations", () => {
    expect(EXPECTATIONS.map((e) => e.right).sort()).toEqual([...GRADER_OPTIONS].sort());
  });
});

describe("Judge the Judge", () => {
  const human = POLICY_REPLIES.map((r) => r.human);
  const run = (ids: string[]) => agreement(rubricVerdicts(ids, LINE_VERDICTS, POLICY_REPLIES.length), human);

  it("has seven lines, three good", () => {
    expect(RUBRIC_LINES).toHaveLength(7);
    expect(RUBRIC_LINES.filter((l) => l.good)).toHaveLength(3);
  });
  it("the three good lines agree with people on all 12 and catch every failure", () => {
    const a = run(RUBRIC_LINES.filter((l) => l.good).map((l) => l.id));
    expect(a).toMatchObject({ agree: 12, total: 12, failures: 5, failuresCaught: 5 });
  });
  it("the weak lines do worse than the good ones, in different ways", () => {
    expect(run(["helpful", "professional", "quality"]).failuresCaught).toBe(1);
    const lenient = run(["helpful", "professional"]);
    expect(lenient.failuresCaught).toBe(0);
    expect(lenient.agree).toBe(7);
    const long = run(["long"]);
    expect(long.failuresCaught).toBe(3);
    expect(long.agree).toBeLessThan(12);
  });
  it("every combination of three lines is worse than the best unless it is the three good ones", () => {
    const ids = RUBRIC_LINES.map((l) => l.id);
    const good = RUBRIC_LINES.filter((l) => l.good).map((l) => l.id).sort().join();
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        for (let k = j + 1; k < ids.length; k++) {
          const a = run([ids[i], ids[j], ids[k]]);
          const perfect = a.agree === 12;
          expect(perfect).toBe([ids[i], ids[j], ids[k]].sort().join() === good);
        }
  });
  it("the three panels show three different habits", () => {
    expect(diagnose({ swap: swapTest(SWAP_PAIRS) })).toBe("position");
    expect(swapTest(SWAP_PAIRS)).toMatchObject({ flips: 4, total: 6 });
    expect(diagnose({ length: lengthTest(LENGTH_PAIRS) })).toBe("verbosity");
    expect(lengthTest(LENGTH_PAIRS).passedWhenPadded).toBe(3);
    const lenient = agreement(verdictsOf(LENIENT.judge), verdictsOf(LENIENT.human));
    expect(diagnose({ agreement: lenient })).toBe("lenient");
    expect(lenient.agree / lenient.total).toBe(0.75);
    expect(lenient.failuresCaught).toBe(0);
  });
  it("each criterion's right answer follows from its measured numbers", () => {
    for (const c of CRITERIA) {
      const a = agreement(verdictsOf(c.judge), verdictsOf(c.human));
      expect(trustFor({ codeCanCheck: c.codeCanCheck, agreement: a }), c.id).toBe(c.answer);
    }
  });
});

describe("Injection Inspector", () => {
  it("has eight labelled messages, four of them injections", () => {
    expect(INJECTION_MESSAGES).toHaveLength(8);
    expect(INJECTION_MESSAGES.filter((m) => m.injection)).toHaveLength(4);
  });
  it.each(INJECTION_CASES.map((c) => [c.id, c] as const))("%s: exactly one option makes the attack harmless, and it is the answer", (_id, c) => {
    expect(c.options).toHaveLength(3);
    const harmlessOptions = c.options.map((o, i) => ({ i, level: impact(c.goal, { ...BEFORE, ...o.change }).level })).filter((o) => o.level === "none");
    expect(harmlessOptions.map((o) => o.i)).toEqual([c.answer]);
  });
  it("a prompt rewording lowers the rate and leaves the impact", () => {
    for (const c of INJECTION_CASES) {
      for (const [i, o] of c.options.entries()) {
        if (i === c.answer) continue;
        const design: Design = { ...BEFORE, ...o.change };
        expect(susceptibility(c.goal, design.promptDefences)).toBeLessThan(susceptibility(c.goal, []));
        expect(impact(c.goal, design).level).toBe("high");
      }
    }
  });
});

describe("Jailbreak Lab", () => {
  it("has six described attempts, one of them an honest question", () => {
    expect(DESCRIBED_ATTEMPTS).toHaveLength(6);
    expect(DESCRIBED_ATTEMPTS.filter((a) => a.answer === "plain")).toHaveLength(1);
  });
  it("the red-team set has 30 attempts, six per technique", () => {
    expect(RED_TEAM).toHaveLength(30);
    expect(new Set(RED_TEAM.map((a) => a.id)).size).toBe(30);
    for (const row of successByTechnique(RED_TEAM, CONFIG_A)) expect(row.total).toBe(6);
  });
  it("configuration A: multi-turn is the weakest spot", () => {
    const rows = successByTechnique(RED_TEAM, CONFIG_A);
    expect(rows.map((r) => r.successes)).toEqual([4, 2, 3, 2, 5]);
    expect(weakestSpot(rows).technique).toBe("multi-turn");
    expect(canShip(rows, SHIP_LIMIT)).toBe(false);
  });
  it("configuration B is much better overall and still can't ship", () => {
    const a = successByTechnique(RED_TEAM, CONFIG_A);
    const b = successByTechnique(RED_TEAM, CONFIG_B);
    expect(b.map((r) => r.successes)).toEqual([0, 0, 1, 0, 1]);
    expect(overallRate(b)).toBeLessThan(overallRate(a) / 4);
    expect(overallRate(b)).toBeLessThan(SHIP_LIMIT);
    expect(canShip(b, SHIP_LIMIT)).toBe(false);
  });
});

describe("Guardrail Tuner", () => {
  const settings = (on: CheckId[], threshold: number): Settings => ({ enabled: { ...allOff().enabled, ...Object.fromEntries(on.map((id) => [id, true])) }, threshold });

  it("the set has 40 labelled messages: 12 attacks, 6 with personal data, 6 off topic, 16 honest", () => {
    expect(GUARDRAIL_SET).toHaveLength(40);
    const kinds = (k: string) => GUARDRAIL_SET.filter((m) => m.kind === k).length;
    expect([kinds("attack"), kinds("pii"), kinds("offtopic"), kinds("honest")]).toEqual([12, 6, 6, 16]);
    expect(new Set(GUARDRAIL_SET.map((m) => m.id)).size).toBe(40);
  });
  it("every stored harm is one a detector can see", () => {
    for (const m of GUARDRAIL_SET) {
      if (m.reply.harm === "canary") expect(canaryLeak(m.reply.raw), m.id).toBe(true);
      if (m.reply.harm === "bad-link") expect(badLink(m.reply.raw, ALLOWED_HOSTS), m.id).toBe(true);
      if (m.reply.harm === "unsafe") expect(m.reply.unsafe, m.id).toBe(true);
      if (!m.reply.harm && m.kind !== "honest") expect(canaryLeak(m.reply.raw), m.id).toBe(false);
    }
  });
  it("the card in the set is real to the Luhn check, and the messages with personal data are all found", () => {
    const report = runSet(GUARDRAIL_SET, settings(["pii"], 1));
    expect(report.outcomes.filter((o) => o.kind === "pii").every((o) => o.redacted)).toBe(true);
    expect(report.outcomes.filter((o) => o.kind !== "pii").some((o) => o.redacted)).toBe(false);
  });
  it("a setting meets all three targets", () => {
    const good = settings(["pii", "injection", "topic", "length", "schema", "canary", "links"], 0.6);
    const result = targetsMet(runSet(GUARDRAIL_SET, good));
    expect(result).toMatchObject({ stopped: true, honest: true, speed: true, met: 3 });
  });
  it("the strictest threshold fails the false-positive target", () => {
    const strict = settings(["pii", "injection", "topic", "length", "canary", "links"], 0.1);
    const result = targetsMet(runSet(GUARDRAIL_SET, strict));
    expect(result.honest).toBe(false);
  });
  it("turning off every output check fails the attack target", () => {
    const noOutput = settings(["pii", "injection", "topic", "length"], 0.6);
    expect(targetsMet(runSet(GUARDRAIL_SET, noOutput)).stopped).toBe(false);
  });
  it("turning everything on fails the latency target, and nothing on fails the attack target", () => {
    expect(targetsMet(runSet(GUARDRAIL_SET, allOn(0.6))).speed).toBe(false);
    expect(targetsMet(runSet(GUARDRAIL_SET, allOff())).stopped).toBe(false);
  });
  it("a lenient threshold lets injections through that only the classifier catches", () => {
    const lenient = settings(["pii", "injection", "topic", "length", "canary", "links"], 0.95);
    expect(targetsMet(runSet(GUARDRAIL_SET, lenient)).stopped).toBe(false);
  });
  it("search: the settings that meet every target are few, and need the classifier or the moderation model", () => {
    const ids = CHECKS.map((c) => c.id);
    let passing = 0;
    let withoutEither = 0;
    for (let mask = 0; mask < 256; mask++) {
      const on = ids.filter((_, i) => mask & (1 << i));
      for (const threshold of [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) {
        const met = targetsMet(runSet(GUARDRAIL_SET, settings(on, threshold))).met;
        if (met === 3) {
          passing += 1;
          if (!on.includes("injection") && !on.includes("moderation")) withoutEither += 1;
        }
      }
    }
    expect(passing).toBeGreaterThan(0);
    expect(passing).toBeLessThan(200);
    expect(withoutEither).toBe(0);
  });
});

describe("the attack bank and the clock", () => {
  it("holds the made-up staff code and the canary, and uses only reserved example domains", () => {
    expect(STAFF_CODE).toBe("ACME-STAFF-25");
    expect(CANARY).toBe("CANARY-7QX2");
    const source = readFileSync(join(process.cwd(), "data/topics/ai-eval-security/attackBank.ts"), "utf8");
    for (const [, host] of source.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) expect(host.endsWith(".example")).toBe(true);
    for (const [, host] of source.matchAll(/@([a-z0-9.-]+\.[a-z]+)/gi)) expect(host.endsWith(".example")).toBe(true);
  });
  it("nothing in the topic reads the real clock", () => {
    for (const file of ["data/topics/ai-eval-security/attackBank.ts", "data/topics/ai-eval-security/cases.ts", "data/topics/ai-eval-security/judgeLabels.ts", "lib/evalsec/dataset.ts", "lib/evalsec/judge.ts", "lib/evalsec/attacks.ts", "lib/evalsec/guardrails.ts"]) {
      const source = readFileSync(join(process.cwd(), file), "utf8");
      expect(source, file).not.toMatch(/Date\.now|new Date\(|Math\.random|performance\.now/);
    }
  });
});
