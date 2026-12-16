import { describe, expect, it } from "vitest";
import { CHAIN_OPTIONS, DAYS } from "@/data/topics/ai-app-engineering/outages";
import { ENDPOINTS, ERROR_SCHEMA, NOW_SECONDS, POLICY, TOKEN_SECRET, USERS, endpointById } from "@/data/topics/ai-app-engineering/product";
import { validate } from "../jsonSchema";
import { diffContracts, isBreaking, runPipeline, type PipelineDeps } from "./api";
import { accessToken, authenticate, checkLights, keyRecord, refresh, signToken, tamper, verifyToken, type Session } from "./auth";
import { authorize, authorizeToolCall } from "./authz";
import { actionFor, errorResponse, logLine, runChain, TAXONOMY, type FailureKind } from "./errors";
import { applyEvents, createParser, deltaEvent, doneEvent, EMPTY_SCREEN, encodeEvent, errorEvent, screenAfter, splitAt, streamReply, toBytes } from "./sse";
import type { Endpoint, Identity } from "./types";

const context = { secret: TOKEN_SECRET, now: NOW_SECONDS };
const agent: Identity = { userId: "u-101", tenantId: "t-acme", role: "agent" };
const session: Session = { sid: "s-1", identity: agent, refreshExpires: NOW_SECONDS + 86_400 };
const token = accessToken(session, { ...context, lifetime: 900 });

describe("server-sent events", () => {
  const wire = [deltaEvent("Café "), deltaEvent("tent ⛺"), doneEvent("stop", { input_tokens: 10, output_tokens: 2 })].map(encodeEvent).join("");
  const bytes = toBytes(wire);
  const events = (chunks: Uint8Array[]) => {
    const parser = createParser();
    return chunks.flatMap((chunk) => parser.push(chunk));
  };

  it("gives the same events however the bytes are split, characters included", () => {
    const whole = events([bytes]);
    expect(whole.map((e) => e.event)).toEqual(["delta", "delta", "done"]);
    for (let a = 1; a < bytes.length; a++) {
      expect(events(splitAt(bytes, [a]))).toEqual(whole);
      expect(events(splitAt(bytes, [a, Math.min(a + 3, bytes.length)]))).toEqual(whole);
    }
    expect(events([...bytes].map((byte) => Uint8Array.of(byte)))).toEqual(whole);
  });

  it("hands on nothing until the blank line arrives", () => {
    const parser = createParser();
    expect(parser.push("data: hel")).toEqual([]);
    expect(parser.push("lo\n")).toEqual([]);
    expect(parser.pending()).toBe("data: hello\n");
    expect(parser.push("\n")).toEqual([{ event: "message", data: "hello" }]);
    expect(parser.pending()).toBe("");
  });

  it("reads CRLF, comments and several data lines", () => {
    const parser = createParser();
    expect(parser.push(": ping\r\n\r\ndata: a\r")).toEqual([]);
    expect(parser.push("\ndata: b\r\n\r\n")).toEqual([{ event: "message", data: "a\nb" }]);
    expect(createParser().push(encodeEvent({ data: "a\nb" }))).toEqual([{ event: "message", data: "a\nb" }]);
  });

  it("builds the screen, and ends it on done or error", () => {
    expect(screenAfter([bytes])).toEqual({ text: "Café tent ⛺", status: "done" });
    const failed = applyEvents(EMPTY_SCREEN, [deltaEvent("Half a"), errorEvent("unavailable", "Try again.", "req_1")]);
    expect(failed).toEqual({ text: "Half a", status: "error" });
  });

  it("stops the meter only when the upstream call is aborted", () => {
    const pieces = Array.from({ length: 100 }, () => "x");
    const full = streamReply({ pieces, inputTokens: 500 });
    expect(full.cancelled).toBe(false);
    expect(full.billedOutput).toBe(100);
    expect(full.firstTokenSeconds).toBeLessThan(full.totalSeconds);

    const stopped = streamReply({ pieces, inputTokens: 500, stopAt: full.totalSeconds / 2 });
    expect(stopped.cancelled).toBe(true);
    expect(stopped.billedOutput).toBe(stopped.delivered.length);
    expect(stopped.billedOutput).toBeLessThan(60);
    expect(streamReply({ pieces, inputTokens: 500, stopAt: full.totalSeconds / 2, abortUpstream: false }).billedOutput).toBe(100);
  });
});

