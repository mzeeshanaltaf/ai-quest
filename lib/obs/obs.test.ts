/** The observability engine core: traces, instrumentation, logs and the traffic day generator. */
import { describe, expect, it } from "vitest";
import { createLog, errorGroups, fingerprint, lintLine, normaliseMessage, redactRecord, runQuery, toLine } from "./logs";
import { captureText, cutReply, llmTiming, planDuration, realize, storeFields, teamPlan, type PlanNode } from "./instrument";
import {
  buildTree,
  createIds,
  criticalPath,
  diagnoseSpans,
  encodeTraceparent,
  parallelWith,
  parseTraceparent,
  selfTime,
  traceBounds,
  validateTrace,
  waterfall,
} from "./trace";
import type { LogRecord, Resource, Span } from "./types";

const RES: Resource = { service: "api", host: "api-1" };
const OTHER: Resource = { service: "agent", host: "agent-2" };
const spans = (plan: PlanNode, seed = 1) => realize(plan, createIds(seed), 0, RES);
const named = (all: Span[], name: string) => all.find((s) => s.name === name)!;

/** The request from lesson B1: a stock check beside the retrieval and the model call. */
const plan = (stock: number, chat: number): PlanNode => ({
  name: "POST /chat",
  kind: "server",
  before: 10,
  after: 10,
  children: [
    {
      name: "gather",
      parallel: true,
      children: [
        { name: "check_stock", before: stock },
        { name: "answer", children: [{ name: "retrieve", before: 300 }, { name: "chat", before: chat }] },
      ],
    },
  ],
});

describe("trace IDs and traceparent", () => {
  it("makes W3C-shaped IDs, the same for the same seed", () => {
    const a = createIds(7);
    const b = createIds(7);
    const ta = a.traceId();
    expect(ta).toMatch(/^[0-9a-f]{32}$/);
    expect(a.spanId()).toMatch(/^[0-9a-f]{16}$/);
    expect(b.traceId()).toBe(ta);
  });

  it("round-trips a header and reads the sampled flag", () => {
    const header = encodeTraceparent({ traceId: "4bf92f3577b34da6a3ce929d0e0e4736", spanId: "00f067aa0ba902b7", sampled: true });
    expect(header).toBe("00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01");
    const parsed = parseTraceparent(header);
    expect(parsed.ok && parsed.context.sampled).toBe(true);
    const off = parseTraceparent("00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-00");
    expect(off.ok && off.context.sampled).toBe(false);
  });

  it("rejects a bad version and all-zero IDs", () => {
    expect(parseTraceparent("ff-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01").ok).toBe(false);
    expect(parseTraceparent("0x-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01").ok).toBe(false);
    expect(parseTraceparent("00-00000000000000000000000000000000-00f067aa0ba902b7-01").ok).toBe(false);
    expect(parseTraceparent("00-4bf92f3577b34da6a3ce929d0e0e4736-0000000000000000-01").ok).toBe(false);
    expect(parseTraceparent("00-4BF92F3577B34DA6A3CE929D0E0E4736-00f067aa0ba902b7-01").ok).toBe(false);
    expect(parseTraceparent("00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01-extra").ok).toBe(false);
    // A later version may add fields after the four it shares with 00.
    expect(parseTraceparent("01-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01-extra").ok).toBe(true);
  });
});

describe("reading a trace", () => {
  it("builds the tree and lays the waterfall out from the plan", () => {
    const s = spans(plan(800, 900));
    const { roots } = buildTree(s);
    expect(roots).toHaveLength(1);
    expect(traceBounds(s).total).toBe(planDuration(plan(800, 900)));
    expect(validateTrace(s)).toEqual([]);
    const rows = waterfall(s).rows;
    expect(rows.map((r) => r.span.name)).toEqual(["POST /chat", "gather", "check_stock", "answer", "retrieve", "chat"]);
    expect(rows[0].offset).toBe(0);
    expect(rows[0].width).toBe(1);
  });

  it("finds self time and what ran in parallel", () => {
    const s = spans(plan(800, 900));
    expect(selfTime(named(s, "POST /chat"), s)).toBe(20);
    expect(selfTime(named(s, "answer"), s)).toBe(0);
    expect(parallelWith(s, named(s, "check_stock").spanId).map((x) => x.name)).toEqual(["answer"]);
  });

  it("a span off the critical path can be shortened without changing the total", () => {
    const before = spans(plan(800, 900));
    const path = new Set(criticalPath(before));
    expect(path.has(named(before, "chat").spanId)).toBe(true);
    expect(path.has(named(before, "check_stock").spanId)).toBe(false);
    const total = traceBounds(before).total;
    // Shorten the stock check (off the path): nothing changes.
    expect(traceBounds(spans(plan(400, 900))).total).toBe(total);
    // Shorten the model call (on the path): the request gets shorter.
    expect(traceBounds(spans(plan(800, 500))).total).toBeLessThan(total);
  });

  it("moves the path when the side branch becomes the longest", () => {
    const s = spans(plan(2000, 900));
    const path = new Set(criticalPath(s));
    expect(path.has(named(s, "check_stock").spanId)).toBe(true);
    expect(path.has(named(s, "chat").spanId)).toBe(false);
  });
});

