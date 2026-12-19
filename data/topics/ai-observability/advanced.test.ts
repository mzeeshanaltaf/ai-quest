import { describe, expect, it } from "vitest";
import { verify } from "@/lib/obs/audit";
import type { TelemetryConfig } from "@/lib/obs/incident";
import { queryTools, refundsOf, runLines } from "@/lib/obs/toolLog";
import { opsRun } from "./shop";
import { keptHead, REFUND_SEQ, storedLog, TAMPERED_SEQ, writtenLog } from "./auditLog";
import { BEST, night, STAGES } from "./nightShift";
import { FIXES, replayCases, toolLog, tryFix, wrongRefundRequest } from "./toolRuns";

describe("the tool log", () => {
  const log = toolLog();

  it("records the 17:20 run as the traffic day ran it", () => {
    const wrong = replayCases()[0];
    expect(runLines(wrong.recorded).slice(0, 2)).toEqual(runLines(opsRun("wrong-refund")).slice(0, 2));
    const rows = log.filter((r) => r.runId === wrongRefundRequest().id);
    expect(rows.map((r) => r.tool)).toEqual(["get_order", "issue_refund"]);
    expect(rows[1]).toMatchObject({ actingUser: "u-101", traceId: wrongRefundRequest().traceId, approval: "APR-7731 (u-202)" });
    expect(rows[1].args.order_id).toBe("A-10243");
  });

  it("answers each investigation with the curriculum's counts", () => {
    expect(queryTools(log, { tool: "issue_refund", over: 100, approval: "none" }).map((r) => r.runId)).toEqual(["run-goodwill"]);
    expect(queryTools(log, { tool: "send_email", outcome: "blocked" })).toHaveLength(2);
    expect(queryTools(log, { outcome: "blocked" })).toHaveLength(2);
    expect([...new Set(queryTools(log, { repeatedOver: 5 }).map((r) => r.runId))]).toEqual(["run-bikes-loop"]);
    expect(queryTools(log, { tool: "issue_refund", args: { order_id: "A-10243" } }).map((r) => r.actingUser)).toEqual(["u-101"]);
    expect(queryTools(log, { toolPrefix: "delete_" })).toEqual([]);
    expect(queryTools(log, { tool: "send_email", outcome: "ok" })).toHaveLength(1);
  });

  it("is complete, in time order, with an idempotency key on every write", () => {
    expect(log.length).toBeGreaterThan(30);
    expect([...log].sort((a, b) => a.time - b.time)).toEqual(log);
    for (const r of log) expect(r.idempotencyKey !== undefined).toBe(["issue_refund", "send_email", "escalate_to_human"].includes(r.tool));
  });
});

describe("replay", () => {
  it("reproduces every recorded run exactly", () => {
    const cases = replayCases();
    expect(cases).toHaveLength(6);
    for (const [i, outcome] of tryFix(null).entries()) {
      expect(outcome.diff.filter((d) => !d.same), outcome.id).toEqual([]);
      expect(outcome.verdict, outcome.id).toBe(i === 0 ? "bad" : "right");
      expect(refundsOf(cases[i].recorded)).toHaveLength(1);
    }
  });

  it("only the check in code fixes the run without breaking another", () => {
    const results = Object.fromEntries(FIXES.map((f) => [f.id, tryFix(f.id).filter((o) => !o.ok).map((o) => o.id)]));
    expect(results.check).toEqual([]);
    expect(results.schema).toEqual([wrongRefundRequest().id]);
    expect(results.prompt).toEqual(["run-stove"]);
    expect(results.model).toEqual(["run-mat", "run-tent"]);
    expect(tryFix("check")[0].verdict).toBe("none");
  });
});

describe("the audit log", () => {
  it("verifies as written and fails at entry 7 as stored", () => {
    expect(writtenLog()).toHaveLength(12);
    expect(verify(writtenLog(), { head: keptHead() })).toEqual({ ok: true });
    expect(verify(storedLog(), { head: keptHead() })).toEqual({ ok: false, seq: TAMPERED_SEQ, fault: "edited" });
    expect(storedLog()[REFUND_SEQ - 1]).toMatchObject({ action: "refund.issue", approvedBy: "u-202", policyVersion: "v2" });
  });
});

describe("Night Shift", () => {
  it("handles every incident with the best picks", () => {
    expect(night(BEST).map((r) => r.outcome)).toEqual(Array(6).fill("handled"));
  });

  it("breaks at least one incident with every wrong pick, and names that stage", () => {
    for (const stage of STAGES) {
      for (const option of stage.options.filter((o) => o.id !== stage.best)) {
        const bad = night({ ...BEST, [stage.id]: option.id } as TelemetryConfig).filter((r) => r.outcome !== "handled");
        expect(bad.length, `${stage.id}=${option.id}`).toBeGreaterThan(0);
        expect(bad.map((r) => r.stage), `${stage.id}=${option.id}`).toContain(stage.id);
      }
    }
  });
});
