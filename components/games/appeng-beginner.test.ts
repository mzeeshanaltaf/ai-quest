/** Every outcome the Beginner games and animations rely on, held to what the engine computes. */
import { describe, expect, it } from "vitest";
import { APP_SAMPLES } from "@/components/lesson/appSamples";
import { BADGES, ENDPOINT_REQUESTS, RACE, WIRE_CHUNKS } from "@/data/topics/ai-app-engineering/demos";
import { AUTH } from "@/data/topics/ai-app-engineering/server";
import { ERROR_SCHEMA } from "@/data/topics/ai-app-engineering/product";
import { verifyToken } from "@/lib/appeng/auth";
import { screenAfter, streamReply } from "@/lib/appeng/sse";
import { validate } from "@/lib/jsonSchema";
import * as badge from "./badge-check/logic";
import * as contract from "./contract-check/logic";
import * as fail from "./fail-gracefully/logic";
import * as stitch from "./stream-stitcher/logic";
import * as who from "./who-can/logic";

describe("Contract Check", () => {
  it("gets each request's answer from the pipeline", () => {
    expect(Object.fromEntries(contract.REQUESTS.map((r) => [r.id, contract.verdictFor(r)]))).toEqual({
      valid: "200",
      missing: "422:message",
      long: "422:message",
      extra: "422:system_prompt",
      model: "422:model",
      anonymous: "401",
    });
    const offered = new Set<string>(contract.VERDICTS.map((v) => v.id));
    for (const request of contract.REQUESTS) expect(offered.has(contract.verdictFor(request))).toBe(true);
  });

  it("calls a change breaking only when the detector does", () => {
    expect(Object.fromEntries(contract.CHANGES.map((c) => [c.id, contract.breaks(c)]))).toEqual({
      tone: false,
      rename: true,
      require: true,
      endpoint: false,
      type: true,
    });
    for (const change of contract.CHANGES) expect(contract.changesFor(change).length, change.id).toBeGreaterThan(0);
  });

  it("scores 11 at most", () => {
    expect(contract.REQUESTS.length + contract.CHANGES.length).toBe(contract.MAX_SCORE);
  });
});

describe("Stream Stitcher", () => {
  const counts = stitch.CHUNKS.map((_, i) => i + 1);

  it("cuts the stream in awkward places, and the parser still gets it all", () => {
    expect(stitch.CHUNKS).toHaveLength(5);
    expect(screenAfter(stitch.CHUNKS)).toEqual({ text: "Your tent ships on Friday. Tracking follows by email.", status: "done" });
    // Every cut leaves an event unfinished.
    for (const chunk of stitch.CHUNKS.slice(0, -1)) expect(chunk.endsWith("\n\n")).toBe(false);
  });

  it("shows each screen the parser computes", () => {
    expect(counts.map(stitch.rightScreen)).toEqual([
      "Your",
      "Your tent",
      "Your tent ships",
      "Your tent ships on Friday. Tracking follows",
      "Your tent ships on Friday. Tracking follows by email.",
    ]);
  });

  it("offers three different screens for every chunk", () => {
    for (const count of counts) {
      const options = [stitch.rightScreen(count), stitch.brokenScreen(count), stitch.droppedScreen(count)];
      expect(new Set(options).size, `chunk ${count}: ${options.join(" | ")}`).toBe(3);
    }
  });

  it("has an explanation per chunk and a listed action per situation", () => {
    expect(stitch.EXPLAIN).toHaveLength(stitch.CHUNKS.length);
    for (const s of stitch.SITUATIONS) expect(stitch.ACTIONS.some((a) => a.id === s.answer)).toBe(true);
    expect(stitch.CHUNKS.length + stitch.SITUATIONS.length).toBe(stitch.MAX_SCORE);
  });
});