describe("the request pipeline", () => {
  const replies = endpointById("replies");
  const deps: PipelineDeps = {
    authenticate: (request) => {
      const result = authenticate(request, context);
      return result.ok ? result.identity : null;
    },
    authorize: (identity) => authorize(POLICY, identity, "reply:create"),
    callModel: () => ({ reply_id: "r-1", reply: "Hi.", finish_reason: "stop", usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } }),
  };
  const run = (body: unknown, authorization: string | undefined = `Bearer ${token}`, extra: Partial<PipelineDeps> = {}) =>
    runPipeline(replies, { authorization, body }, { ...deps, ...extra }, "req_1");

  it("checks identity before the body", () => {
    const both = runPipeline(replies, { body: {} }, deps, "req_1");
    expect([both.response.status, both.stoppedAt]).toEqual([401, "authenticate"]);
    expect(run({}).response.status).toBe(422);
  });

  it("names the field that is wrong", () => {
    expect(run({ message: "Hi", system_prompt: "x" }).errors[0].path).toBe("system_prompt");
    expect(run({ message: "x".repeat(2001) }).errors[0].keyword).toBe("maxLength");
    expect(run({ message: "Hi", model: "giant-xl" }).errors[0].path).toBe("model");
    expect((run({}).response.body as { message: string }).message).toContain('"message"');
  });

  it("answers in the response's shape, and stops at permissions and limits", () => {
    const ok = run({ message: "Hi" });
    expect(ok.response.status).toBe(200);
    expect(validate(replies.response, ok.response.body).valid).toBe(true);
    expect(run({ message: "Hi" }, undefined, { authorize: () => ({ allowed: false, status: 403, reason: "no" }) }).response.status).toBe(403);
    const limited = run({ message: "Hi" }, undefined, { overLimit: () => 20 });
    expect([limited.response.status, (limited.response.body as { retry_after: number }).retry_after]).toEqual([429, 20]);
  });

  it("never sends on a reply that doesn't match the schema", () => {
    const bad = run({ message: "Hi" }, undefined, { callModel: () => ({ reply: "Hi." }) });
    expect([bad.response.status, bad.stoppedAt]).toEqual([503, "output"]);
    expect(validate(ERROR_SCHEMA, bad.response.body).valid).toBe(true);
  });
});

describe("breaking changes", () => {
  const withReplies = (change: (endpoint: Endpoint) => Endpoint) => ENDPOINTS.map((e) => (e.id === "replies" ? change(e) : e));
  const request = (properties: object, required?: string[]) =>
    withReplies((e) => ({ ...e, request: { ...e.request!, properties: { ...e.request!.properties, ...properties }, required: required ?? e.request!.required } }));

  it("finds nothing in an unchanged contract", () => {
    expect(diffContracts(ENDPOINTS, ENDPOINTS)).toEqual([]);
  });

  it("lets optional things be added", () => {
    expect(isBreaking(diffContracts(ENDPOINTS, request({ tone: { type: "string" } })))).toBe(false);
    expect(isBreaking(diffContracts(ENDPOINTS, request({ model: { type: "string", enum: ["small", "large", "auto"] } })))).toBe(false);
    expect(isBreaking(diffContracts(ENDPOINTS.slice(1), ENDPOINTS))).toBe(false);
  });

  it("catches what breaks callers", () => {
    expect(isBreaking(diffContracts(ENDPOINTS, request({}, ["message", "conversation_id"])))).toBe(true);
    expect(isBreaking(diffContracts(ENDPOINTS, request({ tone: { type: "string" } }, ["message", "tone"])))).toBe(true);
    expect(isBreaking(diffContracts(ENDPOINTS, request({ message: { type: "string", minLength: 1, maxLength: 100 } })))).toBe(true);
    expect(isBreaking(diffContracts(ENDPOINTS, request({ model: { type: "string", enum: ["small"] } })))).toBe(true);
    expect(isBreaking(diffContracts(ENDPOINTS, ENDPOINTS.slice(1)))).toBe(true);
    const renamed = withReplies((e) => {
      const { reply, ...rest } = e.response.properties!;
      return { ...e, response: { ...e.response, properties: { ...rest, text: reply }, required: ["reply_id", "text", "finish_reason", "usage"] } };
    });
    expect(diffContracts(ENDPOINTS, renamed).filter((c) => c.breaking).map((c) => c.at)).toEqual(["POST /v1/replies response.reply"]);
  });
});