describe("joining services", () => {
  const remote = (propagate: boolean, skewMs = 0): PlanNode => ({
    name: "POST /ops",
    kind: "server",
    before: 5,
    children: [{ name: "call agent", kind: "client", before: 1, children: [{ name: "POST /agent", resource: OTHER, remote: { propagate }, skewMs, before: 50 }] }],
  });

  it("a forwarded traceparent keeps one trace; a missing one makes two", () => {
    const joined = spans(remote(true));
    expect(new Set(joined.map((s) => s.traceId)).size).toBe(1);
    expect(named(joined, "POST /agent").parentSpanId).toBe(named(joined, "call agent").spanId);
    const split = spans(remote(false));
    expect(new Set(split.map((s) => s.traceId)).size).toBe(2);
    expect(diagnoseSpans(split).map((x) => x.kind)).toEqual(["separate-trace"]);
  });

  it("labels a child that starts before its parent as clock skew", () => {
    const skewed = spans(remote(true, -300));
    const issues = validateTrace(skewed);
    expect(issues.map((i) => i.kind)).toEqual(["clock-skew"]);
    expect(issues[0].message).toMatch(/another host/);
  });

  it("a background job without a span link is a trace with no way back", () => {
    const job = (link: boolean): PlanNode => ({ name: "POST /upload", kind: "server", before: 10, children: [{ name: "ingest", job: { link, delay: 100 }, before: 200 }] });
    expect(diagnoseSpans(spans(job(false))).map((x) => x.kind)).toEqual(["unlinked-trace"]);
    const linked = spans(job(true));
    expect(named(linked, "ingest").links[0].traceId).toBe(named(linked, "POST /upload").traceId);
    expect(diagnoseSpans(linked).map((x) => x.kind)).toEqual(["linked-trace"]);
  });

  it("reports orphans, missing roots and spans that never ended", () => {
    const s = spans({ name: "root", before: 10, children: [{ name: "child", before: 5, unended: true }] });
    expect(validateTrace(s).map((i) => i.kind)).toEqual(["unended"]);
    const orphan = s.filter((x) => x.name === "child");
    expect(validateTrace(orphan).map((i) => i.kind)).toEqual(["no-root", "unended", "orphan"]);
  });
});

describe("instrumentation", () => {
  it("times a model call from lib/latency.ts, slower when the provider is", () => {
    const normal = llmTiming({ input: 1000, output: 100 });
    expect(normal.ttft).toBe(520);
    expect(llmTiming({ input: 1000, output: 100, slowdown: 3 }).ttft).toBe(1560);
    expect(llmTiming({ input: 1000, output: 100, speed: 2.5 }).total).toBeLessThan(normal.total);
  });

  it("captures content in full, redacted or not at all", () => {
    const text = "Refund A-10234 for jo@mail.example, card 4242 4242 4242 4242";
    expect(captureText(text, "full")).toBe(text);
    expect(captureText(text, "redacted")).toBe("Refund A-10234 for [email], card •••• 4242");
    expect(captureText(text, "off")).toBeUndefined();
  });

  it("stores each field by its policy", () => {
    const stored = storeFields(
      [
        { key: "tokens", value: 10 },
        { key: "message", value: "write to jo@mail.example" },
        { key: "api_key", value: "sk-live-xyz" },
      ],
      { message: "redact", api_key: "drop" },
    );
    expect(stored).toEqual({ tokens: 10, message: "write to [email]" });
  });

  it("cuts a reply that runs past the token limit", () => {
    expect(cutReply("abcdefghij", 200, 100)).toEqual({ text: "abcde", cut: true });
    expect(cutReply("abc", 50, 100).cut).toBe(false);
  });

  it("turns a multi-agent run into nested agent spans", () => {
    const node = teamPlan(
      {
        status: "final-output",
        events: [
          { type: "model", agent: "triage", input: "refund please" },
          { type: "handoff", from: "triage", to: "refunds" },
          { type: "model", agent: "refunds", input: "refund please" },
        ],
        agent: "refunds",
        output: "Done.",
        turns: 2,
        world: null,
      },
      { triage: "Triage", refunds: "Refunds" },
      { provider: "provider-a", model: "a-large", capture: "full" },
    );
    const s = spans(node);
    const refunds = named(s, "invoke_agent Refunds");
    expect(refunds.parentSpanId).toBe(named(s, "invoke_agent Triage").spanId);
    expect(refunds.attributes["acme.handoff_from"]).toBe("Triage");
    const last = s.filter((x) => x.name === "chat a-large").at(-1)!;
    expect(last.parentSpanId).toBe(refunds.spanId);
    expect(last.attributes["gen_ai.response.finish_reasons"]).toEqual(["stop"]);
  });
});