describe("Fail Gracefully", () => {
  it("takes each action from the taxonomy", () => {
    expect(Object.fromEntries(fail.CASES.map((c) => [c.id, fail.verdictFor(c)]))).toEqual({
      timeout: "retry",
      overloaded: "fallback",
      invalid: "re-ask",
      empty: "reject",
      key: "alert",
      "all-down": "degrade",
    });
    for (const c of fail.CASES) expect(fail.CHOICES).toContain(fail.verdictFor(c));
    expect(fail.statusOf("provider-auth")).toBe(503);
    expect(fail.statusOf("invalid-input")).toBe(422);
  });

  it("builds the good error bodies, which leak nothing", () => {
    for (const c of fail.BODY_CASES) {
      expect(validate(ERROR_SCHEMA, c.good.body).valid, c.id).toBe(true);
      expect(validate(ERROR_SCHEMA, c.leaky).valid).toBe(false);
      expect(validate(ERROR_SCHEMA, c.vague).valid).toBe(false);
      expect(JSON.stringify(c.good.body)).not.toMatch(/sk-|redis|llm\.py|prompt/i);
    }
    expect(fail.BODY_CASES.map((c) => c.good.status)).toEqual([503, 429, 503]);
    expect(fail.CASES.length + fail.BODY_CASES.length).toBe(fail.MAX_SCORE);
  });
});

describe("Badge Check", () => {
  it("gets each verdict from auth.ts against the fixed now", () => {
    expect(Object.fromEntries(badge.CASES.map((c) => [c.id, badge.verdictFor(c)]))).toEqual({
      valid: "accept",
      expired: "expired",
      edited: "signature",
      none: "algorithm",
      revoked: "revoked",
      body: "accept-own",
    });
  });

  it("shows what it judges by, and never the whole key", () => {
    const text = Object.fromEntries(badge.CASES.map((c) => [c.id, badge.shown(c)]));
    expect(text.expired).toContain("now      10:00:00");
    expect(text.expired).toContain("expires 09:58:00");
    expect(text.none).toContain('"alg":"none"');
    expect(text.revoked).toContain("revoked: yes");
    expect(text.revoked).not.toContain("b7d05a63");
    expect(text.body).toContain('"user_id":"u-202"');
  });

  it("has four secrets with three options", () => {
    expect(badge.STORAGE).toHaveLength(4);
    for (const s of badge.STORAGE) expect(new Set(s.options.map((o) => o.text)).size).toBe(3);
    expect(badge.CASES.length + badge.STORAGE.length).toBe(badge.MAX_SCORE);
  });
});

describe("Who Can?", () => {
  it("gets each verdict from the policy engine", () => {
    expect(Object.fromEntries(who.CASES.map((c) => [c.id, who.verdictFor(c)]))).toEqual({
      send: "allow",
      "viewer-settings": "403",
      "own-conversation": "allow",
      "edit-url": "404",
      "claims-admin": "403",
      "other-admin": "404",
      "hidden-button": "403",
      "agent-run": "403",
    });
  });

  it("places each rule", () => {
    for (const rule of who.RULES) expect(who.PLACES.some((p) => p.id === rule.answer)).toBe(true);
    expect(who.CASES.length + who.RULES.length).toBe(who.MAX_SCORE);
  });
});

describe("the animations", () => {
  it("EndpointBlueprint: one request gets through, one stops at the schema check", () => {
    const [good, bad] = ENDPOINT_REQUESTS.map((r) => r.run());
    expect([good.response.status, good.stoppedAt]).toEqual([200, null]);
    expect([bad.response.status, bad.stoppedAt, bad.errors[0].path]).toEqual([422, "validate", "system_prompt"]);
  });

  it("StreamRace: Stop lands mid-reply, and a wire chunk splits a line", () => {
    const call = { pieces: Array.from({ length: RACE.outputTokens }, () => ""), inputTokens: RACE.inputTokens };
    const stopped = streamReply({ ...call, stopAt: RACE.stopAt });
    expect(stopped.cancelled).toBe(true);
    expect(stopped.billedOutput).toBeGreaterThan(RACE.outputTokens / 4);
    expect(screenAfter(WIRE_CHUNKS).status).toBe("done");
    expect(WIRE_CHUNKS[0].endsWith("\n")).toBe(false);
  });

  it("BadgeCheckpoint: good, edited and expired", () => {
    expect(BADGES.map((b) => verifyToken(b.token, AUTH)).map((r) => (r.ok ? "ok" : r.reason))).toEqual(["ok", "signature", "expired"]);
  });
});

describe("code samples", () => {
  it("are at most 15 lines", () => {
    for (const [name, [, code]] of Object.entries(APP_SAMPLES)) expect(code.split("\n").length, name).toBeLessThanOrEqual(15);
  });
});