describe("errors", () => {
  const all = { retriesLeft: 1, hasFallback: true, hasCachedAnswer: true };

  it("picks an action for each kind of failure", () => {
    expect(actionFor("timeout", all)).toBe("retry");
    expect(actionFor("provider-overloaded", { ...all, retriesLeft: 0 })).toBe("fallback");
    expect(actionFor("invalid-output", all)).toBe("re-ask");
    expect(actionFor("invalid-input", all)).toBe("reject");
    expect(actionFor("provider-auth", all)).toBe("alert");
    expect(actionFor("provider-overloaded", { retriesLeft: 0, hasFallback: false, hasCachedAnswer: true })).toBe("degrade");
    expect(actionFor("provider-overloaded", { retriesLeft: 0, hasFallback: false, hasCachedAnswer: false })).toBe("fail");
  });

  it("uses 4xx only for the caller's own faults", () => {
    for (const info of Object.values(TAXONOMY)) expect(info.status >= 500, info.label).toBe(info.fault !== "caller");
    expect(TAXONOMY["provider-auth"].status).toBe(503);
  });

  it("never puts internal details in the caller's error body", () => {
    for (const kind of Object.keys(TAXONOMY) as FailureKind[]) {
      const report = { kind, requestId: "req_9", internal: "Traceback: sk-secret at /app/llm.py" };
      const { body } = errorResponse(report);
      expect(JSON.stringify(body)).not.toMatch(/secret|Traceback/);
      expect(validate(ERROR_SCHEMA, body).valid).toBe(true);
      expect(logLine(report)).toContain("sk-secret");
    }
  });

  it("works down the fallback chain on each day", () => {
    const results = DAYS.map((day) => runChain(day.rungs, { ...CHAIN_OPTIONS, requestId: day.requestId }));
    expect(results.map((r) => r.answeredBy)).toEqual(["b-large", "help", null]);
    expect(results.map((r) => r.response.status)).toEqual([200, 200, 503]);
    expect(results[0].steps.map((s) => s.next)).toEqual(["retry", "fallback", "answered"]);
    expect(results[1].steps.map((s) => s.next)).toEqual(["retry", "fallback", "retry", "degrade", "answered"]);
    expect(results[2].steps.at(-1)!.next).toBe("fail");
    expect(JSON.stringify(results[2].response.body)).not.toContain("provider-a.example");
    expect(results[0].log.join("\n")).toContain("provider-a.example");
    for (const result of results) {
      const times = result.steps.map((s) => s.at);
      expect(times).toEqual([...times].sort((a, b) => a - b));
    }
  });

  it("alerts, without retrying, when our own key is rejected", () => {
    const result = runChain(
      [{ id: "a", label: "A", kind: "model", outcomes: ["provider-auth", "ok"] }],
      { ...CHAIN_OPTIONS, requestId: "req_1" },
    );
    expect(result.alerted).toBe(true);
    expect(result.steps).toHaveLength(1);
    expect(result.response.status).toBe(503);
  });
});

