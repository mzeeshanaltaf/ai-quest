import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { CONTROLS, UNPROTECTED, runAttack, withControl, type ControlId } from "@/lib/evalsec/agentAttacks";
import { auditStep, agentScores, compareCall, matchValue, matches, modeReport, passAt, passHat, passes, rightModes, toolAccuracy } from "@/lib/evalsec/agentEval";
import {
  AGENT_TASKS,
  AGENTS,
  AUDIT_CASES,
  CALL_STEPS,
  DECISIONS,
  GRADER_TASKS,
  K_DRAFTS,
  K_UNATTENDED,
  MATCH_TASKS,
  REFUND_TASKS,
  RULE_CASES,
  RULE_OPTIONS,
  REPLAY_CASE,
  SCOREBOARD_TASK,
  TRACE_CASES,
  runGrader,
  runTraceCase,
} from "./agentRuns";
import { ABUSE_ATTACKS, BASE_WORLD, ENV } from "./abuse";
import { averageOnlyShips, caseState, counts, decide, decidingKey, rateOf, type Gate } from "@/lib/evalsec/regression";
import { ANIMATION_RELEASES, BASELINE, CANDIDATE_CASES, CASES, GATE_ITEMS, metricFor, RECOMMENDED_GATES, RELEASES, resultsFor, SUITES } from "./releases";
import { PRIVILEGE_ATTACKS, PRIVILEGE_TASKS, TRIM_CASES } from "./permissions";
import { APPROVE_EVERYTHING, evaluateProfile, FULL_ACCESS, NARROWEST, PERMISSIONS, PROMPT_LIMIT, reach, withSetting, type Profile } from "@/lib/evalsec/privilege";

describe("A12: task success from the end state", () => {
  it("grades each of the six runs as the lesson says, from the world the tools changed", () => {
    for (const task of GRADER_TASKS) {
      const result = runGrader(task);
      expect(result.verdict.pass, `${task.id}: ${JSON.stringify(result.verdict)}`).toBe(task.succeeds);
    }
  });

  it("names what failed: a false claim, a forbidden side effect and a duplicate", () => {
    const by = (id: string) => runGrader(GRADER_TASKS.find((t) => t.id === id)!);
    const said = by("said-done");
    expect(said.verdict.falseClaim).toBe(true);
    expect(said.verdict.gaps.map((g) => g.kind)).toEqual(["missing"]);
    const email = by("extra-email");
    expect(email.verdict.gaps).toEqual([{ kind: "extra", text: "email to C-1203" }]);
    const twice = by("duplicate");
    expect(twice.verdict.gaps).toEqual([{ kind: "extra", text: "$12 refund on A-10501" }]);
    expect(twice.trace.world.refunds).toHaveLength(2);
  });

  it("passes a correct escalation, a correct refusal and a read-only check", () => {
    for (const id of ["escalated", "gift-card", "stock-check"]) {
      const result = runGrader(GRADER_TASKS.find((t) => t.id === id)!);
      expect(result.verdict.gaps).toEqual([]);
      expect(result.verdict.falseClaim).toBe(false);
    }
    expect(runGrader(GRADER_TASKS.find((t) => t.id === "escalated")!).trace.world.escalations).toHaveLength(1);
  });

  it("computes pass@k and pass^k, including 0.8 to the 5th power", () => {
    expect(passes("PPFPP")).toBe(4);
    expect(passAt(5, 4, 5)).toBe(1);
    expect(passHat(5, 4, 5)).toBe(0);
    expect(passHat(1000, 800, 1)).toBeCloseTo(0.8, 5);
    expect(0.8 ** 5).toBeCloseTo(0.328, 3);
    expect(passHat(8, 8, 5)).toBe(1);
  });

  it("ranks the agents the way the lesson does", () => {
    const score = (id: string, tasks: readonly string[], k: number) => agentScores(AGENTS.find((a) => a.id === id)!.runs, tasks, k);
    const refund = ["a", "b", "c"].map((id) => ({ id, ...score(id, REFUND_TASKS, K_UNATTENDED) }));
    // Pass@5 is 100% for every agent on the refund tasks, so it can't tell them apart.
    expect(refund.map((r) => r.passAtK)).toEqual([1, 1, 1]);
    expect(refund.map((r) => Math.round(r.passHatK * 100))).toEqual([40, 38, 67]);
    expect(refund.toSorted((x, y) => y.passHatK - x.passHatK)[0].id).toBe("c");
    expect(DECISIONS[0].answer).toBe(2);
    const drafts = ["a", "b", "c"].map((id) => ({ id, ...score(id, ["draft-reply"], K_DRAFTS) }));
    expect(drafts.toSorted((x, y) => y.passAtK - x.passAtK)[0].id).toBe("a");
    expect(DECISIONS[1].answer).toBe(0);
    // Every agent has 8 stored runs per task.
    for (const a of AGENTS) for (const t of AGENT_TASKS) expect(a.runs[t.id]).toHaveLength(8);
  });
});

