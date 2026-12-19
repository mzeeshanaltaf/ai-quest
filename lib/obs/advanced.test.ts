import { describe, expect, it } from "vitest";
import { FACTS } from "@/data/facts";
import { append, buildLog, canonical, chainOf, GENESIS, policyInForce, POLICY_CHANGE, staleEntries, tamper, verify } from "./audit";
import { sha256 } from "./sha256";
import { backendView, isInvented, mapSpan, renameAttributes, spanType, UNKNOWN_MODEL, validateSpan } from "./semconv";
import type { Span } from "./types";

const A = FACTS.genaiSemconv.attributes;

describe("sha256", () => {
  // The standard test vectors (FIPS 180-2, appendix B) and the empty string.
  it.each([
    ["", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"],
    ["abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
    ["abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq", "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1"],
    ["a".repeat(1_000_000), "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0"],
  ])("hashes the test vector of %#", (message, hash) => {
    expect(sha256(message)).toBe(hash);
  });

  it("hashes UTF-8 bytes", () => {
    expect(sha256("é")).toBe("4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c");
  });
});

const ENTRIES = [1, 2, 3, 4].map((i) => ({ time: i, tenant: "t-acme", actor: `u-${i}`, actorKind: "person" as const, action: "a", target: `x-${i}` }));

describe("audit chain", () => {
  const log = buildLog(ENTRIES);
  const head = log.at(-1)!.hash;

  it("chains each entry to the one before and verifies an untouched log", () => {
    expect(log[0].prevHash).toBe(GENESIS);
    expect(log[1].prevHash).toBe(log[0].hash);
    expect(log.map((e) => e.seq)).toEqual([1, 2, 3, 4]);
    expect(verify(log, { head })).toEqual({ ok: true });
  });

  it("finds an edit, a deletion, a swap, a rewrite and a cut-off end", () => {
    expect(verify(tamper(log, 2, { target: "x-9" }))).toEqual({ ok: false, seq: 2, fault: "edited" });
    expect(verify([log[0], log[2], log[3]])).toEqual({ ok: false, seq: 2, fault: "missing" });
    expect(verify([log[0], log[2], log[1], log[3]])).toEqual({ ok: false, seq: 2, fault: "reordered" });
    // Re-hashing the edited entry moves the fault to the next one's link.
    const rehashed = append(log.slice(0, 1), { ...ENTRIES[1], target: "x-9" });
    expect(verify([...rehashed, ...log.slice(2)])).toEqual({ ok: false, seq: 3, fault: "broken-link" });
    // A whole tail rewritten, or cut off, only shows against a hash kept elsewhere.
    const rewritten = buildLog([ENTRIES[0], { ...ENTRIES[1], target: "x-9" }, ENTRIES[2], ENTRIES[3]]);
    expect(verify(rewritten)).toEqual({ ok: true });
    expect(verify(rewritten, { head })).toEqual({ ok: false, seq: 4, fault: "head-mismatch" });
    expect(verify(log.slice(0, 3), { head })).toEqual({ ok: false, seq: 3, fault: "head-mismatch" });
  });

  it("appends without changing the log it was given", () => {
    const longer = append(log, ENTRIES[0]);
    expect(log).toHaveLength(4);
    expect(longer.at(-1)!.seq).toBe(5);
  });

  it("hashes the same content the same whatever order its fields were written in", () => {
    const a = { seq: 1, time: 1, tenant: "t", actor: "u", actorKind: "person" as const, action: "a", target: "x" };
    const b = { target: "x", action: "a", actorKind: "person" as const, actor: "u", tenant: "t", time: 1, seq: 1 };
    expect(canonical(a)).toBe(canonical(b));
  });

  it("reads the chain of responsibility and the policy in force", () => {
    const withPolicy = buildLog([
      { time: 1, tenant: "t", actor: "u-1", actorKind: "person", action: POLICY_CHANGE, target: "p", policyVersion: "v2" },
      { time: 2, tenant: "t", actor: "u-1", actorKind: "person", action: POLICY_CHANGE, target: "p", policyVersion: "v3" },
      { time: 3, tenant: "t", actor: "agent", actorKind: "agent", onBehalfOf: "u-2", approvedBy: "u-1", action: "refund", target: "r", policyVersion: "v2" },
    ]);
    expect(policyInForce(withPolicy, "p", 1)).toBe("v2");
    expect(policyInForce(withPolicy, "p", 3)).toBe("v3");
    expect(staleEntries(withPolicy, "p").map((e) => e.seq)).toEqual([3]);
    expect(chainOf(withPolicy[2])).toEqual([
      { role: "Agent", value: "agent" },
      { role: "On behalf of", value: "u-2" },
      { role: "Approved by", value: "u-1" },
      { role: "Under policy", value: "v2" },
    ]);
  });
});

const span = (name: string, attributes: Span["attributes"], extra: Partial<Span> = {}) => ({ name, attributes, status: "unset" as const, kind: "client" as const, ...extra });

describe("semantic conventions", () => {
  const chat = span("chat a-large", { [A.operation]: "chat", [A.provider]: "provider-a", [A.requestModel]: "a-large", [A.inputTokens]: 100, [A.outputTokens]: 20 });

  it("accepts a conventional span and leaves other spans alone", () => {
    expect(validateSpan(chat, { contentOptIn: false })).toEqual([]);
    expect(validateSpan(span("POST /v1/chat", { "http.route": "/v1/chat" }), { contentOptIn: false })).toEqual([]);
    expect(spanType(span("execute_tool get_order", {}))).toBe("tool");
  });

  it("finds each kind of problem", () => {
    const tool = span("execute_tool get_order", { [A.operation]: "execute_tool" });
    expect(validateSpan(tool, { contentOptIn: false })).toEqual([{ kind: "missing", key: A.toolName }]);
    expect(validateSpan(span(chat.name, { ...chat.attributes, [A.inputTokens]: "100" }), { contentOptIn: false })).toEqual([{ kind: "wrong-type", key: A.inputTokens }]);
    const captured = span(chat.name, { ...chat.attributes, [A.inputMessages]: "hello" });
    expect(validateSpan(captured, { contentOptIn: false })).toEqual([{ kind: "content-not-opted-in", key: A.inputMessages }]);
    expect(validateSpan(captured, { contentOptIn: true })).toEqual([]);
    expect(validateSpan(span(chat.name, { ...chat.attributes, "gen_ai.tenant.id": "t-acme" }), { contentOptIn: false })).toEqual([{ kind: "invented-name", key: "gen_ai.tenant.id" }]);
    expect(validateSpan({ ...chat, status: "error" }, { contentOptIn: false })).toEqual([{ kind: "missing", key: A.errorType }]);
  });

  it("calls only unknown gen_ai names invented", () => {
    expect(isInvented("gen_ai.tenant")).toBe(true);
    expect(isInvented("acme.tenant")).toBe(false);
    expect(isInvented(A.requestModel)).toBe(false);
  });

  it("shows unknown models until the names are mapped", () => {
    const own = span("llm call", { "llm.model": "a-large", prompt_tokens: 100, completion_tokens: 20 });
    expect(backendView([own]).models).toEqual([{ model: UNKNOWN_MODEL, calls: 1, input: 0, output: 0 }]);
    const mapped = mapSpan(own, { renames: { "llm.model": A.requestModel, prompt_tokens: A.inputTokens, completion_tokens: A.outputTokens }, set: { "llm call": { [A.operation]: "chat" } } });
    expect(backendView([mapped]).models).toEqual([{ model: "a-large", calls: 1, input: 100, output: 20 }]);
    expect(renameAttributes({ a: 1, b: 2 }, { a: "c" })).toEqual({ c: 1, b: 2 });
  });
});
