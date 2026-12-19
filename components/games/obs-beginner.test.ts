/** AI Observability Beginner games: every authored expectation equals what the engine computes. */
import { describe, expect, it } from "vitest";
import { GAMES } from "./registry";
import { joinRounds, readRounds } from "./trace-detective/logic";
import { inspectRounds, storedValue, CAPTURE_FIELDS } from "./span-inspector/logic";
import { DIAGNOSES, why } from "./chunk-trail/logic";
import { buildQuery, LINES, problemOf, PROBLEMS, QUESTIONS, runOnDay } from "./log-sleuth/logic";
import { TRAIL_CASES, trailDiagnosis } from "@/data/topics/ai-observability/traces";
import { criticalPath, selfTime } from "@/lib/obs/trace";

const nameOf = (round: ReturnType<typeof readRounds>[number], id: string) => round.rows.find((r) => r.span.spanId === id)!.span.name;

describe("Trace Detective", () => {
  const rounds = readRounds();

  it("computes each question's span", () => {
    expect(rounds.map((r) => [r.id, nameOf(r, r.answer)])).toEqual([
      ["slow-answer-0", "answer"],
      ["slow-answer-1", "chat a-large"],
      ["failed-lookup-0", "execute_tool get_order"],
      ["failed-lookup-1", "execute_tool search_help"],
      ["slow-handler-0", "POST /v1/replies"],
      ["slow-handler-1", "chat a-small"],
    ]);
  });

  it("puts a bigger span off the critical path as the trap in each speed-up question", () => {
    for (const r of rounds.filter((x) => x.ask === "speed-up")) {
      const spans = r.rows.map((row) => row.span);
      const path = new Set(criticalPath(spans));
      const answer = spans.find((s) => s.spanId === r.answer)!;
      const trap = spans.filter((s) => !path.has(s.spanId)).sort((a, b) => selfTime(b, spans) - selfTime(a, spans))[0];
      expect(selfTime(trap, spans)).toBeGreaterThan(selfTime(answer, spans));
    }
  });

  it("finds each broken trace's cause from its symptom", () => {
    expect(joinRounds().map((r) => r.cause)).toEqual(["no-traceparent", "no-span-link", "clock-skew"]);
    expect(joinRounds().map((r) => r.traces.length)).toEqual([2, 2, 1]);
  });

  it("matches its registered maximum", () => {
    expect(rounds.length + joinRounds().length).toBe(GAMES["trace-detective"].max);
  });
});

describe("Span Inspector", () => {
  const rounds = inspectRounds();

  it("finds the span and the kind in each run", () => {
    expect(rounds.map((r) => r.problem.kind)).toEqual(["wrong-argument", "error-ignored", "cut-off"]);
    const span = (r: (typeof rounds)[number]) => r.nodes.find((n) => n.span.spanId === r.problem.spanId)!.span.name;
    expect(rounds.map(span)).toEqual(["execute_tool issue_refund", "chat a-large", "chat a-large"]);
    expect(rounds[0].problem.why).toContain("A-10243");
  });

  it("shows what each capture policy stores", () => {
    const message = CAPTURE_FIELDS.find((f) => f.key === "gen_ai.input.messages")!;
    expect(storedValue(message, "redact")).toBe("Please refund my tent from A-10234. Reach me at [email] or [phone].");
    expect(storedValue(message, "drop")).toBeNull();
    // Redaction looks for personal data, not keys: only dropping the header keeps the key out.
    const key = CAPTURE_FIELDS.find((f) => f.key === "http.request.header.authorization")!;
    expect(storedValue(key, "redact")).toContain("sk-live");
    expect(storedValue(key, "drop")).toBeNull();
  });

  it("matches its registered maximum", () => {
    expect(rounds.length * 2 + CAPTURE_FIELDS.length).toBe(GAMES["span-inspector"].max);
  });
});

describe("Chunk Trail", () => {
  it("uses each diagnosis exactly once, each explained from the spans", () => {
    expect([...TRAIL_CASES.map(trailDiagnosis)].sort()).toEqual([...DIAGNOSES].sort());
    for (const c of TRAIL_CASES) expect(why(c)).not.toBe("Nothing went wrong.");
    expect(why(TRAIL_CASES[2])).toMatch(/rank 1 before reranking and 3 after/);
  });

  it("matches its registered maximum", () => {
    expect(TRAIL_CASES.length + 3).toBe(GAMES["chunk-trail"].max);
  });
});

describe("Log Sleuth", () => {
  it("each line has a different problem, found by the linter", () => {
    expect(LINES.map((l) => problemOf(l.line))).toEqual(["secret", "free-text", "none", "no-request-id", "personal-data"]);
    expect(new Set(LINES.map((l) => problemOf(l.line)))).toEqual(new Set(PROBLEMS));
  });

  const answers = (qi: number, ids: string[]) => {
    const q = QUESTIONS[qi];
    const query = buildQuery(q.chips, new Set(ids));
    return q.answers(runOnDay(query), query);
  };

  it("the right chips answer each question", () => {
    QUESTIONS.forEach((q, i) => expect(answers(i, [...q.correct]), q.id).toBe(true));
  });

  it("a wrong query shows a real, wrong result", () => {
    const [q1, q2, q3] = QUESTIONS;
    // A 429 is logged at warn: filtering on errors finds nothing.
    expect(answers(0, [q1.correct[0], "level=error"])).toBe(false);
    expect(answers(0, ["tenant=t-bikes"])).toBe(false);
    expect(answers(1, [...q2.correct, "level=error"])).toBe(false);
    expect(answers(1, [...q2.correct, "route=/v1/replies"])).toBe(false);
    expect(answers(1, ["tenant=t-bikes", "time=14"])).toBe(false);
    expect(answers(2, ["group=fingerprint"])).toBe(false);
    expect(answers(2, ["level=error", "group=tenant"])).toBe(false);
    expect(answers(2, [...q3.correct, "tenant=t-bikes"])).toBe(false);
    expect(runOnDay(buildQuery(q2.chips, new Set(q2.correct))).count).toBeGreaterThanOrEqual(200);
  });

  it("matches its registered maximum", () => {
    expect(LINES.length + QUESTIONS.length).toBe(GAMES["log-sleuth"].max);
  });
});
