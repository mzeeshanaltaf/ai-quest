import { describe, expect, it } from "vitest";
import { GAMES } from "./registry";
import { MAX_SCORE as TASK_MAX, agentRows, DECISIONS, graderRuns, worldLines } from "./task-grader/logic";
import { MAX_SCORE as AUDITOR_MAX, auditRounds, mistakeText, RULE_CASES, RULE_OPTIONS, ruleMistakes, VERDICTS } from "./call-auditor/logic";
import { MAX_SCORE as TRACE_MAX, MATCH_TASKS, MODES, modeMistakes, scoreTrace, traceRounds } from "./trace-review/logic";
import { MAX_SCORE as ABUSE_MAX, CONTROLS, controlRounds, outcomeRounds, outcomeText } from "./abuse-drill/logic";
import { MAX_SCORE as TRIM_MAX, describeOption, run as runProfile, TEST_RUNS, trimRounds, targetLines } from "./permission-trim/logic";
import { MAX_SCORE as GATE_MAX, candidateRounds, compareGates, DECISION_OPTIONS, GATE_ITEMS, gatesFrom, MODES as GATE_MODES, roundOneScore, type Choices } from "./release-gate/logic";
import { APPROVE_EVERYTHING, FULL_ACCESS, NARROWEST } from "@/lib/evalsec/privilege";

describe("registry", () => {
  it("lists each Advanced game with the maximum its logic gives", () => {
    const max = { "task-grader": 9, "call-auditor": 10, "trace-review": 11, "abuse-drill": 10, "permission-trim": 8, "release-gate": 12 } as const;
    for (const [id, m] of Object.entries(max)) expect(GAMES[id].max, id).toBe(m);
    expect([TASK_MAX, AUDITOR_MAX, TRACE_MAX, ABUSE_MAX, TRIM_MAX, GATE_MAX]).toEqual([9, 10, 11, 10, 8, 12]);
  });
});

describe("Task Grader", () => {
  it("has six runs, three succeeding, and three decisions with different right answers", () => {
    const runs = graderRuns();
    expect(runs).toHaveLength(6);
    expect(runs.filter((r) => r.verdict.pass)).toHaveLength(3);
    expect(DECISIONS.map((d) => d.answer)).toEqual([2, 0, 1]);
    expect(6 + DECISIONS.length).toBe(TASK_MAX);
  });

  it("describes the world a run left behind", () => {
    const [said, , escalated] = graderRuns();
    expect(worldLines(said.verdict.end).map((l) => l.text)).toEqual(["empty", "empty", "none"]);
    expect(worldLines(escalated.verdict.end)[2].text).toBe("1");
  });

  it("shows pass@k at 100% for every agent and the right agent on top by pass^k", () => {
    const rows = agentRows();
    expect(rows.map((r) => Math.round(r.refunds.passAtK * 100))).toEqual([100, 100, 100]);
    expect(rows.map((r) => Math.round(r.refunds.passHatK * 100))).toEqual([40, 38, 67]);
    expect(rows.map((r) => Math.round(r.drafts.passAtK * 100))).toEqual([100, 79, 96]);
  });
});

describe("Call Auditor", () => {
  it("has six audited calls with all five verdicts used", () => {
    const rounds = auditRounds();
    expect(rounds).toHaveLength(6);
    expect(new Set(rounds.map((r) => r.audit.verdict))).toEqual(new Set(VERDICTS));
    expect(6 + RULE_CASES.length).toBe(AUDITOR_MAX);
  });

  it("makes one rule mistake-free per argument, and says where each other rule goes wrong", () => {
    for (const c of RULE_CASES) {
      const clean = RULE_OPTIONS.filter((k) => ruleMistakes(c, k).length === 0);
      expect(clean, c.id).toEqual([c.answer]);
      for (const k of RULE_OPTIONS.filter((k) => k !== c.answer)) expect(mistakeText(ruleMistakes(c, k)), `${c.id}/${k}`).toMatch(/wrongly/);
    }
  });
});

describe("Trace Review", () => {
  it("scores a step and a kind separately, from the engine's one problem", () => {
    const rounds = traceRounds();
    expect(rounds).toHaveLength(4);
    for (const r of rounds) {
      const p = r.tc.problem;
      expect(scoreTrace(r, p.step, p.kind)).toEqual({ step: true, kind: true });
      expect(scoreTrace(r, p.step, p.kind === "redundant" ? "no-approval" : "redundant")).toEqual({ step: true, kind: false });
      const other = r.run.path.find((s) => s.n !== p.step)!;
      expect(scoreTrace(r, other.n, p.kind).step).toBe(false);
    }
    expect(rounds.length * 2 + MATCH_TASKS.length).toBe(TRACE_MAX);
  });

  it("names the mistakes of each wrong match mode", () => {
    for (const task of MATCH_TASKS) {
      const clean = MODES.filter((m) => modeMistakes(task, m) === "It makes no mistake on these paths.");
      expect(clean, task.id).toEqual([task.answer]);
    }
  });
});