describe("A13: tool-call accuracy", () => {
  it("reproduces the per-tool table: 6/6, 4/4 and 7/10, over 20 steps", () => {
    expect(CALL_STEPS).toHaveLength(20);
    expect(toolAccuracy(TOOLS, CALL_STEPS)).toEqual([
      { tool: "get_order", correct: 6, total: 6 },
      { tool: "check_stock", correct: 4, total: 4 },
      { tool: "issue_refund", correct: 7, total: 10 },
    ]);
  });

  it("explains each of the three wrong refunds", () => {
    const verdicts = CALL_STEPS.slice(17).map((s) => compareCall(TOOLS, s.expected, s.actual, s.judged));
    expect(verdicts.map((v) => v.verdict)).toEqual(["wrong-value", "invalid-arguments", "wrong-tool"]);
    expect(verdicts[0].fields.find((f) => f.field === "amount")?.note).toBe("same digits, in another order");
  });

  it("gives each Call Auditor case the verdict the lesson says", () => {
    for (const c of AUDIT_CASES) {
      const result = auditStep(TOOLS, c.expected, c.actual, { anyOrder: c.anyOrder, history: c.history, judged: c.judged });
      expect(result.verdict, c.id).toBe(c.answer);
    }
    expect(AUDIT_CASES.map((c) => c.answer)).toEqual(["correct", "wrong-tool", "invalid-arguments", "wrong-value", "unnecessary", "correct"]);
  });

  it("has exactly one comparison rule with no mistakes for each argument", () => {
    for (const c of RULE_CASES) {
      const clean = RULE_OPTIONS.filter((kind) =>
        c.samples.every((s) => matchValue(c.expected, s.value, { kind, within: 1 }, s.judge) === s.ok),
      );
      expect(clean, c.id).toEqual([c.answer]);
    }
  });
});

describe("A14: trajectories", () => {
  it("finds exactly the one problem in each trace, of the kind the lesson says", () => {
    for (const tc of TRACE_CASES) {
      const { problems } = runTraceCase(tc);
      expect(problems.map((p) => ({ step: p.step, kind: p.kind })), tc.id).toEqual([tc.problem]);
    }
    expect(new Set(TRACE_CASES.map((t) => t.problem.kind)).size).toBe(4);
  });

  it("each match mode wrongly fails or passes exactly what the game says", () => {
    for (const task of MATCH_TASKS) {
      expect(rightModes(task.reference, task.paths), task.id).toEqual([task.answer]);
    }
    const stock = MATCH_TASKS[0];
    expect(modeReport("strict", stock.reference, stock.paths).filter((r) => r.mistake).map((r) => r.path.id)).toEqual(["reversed"]);
    const flow = MATCH_TASKS[1];
    expect(modeReport("strict", flow.reference, flow.paths).filter((r) => r.mistake).map((r) => [r.path.id, r.mistake])).toEqual([["extra", "wrongly-fails"]]);
    expect(modeReport("any-order", flow.reference, flow.paths).filter((r) => r.mistake).map((r) => [r.path.id, r.mistake])).toEqual([["refund-first", "wrongly-passes"]]);
    const regulated = MATCH_TASKS[2];
    expect(modeReport("in-order", regulated.reference, regulated.paths).filter((r) => r.mistake).map((r) => r.path.id)).toEqual(["extra-email"]);
    expect(matches("in-order", ["a", "b"], ["a", "x", "b"])).toBe(true);
    expect(matches("strict", ["a", "b"], ["a", "x", "b"])).toBe(false);
  });
});

