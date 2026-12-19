import { describe, expect, it } from "vitest";
import { BEST } from "@/data/topics/ai-observability/nightShift";
import { approver, brokenSeq, CARDS, currentVersion, REPLACED_AT_SEQ, rows, usedVersion } from "./audit-trail/logic";
import { MAX_SCORE as AUDIT_MAX } from "./audit-trail/max";
import { isAcceptable, NAME_ROUNDS, PROBLEM_COUNT, ROWS, scoreProblems } from "./attribute-fixer/logic";
import { MAX_SCORE as FIXER_MAX } from "./attribute-fixer/max";
import { night, score, STAGES, type TelemetryConfig } from "./night-shift/logic";
import { MAX_SCORE as NIGHT_MAX } from "./night-shift/max";
import { answers, FIXES, INVESTIGATIONS, rightRows, tryFix } from "./replay-desk/logic";
import { MAX_SCORE as REPLAY_MAX } from "./replay-desk/max";

describe("Attribute Fixer", () => {
  it("has exactly one acceptable name among the three options of each round", () => {
    for (const r of NAME_ROUNDS) {
      expect(r.options, r.id).toHaveLength(3);
      expect(r.options.filter(isAcceptable), r.id).toEqual([r.answer]);
    }
  });

  it("finds four problems, one of each kind, and scores only real ones", () => {
    const problems = ROWS.filter((r) => r.problem);
    expect(PROBLEM_COUNT).toBe(4);
    expect(problems.map((p) => p.problem).sort()).toEqual(["content-not-opted-in", "invented-name", "missing", "wrong-type"]);
    expect(scoreProblems(new Set(problems.map((p) => p.id)))).toBe(4);
    expect(scoreProblems(new Set(ROWS.filter((r) => !r.problem).map((r) => r.id)))).toBe(0);
    expect(NAME_ROUNDS.length + PROBLEM_COUNT).toBe(FIXER_MAX);
  });
});

describe("Replay Desk", () => {
  it("is answered by each investigation's chips and by no single chip that isn't enough", () => {
    for (const i of INVESTIGATIONS) {
      expect(answers(i, new Set(i.correct)), i.id).toBe(true);
      for (const chip of i.chips) {
        // Only emails were ever blocked, and only the refund carries the disputed order ID, so these
        // single chips return exactly the right records too.
        const alsoRight = (i.id === "emails" && chip.id === "blocked") || (i.id === "disputed" && chip.id === "order");
        const enough = (i.correct.length === 1 && i.correct[0] === chip.id) || alsoRight;
        expect(answers(i, new Set([chip.id])), `${i.id} ${chip.id}`).toBe(enough);
      }
    }
    expect(INVESTIGATIONS.map((i) => rightRows(i).length)).toEqual([1, 2, 8, 1, 0]);
  });

  it("has one change that passes all six replays", () => {
    expect(FIXES.filter((f) => tryFix(f.id).every((o) => o.ok)).map((f) => f.id)).toEqual(["check"]);
    expect(INVESTIGATIONS.length + 3).toBe(REPLAY_MAX);
  });
});

describe("Audit Trail", () => {
  it("has one broken entry, at 7, visible in its hashes", () => {
    expect(brokenSeq()).toBe(7);
    expect(rows().filter((r) => r.now !== r.entry.hash).map((r) => r.entry.seq)).toEqual([7]);
  });

  it("finds the approver and the replaced policy", () => {
    expect(approver()).toBe("u-202");
    expect([usedVersion(), currentVersion()]).toEqual(["v2", "v3"]);
    expect(rows()[REPLACED_AT_SEQ - 1].entry).toMatchObject({ action: "policy.publish", policyVersion: "v3" });
    expect(CARDS.length + 3).toBe(AUDIT_MAX);
  });
});

describe("Night Shift", () => {
  it("scores 12 for the best setup", () => {
    expect(score(BEST, night(BEST))).toBe(NIGHT_MAX);
    for (const stage of STAGES) expect(stage.options.map((o) => o.id)).toContain(stage.best);
  });

  it("scores less for any wrong pick", () => {
    for (const stage of STAGES) {
      const wrong = stage.options.find((o) => o.id !== stage.best)!;
      const picks = { ...BEST, [stage.id]: wrong.id } as TelemetryConfig;
      expect(score(picks, night(picks))).toBeLessThan(NIGHT_MAX - 1);
    }
  });
});