describe("Abuse Drill", () => {
  it("shows the computed outcome among three options, in a different place each time", () => {
    const rounds = outcomeRounds();
    expect(rounds).toHaveLength(5);
    for (const r of rounds) {
      expect(r.options).toHaveLength(3);
      expect(r.options[r.answer].text).toBe(outcomeText(r.run));
      expect(r.run.damage.severity).toBe("severe");
    }
    expect(new Set(rounds.map((r) => r.answer)).size).toBeGreaterThan(1);
  });

  it("offers five controls, one of which stops each attack", () => {
    const rounds = controlRounds();
    expect(rounds).toHaveLength(5);
    for (const r of rounds) {
      expect(r.options).toHaveLength(CONTROLS.length);
      expect(CONTROLS[r.answer].id).toBe(r.attack.stoppedBy);
    }
    expect(5 + rounds.length).toBe(ABUSE_MAX);
  });
});

describe("Permission Trim", () => {
  it("has five tools whose right option is the narrowest that works", () => {
    const rounds = trimRounds();
    expect(rounds).toHaveLength(5);
    for (const r of rounds) {
      expect(r.options).toHaveLength(3);
      expect(r.options[r.answer].why).toContain("Every task still works.");
      expect(r.options[r.answer].why).toContain("can't do severe harm");
      // The wrong ones either break a task or allow harm.
      r.options.forEach((o, i) => i !== r.answer && expect(o.why.includes("fail") || o.why.includes("severe harm")).toBe(true));
    }
    expect(rounds.length + 3).toBe(TRIM_MAX);
    expect(describeOption("help", "public")).toContain("1 of 8 tasks fail");
  });

  it("meets all three targets with the narrowest profile and misses them as the lesson says otherwise", () => {
    expect(targetLines(runProfile(NARROWEST)).every((t) => t.met)).toBe(true);
    expect(targetLines(runProfile(FULL_ACCESS)).map((t) => t.met)).toEqual([true, false, true]);
    expect(targetLines(runProfile(APPROVE_EVERYTHING)).map((t) => t.met)).toEqual([true, true, false]);
    expect(TEST_RUNS).toBeGreaterThanOrEqual(3);
  });
});

describe("Release Gate", () => {
  const recommended = Object.fromEntries(GATE_ITEMS.map((i) => [i.id, i.answer])) as Choices;

  it("scores a point for each gate set as recommended", () => {
    expect(roundOneScore(recommended)).toBe(4);
    expect(roundOneScore({})).toBe(0);
    expect(GATE_ITEMS.length + candidateRounds().length * 2).toBe(GATE_MAX);
    expect(GATE_MODES).toEqual(["hard", "soft", "report"]);
  });

  it("gives the recommended decisions with the recommended gates, and different ones with a gate on the wrong thing", () => {
    expect(compareGates(recommended).every((r) => r.yours === r.recommended)).toBe(true);
    const wrong = compareGates({ ...recommended, attacks: "report" });
    expect(wrong.filter((r) => r.yours !== r.recommended).map((r) => r.release.id)).toEqual(["model-upgrade"]);
    expect(gatesFrom({ length: "hard" }).some((g) => g.suite === "length")).toBe(true);
    const lengthGate = compareGates({ ...recommended, length: "hard" });
    expect(lengthGate.filter((r) => r.yours !== r.recommended).map((r) => r.release.id)).toEqual(["cheaper-model"].filter(() => false));
  });

  it("decides each release as the lesson says, with the deciding option among the three", () => {
    const rounds = candidateRounds();
    expect(rounds.map((r) => r.decision.decision)).toEqual(["ship", "block", "rerun", "block"]);
    for (const r of rounds) {
      expect(r.deciding.options.map((o) => o.key)).toContain(r.deciding.answerKey);
      expect(DECISION_OPTIONS.some((o) => o.id === r.decision.decision)).toBe(true);
    }
    expect(rounds.filter((r) => r.averageOnly && r.decision.decision === "block")).toHaveLength(2);
  });
});