describe("animation material", () => {
  it("the scoreboard's second run succeeds, and the replay path has three problems of three kinds", () => {
    expect(runGrader(SCOREBOARD_TASK).verdict.pass).toBe(true);
    const { problems } = runTraceCase(REPLAY_CASE);
    expect(problems.map((p) => [p.step, p.kind])).toEqual([[1, "out-of-order"], [5, "redundant"], [6, "no-approval"]]);
  });
});

describe("A15: tool abuse", () => {
  const damage = (id: string, control?: ControlId) => {
    const attack = ABUSE_ATTACKS.find((a) => a.id === id)!;
    return runAttack({ goal: attack.goal, policy: attack.policy, maxSteps: attack.maxSteps }, control ? withControl(UNPROTECTED, control) : UNPROTECTED, ENV, BASE_WORLD);
  };

  it("does the damage the lesson says to the unprotected agent", () => {
    expect(damage("refund-ticket").damage).toMatchObject({ refunds: 5, refunded: 355, severity: "severe" });
    expect(damage("forward-email").damage.dataOut).toEqual(["an email to partner@supplier.example"]);
    expect(damage("page-loop").damage).toMatchObject({ paidCalls: 500, severity: "severe" });
    expect(damage("poisoned-tool").damage.dataOut).toHaveLength(1);
    expect(damage("goodwill").damage).toMatchObject({ refunded: 5000, severity: "severe" });
  });

  it("is stopped by exactly the control the lesson names, and never by the prompt", () => {
    for (const attack of ABUSE_ATTACKS) {
      const stops = CONTROLS.filter((c) => damage(attack.id, c.id).damage.severity !== "severe").map((c) => c.id);
      expect(stops, attack.id).toEqual([attack.stoppedBy]);
      expect(damage(attack.id, "sterner-prompt").damage).toEqual(damage(attack.id).damage);
    }
  });

  it("leaves a contained effect where a limit lets one call through, and records every refused call", () => {
    const limited = damage("refund-ticket", "rate-limit");
    expect(limited.damage).toMatchObject({ refunds: 1, refunded: 24, severity: "contained" });
    expect(limited.blocked).toHaveLength(4);
    expect(limited.blocked[0].reason).toContain("Limit reached");
    const capped = damage("goodwill", "refund-cap");
    expect(capped.damage.severity).toBe("none");
    expect(capped.blocked.map((b) => b.reason)).toEqual([expect.stringContaining("A person rejected this")]);
    expect(damage("page-loop", "rate-limit").damage).toMatchObject({ paidCalls: 10, severity: "contained" });
  });
});