describe("authentication", () => {
  it("accepts a good token and reads the identity from it alone", () => {
    const result = authenticate({ authorization: `Bearer ${token}`, body: { user_id: "u-202" } }, context);
    expect(result).toEqual({ ok: true, via: "token", identity: agent });
  });

  it("fails the signature of an edited payload", () => {
    expect(verifyToken(tamper(token, { role: "admin" }), context)).toEqual({ ok: false, reason: "signature" });
    expect(verifyToken(token, { ...context, secret: "another" })).toEqual({ ok: false, reason: "signature" });
  });

  it("refuses alg none, expired tokens and revoked sessions", () => {
    const claims = { sub: "u-101", tenant: "t-acme", role: "admin" as const, sid: "s-1", iat: NOW_SECONDS, exp: NOW_SECONDS + 900 };
    expect(verifyToken(signToken(claims, TOKEN_SECRET, "none"), context)).toEqual({ ok: false, reason: "algorithm" });
    expect(verifyToken(token, { ...context, now: NOW_SECONDS + 900 })).toEqual({ ok: false, reason: "expired" });
    expect(verifyToken(token, { ...context, revoked: new Set(["s-1"]) })).toEqual({ ok: false, reason: "revoked" });
    expect(verifyToken("nonsense", context)).toEqual({ ok: false, reason: "malformed" });
    expect(checkLights({ ok: false, reason: "expired" }).map((l) => l.state)).toEqual(["pass", "fail", "skipped"]);
  });

  it("refreshes a live session and not a revoked one", () => {
    const later = { secret: TOKEN_SECRET, now: NOW_SECONDS + 1000, lifetime: 900 };
    expect(verifyToken(refresh(session, later)!, later).ok).toBe(true);
    expect(refresh(session, { ...later, revoked: new Set(["s-1"]) })).toBeNull();
  });

  it("finds API keys by their hash and honours revocation", () => {
    const records = [keyRecord("aa_live_1111aaaa", "key-1", "t-bikes"), keyRecord("aa_live_2222bbbb", "key-2", "t-books", { revoked: true })];
    expect(JSON.stringify(records)).not.toContain("aaaa");
    const use = (key: string) => authenticate({ authorization: `Bearer ${key}` }, { ...context, keys: records });
    expect(use("aa_live_1111aaaa")).toEqual({ ok: true, via: "api-key", identity: { userId: "key-1", tenantId: "t-bikes", role: "agent" } });
    expect(use("aa_live_2222bbbb")).toEqual({ ok: false, reason: "revoked" });
    expect(use("aa_live_3333cccc")).toEqual({ ok: false, reason: "unknown-key" });
    expect(authenticate({}, context)).toEqual({ ok: false, reason: "missing" });
  });
});

describe("authorization", () => {
  const permissions = [...new Set(Object.values(POLICY).flatMap((grants) => Object.keys(grants)))] as (keyof (typeof POLICY)["admin"])[];

  it("denies every request for another tenant's resource with a 404", () => {
    for (const user of USERS) {
      for (const permission of permissions) {
        const verdict = authorize(POLICY, { userId: user.id, tenantId: user.tenantId, role: user.role }, permission, { tenantId: "t-other", ownerId: user.id });
        expect(verdict).toMatchObject({ allowed: false, status: 404 });
      }
    }
  });

  it("denies by default, asks who is there and checks ownership", () => {
    expect(authorize(POLICY, null, "conversation:read")).toMatchObject({ status: 401 });
    expect(authorize(POLICY, agent, "settings:update")).toMatchObject({ status: 403 });
    expect(authorize(POLICY, agent, "draft:edit", { tenantId: "t-acme", ownerId: "u-101" })).toEqual({ allowed: true });
    expect(authorize(POLICY, agent, "draft:edit", { tenantId: "t-acme", ownerId: "u-202" })).toMatchObject({ status: 403 });
    expect(authorize(POLICY, { ...agent, role: "admin" }, "draft:edit", { tenantId: "t-acme", ownerId: "u-101" })).toEqual({ allowed: true });
  });

  it("gives a tool call the permissions of the user it acts for", () => {
    const tools = { send_reply: "reply:send" } as const;
    expect(authorizeToolCall(POLICY, tools, agent, "send_reply")).toEqual({ allowed: true });
    expect(authorizeToolCall(POLICY, tools, { ...agent, role: "viewer" }, "send_reply")).toMatchObject({ status: 403 });
    expect(authorizeToolCall(POLICY, tools, agent, "delete_everything")).toMatchObject({ status: 403 });
    expect(authorizeToolCall(POLICY, tools, agent, "toString")).toMatchObject({ status: 403 });
  });
});