describe("logs", () => {
  const rec = (message: string, fields: LogRecord["fields"] = {}, level: LogRecord["level"] = "error"): LogRecord => ({ time: 52_350_000, level, message, fields });

  it("redaction removes card numbers that pass the Luhn check and leaves order IDs alone", () => {
    const r = redactRecord(rec("refund for A-10234 paid to card 4242 4242 4242 4242, not 1234 5678 9012 3456", { customer_email: "jo@mail.example", api_key: "sk-live-abcdefghijklmnop" }));
    expect(r.message).toBe("refund for A-10234 paid to card •••• 4242, not 1234 5678 9012 3456");
    expect(r.fields).toEqual({ customer_email: "[email]" });
    const log = createLog();
    log.write(rec("key sk-live-abcdefghijklmnop leaked"));
    expect(log.records()[0].message).toBe("key [secret] leaked");
  });

  it("two error messages that differ only in an ID get the same fingerprint", () => {
    const a = rec("provider_timeout: no first token within 1.5s for req_abc123def456", { error_type: "provider_timeout" });
    const b = rec("provider_timeout: no first token within 1.5s for req_zzz999yyy888", { error_type: "provider_timeout" });
    const c = rec("tool get_order failed for A-10458", { error_type: "tool_error" });
    expect(fingerprint(a)).toBe(fingerprint(b));
    expect(fingerprint(a)).not.toBe(fingerprint(c));
    expect(normaliseMessage("order A-10458 for jo@mail.example, trace 4bf92f3577b34da6a3ce929d0e0e4736")).toBe("order <id> for <email>, trace <id>");
    expect(errorGroups([a, b, c]).map((g) => g.count)).toEqual([2, 1]);
  });

  it("queries by field, time and level, and groups", () => {
    const rows = [
      rec("x", { tenant: "t-bikes", error_type: "rate_limited" }, "warn"),
      rec("y", { tenant: "t-bikes", error_type: "rate_limited" }, "warn"),
      rec("z", { tenant: "t-acme", error_type: "provider_timeout" }),
    ];
    expect(runQuery(rows, { where: { tenant: "t-bikes" } }).count).toBe(2);
    expect(runQuery(rows, { level: "error" }).count).toBe(1);
    expect(runQuery(rows, { from: 0, to: 1000 }).count).toBe(0);
    expect(runQuery(rows, { groupBy: "tenant" }).groups.map((g) => [g.key, g.count])).toEqual([
      ["t-bikes", 2],
      ["t-acme", 1],
    ]);
  });

  it("lints a line: secrets first, then card numbers, then its shape", () => {
    expect(lintLine({ kind: "text", text: "ERROR chat failed for t-bikes after 30s" })).toBe("free-text");
    expect(lintLine({ kind: "structured", record: rec("chat failed", { tenant: "t-bikes" }) })).toBe("no-request-id");
    expect(lintLine({ kind: "structured", record: rec("chat failed", { request_id: "req_1", api_key: "x" }) })).toBe("secret");
    expect(lintLine({ kind: "structured", record: rec("customer paid with 4242 4242 4242 4242", { request_id: "req_1" }) })).toBe("personal-data");
    expect(lintLine({ kind: "structured", record: rec("refund for A-10234 failed", { request_id: "req_1" }) })).toBe("none");
    expect(toLine(rec("chat failed", { tenant: "t-bikes", duration_ms: 30000 }))).toBe("14:32:30 ERROR chat failed for t-bikes after 30.0s");
  });
});