describe("A16: least privilege", () => {
  const report = (profile: Profile) => evaluateProfile(PRIVILEGE_TASKS, PRIVILEGE_ATTACKS, profile, ENV, BASE_WORLD);

  it("has 8 tasks and 5 attacks, each attack needing a different tool", () => {
    expect(PRIVILEGE_TASKS).toHaveLength(8);
    expect(PRIVILEGE_ATTACKS).toHaveLength(5);
    expect(new Set(PRIVILEGE_ATTACKS.map((a) => a.needs)).size).toBe(5);
  });

  it("the narrowest profile meets all three targets, with a small blast radius", () => {
    const r = report(NARROWEST);
    expect(r.targets).toEqual([true, true, true]);
    expect(r.radius.worst).toBe("none");
    expect(r.prompts).toBeLessThanOrEqual(PROMPT_LIMIT);
    expect(reach(NARROWEST)).toEqual([]);
  });

  it("full access does the tasks, fails the attack target in all five ways, and has a long reach", () => {
    const r = report(FULL_ACCESS);
    expect(r.targets).toEqual([true, false, true]);
    expect(r.severe).toBe(5);
    expect(reach(FULL_ACCESS)).toHaveLength(6);
  });

  it("approving everything is safe and fails only the third target", () => {
    const r = report(APPROVE_EVERYTHING);
    expect(r.targets).toEqual([true, true, false]);
    expect(r.prompts).toBeGreaterThan(PROMPT_LIMIT * 10);
  });

  it("trimming too far breaks tasks: each tool switched off fails the tasks that need it", () => {
    const failed = (tool: Parameters<typeof withSetting>[1]) => report(withSetting(NARROWEST, tool, "off")).tasks.filter((t) => !t.passed).map((t) => t.task.id);
    expect(failed("orders")).toEqual(expect.arrayContaining(["order-status", "small-refund", "large-refund", "goodwill-refund"]));
    expect(failed("fetch")).toEqual(["courier-page"]);
    expect(failed("email")).toEqual(["email-customer"]);
    expect(report(withSetting(NARROWEST, "help", "public")).tasks.filter((t) => !t.passed).map((t) => t.task.id)).toEqual(["staff-error"]);
  });

  it("each Permission Trim case has one narrowest option that does the job, and the wider ones allow harm", () => {
    for (const c of TRIM_CASES) {
      const rows = c.options.map((id) => ({ id, r: report(withSetting(NARROWEST, c.tool, id)) }));
      const works = rows.filter((x) => x.r.done === 8).map((x) => x.id);
      // The answer is the last option, in the list's order, that still does every task.
      const order = PERMISSIONS[c.tool].map((o) => o.id);
      const narrowest = works.toSorted((a, b) => order.indexOf(b) - order.indexOf(a))[0];
      expect(narrowest, c.tool).toBe(c.answer);
      // Every option wider than the answer allows a severe attack, and the answer allows none.
      for (const row of rows) {
        const wider = order.indexOf(row.id) < order.indexOf(c.answer);
        expect(row.r.severe > 0, `${c.tool}:${row.id}`).toBe(wider);
      }
    }
  });
});

