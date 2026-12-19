/** The traffic day and the Beginner material, held to the engine. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { generateDay, traceOf } from "@/lib/obs/traffic";
import { criticalPath, diagnoseSpans, validateTrace } from "@/lib/obs/trace";
import { errorGroups, runQuery } from "@/lib/obs/logs";
import { DAY, at, trafficDay } from "./traffic";
import { BROKEN_TRACES, germanBroken, germanFixed, spansOf, TRAIL_CASES, trailDiagnosis } from "./traces";
import { TICKETS } from "./tickets";
import { OPS_WORLD, opsRun } from "./shop";

describe("the traffic day", () => {
  const day = trafficDay();

  it("generating the day twice with the same seed gives identical output", () => {
    const again = generateDay(DAY);
    expect(again.requests).toEqual(day.requests);
    expect(again.logs).toEqual(day.logs);
    expect(traceOf(again, day.requests[500])).toEqual(traceOf(day, day.requests[500]));
  });

  it("is generated once per session", () => {
    expect(trafficDay()).toBe(day);
  });

  it("nothing reads the real clock", () => {
    const now = vi.spyOn(Date, "now").mockImplementation(() => {
      throw new Error("the real clock was read");
    });
    try {
      const fresh = generateDay(DAY);
      traceOf(fresh, fresh.requests[0]);
    } finally {
      now.mockRestore();
    }
    const roots = [join(process.cwd(), "lib", "obs"), join(process.cwd(), "data", "topics", "ai-observability")];
    for (const dir of roots) {
      for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"))) {
        expect(readFileSync(join(dir, file), "utf8"), file).not.toMatch(/Date\.now\(|new Date\(|performance\.now\(/);
      }
    }
  });

  it("has the planned shape: about 2,000 ordinary requests plus the incidents", () => {
    const loop = day.requests.filter((r) => r.incidents.includes("loop"));
    expect(day.requests.length).toBe(DAY.requests + loop.length + 1);
    expect(loop).toHaveLength(400);
    expect(new Set(day.requests.map((r) => r.tenant))).toEqual(new Set(["t-acme", "t-bikes", "t-books", "t-gear"]));
    expect(new Set(day.requests.map((r) => r.feature))).toEqual(new Set(["reply", "knowledge", "ops"]));
    for (let i = 1; i < day.requests.length; i++) expect(day.requests[i].at).toBeGreaterThanOrEqual(day.requests[i - 1].at);
  });

  it("every trace is whole, and its root lasts as long as the request", () => {
    for (const r of day.requests.filter((_, i) => i % 97 === 0)) {
      const spans = traceOf(day, r);
      expect(validateTrace(spans), r.id).toEqual([]);
      const root = spans.find((s) => s.parentSpanId === null)!;
      expect(root.traceId).toBe(r.traceId);
      expect(root.end! - root.start).toBe(r.durationMs);
      expect(new Set(spans.map((s) => s.traceId)).size).toBe(1);
      expect(criticalPath(spans)[0]).toBe(root.spanId);
    }
  });

  it("the provider slowdown makes the gateway fall back, and fail where a plan has no fallback", () => {
    const slow = day.requests.filter((r) => r.incidents.includes("slowdown"));
    expect(slow.every((r) => r.at >= at(10) && r.at < at(10, 40))).toBe(true);
    expect(slow.some((r) => r.fellBack && r.status === 200)).toBe(true);
    expect(slow.some((r) => r.tenant === "t-bikes" && r.status === 503 && r.errorType === "provider_timeout")).toBe(true);
    // The EU retailer runs on the other provider and never slows down.
    expect(slow.some((r) => r.tenant === "t-gear")).toBe(false);
  });

  it("the bike shop's loop is refused by its plan's rate limit", () => {
    const loop = day.requests.filter((r) => r.incidents.includes("loop"));
    const refused = loop.filter((r) => r.status === 429);
    // 20 calls a minute against a limit of 10: at least half are refused (more where ordinary requests share the minute).
    expect(refused.length).toBeGreaterThanOrEqual(200);
    expect(refused.every((r) => r.errorType === "rate_limited")).toBe(true);
    const perMinute = new Map<number, number>();
    for (const r of day.requests.filter((x) => x.tenant === "t-bikes" && x.status !== 429)) perMinute.set(Math.floor(r.at / 60_000), (perMinute.get(Math.floor(r.at / 60_000)) ?? 0) + 1);
    expect(Math.max(...perMinute.values())).toBeLessThanOrEqual(10);
  });

  it("the reply prompt change doubles output tokens from 13:00", () => {
    const replies = day.requests.filter((r) => r.feature === "reply" && r.status === 200);
    const before = replies.filter((r) => r.at < at(13) && r.caseId === "draft-return");
    const after = replies.filter((r) => r.at >= at(13) && r.caseId === "draft-return");
    expect(before.every((r) => r.promptVersion === "reply-v7" && r.outputTokens === 150)).toBe(true);
    expect(after.every((r) => r.promptVersion === "reply-v8" && r.outputTokens === 300)).toBe(true);
  });

  it("German questions retrieve the archived policy, all day, with no error", () => {
    const german = day.requests.filter((r) => r.language === "de" && r.status === 200);
    expect(german.length).toBeGreaterThan(20);
    for (const r of german.slice(0, 5)) {
      const retrieval = traceOf(day, r).find((s) => s.name.startsWith("retrieval"))!;
      expect((retrieval.attributes["acme.retrieval.in_prompt"] as string[])[0]).toBe("returns-policy-2024#1");
      expect(retrieval.status).toBe("unset");
    }
  });

  it("the reranker times out silently between 15:00 and 16:30", () => {
    const timed = day.requests.filter((r) => r.incidents.includes("rerank-timeout"));
    expect(timed.length).toBeGreaterThan(30);
    expect(timed.every((r) => r.status === 200)).toBe(true);
    const span = traceOf(day, timed[0]).find((s) => s.name.startsWith("retrieval"))!;
    expect(span.attributes["acme.retrieval.rerank"]).toBe("timeout");
    expect(day.logs.some((l) => l.fields.request_id === timed[0].id && l.level !== "info")).toBe(false);
  });

  it("the wrong refund at 17:20 pays A-10243 after reading A-10234", () => {
    const r = day.requests.find((x) => x.incidents.includes("wrong-refund"))!;
    const tools = traceOf(day, r).filter((s) => s.name.startsWith("execute_tool"));
    expect(tools.map((s) => s.attributes["gen_ai.tool.name"])).toEqual(["get_order", "issue_refund"]);
    expect(String(tools[1].attributes["gen_ai.tool.call.arguments"])).toContain("A-10243");
    expect(opsRun("wrong-refund").world.refunds).toEqual([expect.objectContaining({ order_id: "A-10243", amount: 149 })]);
    expect(OPS_WORLD.orders.some((o) => o.id === "A-10243")).toBe(true);
  });

  it("the largest error group is the provider timeouts", () => {
    expect(errorGroups(day.logs)[0].key).toMatch(/^provider_timeout: provider_timeout:/);
  });
});

describe("tickets", () => {
  const day = trafficDay();
  it.each(TICKETS)("$id quotes a request that exists, at its time and tenant", (t) => {
    const r = day.byId.get(t.requestId);
    expect(r).toBeDefined();
    expect(r!.tenant).toBe(t.tenant);
    const [h, m] = t.time.split(":").map(Number);
    expect(Math.floor(r!.at / 60_000)).toBe(h * 60 + m);
    const tags = r!.incidents;
    expect(tags.includes(t.incident) || (t.incident === "german-retrieval" && r!.language === "de")).toBe(true);
    expect(runQuery(day.logs, { where: { request_id: t.requestId } }).count).toBeGreaterThan(0);
  });
});

describe("Beginner material", () => {
  it("every Chunk Trail case's expected stage matches the diagnosis", () => {
    const expected: Record<string, string> = {
      "german-returns": "wrong-filter",
      "tr2p-delivery": "not-retrieved",
      "pitch-after-poles": "reranked-out",
      "boots-wet": "trimmed",
      waterproof: "ignored",
      kayaks: "correct-abstention",
    };
    for (const c of TRAIL_CASES) expect(trailDiagnosis(c), c.id).toBe(expected[c.id]);
    expect(new Set(TRAIL_CASES.map(trailDiagnosis)).size).toBe(6);
  });

  it("adding the missing filter puts the current German policy first", () => {
    expect(germanBroken().prompt[0].item.meta.doc_id).toBe("returns-policy-2024");
    expect(germanFixed().prompt[0].item.meta.doc_id).toBe("returns-policy-de");
  });

  it("each broken trace has exactly the symptom of its cause", () => {
    const kinds = BROKEN_TRACES.map((b) => diagnoseSpans(spansOf(b.id, b.plan)).map((s) => s.kind));
    expect(kinds).toEqual([["separate-trace"], ["unlinked-trace"], ["clock-skew"]]);
  });

  it("uses .example addresses only", () => {
    const dir = join(process.cwd(), "data", "topics", "ai-observability");
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
      const text = readFileSync(join(dir, file), "utf8");
      for (const m of text.matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) expect(m[1], file).toMatch(/\.example$/);
    }
  });
});