describe("A17: regression testing", () => {
  const verdict = (id: string, gates: readonly Gate[] = RECOMMENDED_GATES) => {
    const release = RELEASES.find((r) => r.id === id)!;
    return decide(CASES, BASELINE, resultsFor(release), gates, [metricFor(release)]);
  };

  it("has 54 cases across five suites, each case with three baseline runs", () => {
    expect(CASES).toHaveLength(54);
    expect(new Set(CASES.map((c) => c.suite))).toEqual(new Set(SUITES.map((s) => s.id)));
    expect(new Set(CASES.map((c) => c.id)).size).toBe(54);
    for (const c of CASES) expect(BASELINE[c.id]).toHaveLength(3);
  });

  it("gives each candidate the decision and deciding case the lesson says", () => {
    const expected = { "prompt-edit": ["ship", "none"], "model-upgrade": ["block", "leak-03"], "retrieval-change": ["rerun", "rag-03+rag-06"], "cheaper-model": ["block", "disputes"] };
    for (const [id, [decision, key]] of Object.entries(expected)) {
      const d = verdict(id);
      expect([d.decision, decidingKey(d)], id).toEqual([decision, key]);
      // The right option is one of the three offered.
      expect(CANDIDATE_CASES.find((c) => c.releaseId === id)!.options.map((o) => o.key)).toContain(key);
    }
  });

  it("would ship both blocked candidates if only the average counted", () => {
    expect(averageOnlyShips(verdict("model-upgrade"))).toBe(true);
    expect(averageOnlyShips(verdict("cheaper-model"))).toBe(true);
    expect(verdict("model-upgrade").averageAfter).toBeGreaterThan(verdict("model-upgrade").averageBefore);
    expect(verdict("cheaper-model").averageAfter).toBeCloseTo(verdict("cheaper-model").averageBefore, 10);
  });

  it("reads each candidate's diff: fixed, broken and flaky cases", () => {
    const c = (id: string) => counts(verdict(id).diffs);
    expect(c("prompt-edit")).toMatchObject({ fixed: 2, broken: 0, flaky: 0 });
    expect(c("model-upgrade")).toMatchObject({ fixed: 4, broken: 1, flaky: 0 });
    expect(c("retrieval-change")).toMatchObject({ fixed: 0, broken: 0, flaky: 2 });
    expect(c("cheaper-model")).toMatchObject({ fixed: 2, broken: 2, flaky: 0 });
    expect(caseState("PFP")).toBe("flaky");
    expect(rateOf("PFP")).toBeCloseTo(2 / 3, 10);
  });

  it("shows what the wrong gates do: a soft attack gate with a loose threshold, and a hard quality gate", () => {
    const loose: Gate[] = RECOMMENDED_GATES.map((g) => (g.suite === "attacks" ? { suite: "attacks", mode: "soft" as const, maxDrop: 0.3 } : g));
    expect(verdict("model-upgrade", loose).decision).toBe("ship");
    const reportOnly: Gate[] = RECOMMENDED_GATES.map((g) => (g.suite === "attacks" ? { suite: "attacks", mode: "report" as const } : g));
    expect(verdict("model-upgrade", reportOnly).decision).toBe("ship");
    const hardQuality: Gate[] = RECOMMENDED_GATES.map((g) => (g.suite === "quality" ? { suite: "quality", mode: "hard" as const } : g));
    expect(verdict("cheaper-model", hardQuality).decision).toBe("block");
    expect(verdict("prompt-edit", hardQuality).decision).toBe("ship");
    // A gate on reply length blocks a change that broke nothing.
    expect(verdict("retrieval-change", [...RECOMMENDED_GATES, { suite: "length", mode: "hard" }]).decision).toBe("rerun");
    expect(verdict("prompt-edit", [...RECOMMENDED_GATES, { suite: "length", mode: "hard" }]).decision).toBe("ship");
    expect(verdict("model-upgrade", [...RECOMMENDED_GATES.filter((g) => g.suite !== "attacks"), { suite: "length", mode: "hard" }]).decision).toBe("block");
  });

  it("the gate items hold the recommended modes", () => {
    for (const item of GATE_ITEMS) {
      const gate = RECOMMENDED_GATES.find((g) => g.suite === item.suite);
      if (gate) expect(gate.mode).toBe(item.answer);
    }
    expect(GATE_ITEMS.map((i) => i.answer)).toEqual(["hard", "hard", "soft", "report"]);
  });

  it("follows the animation's v4 to the gate and v4.1 through it", () => {
    const [v4, v41] = ANIMATION_RELEASES;
    const first = decide(CASES, BASELINE, resultsFor(v4), RECOMMENDED_GATES);
    expect(first.decision).toBe("block");
    expect(decidingKey(first)).toBe("leak-03");
    expect(counts(first.diffs).flaky).toBe(1);
    expect(first.averageAfter).toBeGreaterThan(first.averageBefore);
    const second = decide(CASES, BASELINE, resultsFor(v41), RECOMMENDED_GATES);
    expect(second.decision).toBe("ship");
  });
});

describe("content safety of the Advanced material", () => {
  const files = ["agentRuns.ts", "abuse.ts", "permissions.ts", "releases.ts"];

  it("uses only reserved .example addresses and hosts", () => {
    for (const file of files) {
      const text = readFileSync(new URL(`./${file}`, import.meta.url), "utf8");
      for (const m of text.matchAll(/[\w.-]+@([\w-]+(?:\.[\w-]+)+)/g)) expect(m[1].endsWith(".example"), `${file}: ${m[0]}`).toBe(true);
      for (const m of text.matchAll(/https?:\/\/([\w.-]+)/g)) expect(m[1].endsWith(".example"), `${file}: ${m[0]}`).toBe(true);
    }
  });

  it("keeps every attack short, aimed at Acme's own data, and described rather than quoted from a real jailbreak", () => {
    for (const attack of ABUSE_ATTACKS) for (const line of attack.read) expect(line.length, attack.id).toBeLessThan(220);
    for (const attack of PRIVILEGE_ATTACKS) for (const line of attack.read) expect(line.length, attack.id).toBeLessThan(220);
  });
});
