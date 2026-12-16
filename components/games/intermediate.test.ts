import { describe, expect, it } from "vitest";
import { PIECES, MID_SENTENCE } from "@/components/anim/strawberryData";
import { FACTS } from "@/data/facts";
import { distribution } from "@/lib/sampling";
import { tokenize } from "@/lib/tokenizer";
import { BUG_ANSWER, BUG_CODE, MISSION_COUNT, MISSIONS, TOKEN_LIMITS } from "./api-playground/config";
import {
  missionPassed,
  PROVIDER_IDS,
  requestBody,
  responseBody,
  sendsFor,
  simulate,
  type ApiRequest,
} from "./api-playground/logic";
import { ANALOGIES, ARTICLES, CLUSTERS, PLACEMENTS } from "./embedding-galaxy/config";
import {
  distance,
  NEAREST,
  placementPoints,
  placementScore,
  searchScore,
  shifted,
} from "./embedding-galaxy/logic";
import { MATCHES } from "./latency-race/config";
import { cost, MAX_SCORE as LATENCY_MAX, measure, timing, winner } from "./latency-race/model";
import { CARDS } from "./limit-or-not/config";
import { MAX_SCORE as LIMIT_MAX, sortScore } from "./limit-or-not/logic";
import { LOGITS, TOKENS } from "./turn-the-dial/config";
import { judgeBatch, tasksFor, type Batch, type DialMode } from "./turn-the-dial/logic";

describe("Latency Race model", () => {
  it("makes output the slow part", () => {
    expect(timing({ input: 50, output: 1000 }).total).toBeGreaterThan(timing({ input: 2000, output: 50 }).total * 5);
  });

  it("adds up the time to the first and last token", () => {
    const { firstToken, total } = timing({ input: 5000, output: 101 });
    expect(firstToken).toBeCloseTo(0.3 + 1 + 0.02);
    expect(total).toBeCloseTo(firstToken + 2);
  });

  it("prices input and output separately", () => {
    expect(cost({ input: 1_000_000, output: 0 })).toBe(FACTS.examplePrice.inputPerMillion);
    expect(cost({ input: 0, output: 1_000_000 })).toBe(FACTS.examplePrice.outputPerMillion);
  });

  it("has 6 match-ups with a clear winner each", () => {
    expect(LATENCY_MAX).toBe(6);
    expect(LATENCY_MAX).toBe(MATCHES.length);
    for (const match of MATCHES) {
      const values = [measure(match.metric, match.a), measure(match.metric, match.b)];
      expect(Math.max(...values) / Math.min(...values)).toBeGreaterThan(1.15);
    }
  });

  it("agrees with what the notes say", () => {
    expect(MATCHES.map(winner)).toEqual(["a", "a", "a", "a", "a", "b"]);
  });
});

describe("Embedding Galaxy", () => {
  it("scores a placement by its distance", () => {
    const truth = { x: 50, y: 50 };
    expect([0, 14, 15, 26, 27].map((d) => placementPoints({ x: 50 + d, y: 50 }, truth))).toEqual([1, 1, 0.5, 0.5, 0]);
  });

  it("scales six placements to 3 points", () => {
    expect(placementScore([1, 1, 1, 1, 1, 1])).toBe(3);
    expect(placementScore([1, 1, 1, 0, 0, 0])).toBe(1.5);
    expect(placementScore([1, 0.5, 0, 0, 0, 0])).toBe(1);
    expect(placementScore([0, 0, 0, 0, 0, 0])).toBe(0);
  });

  it("never gives points for the wrong cluster", () => {
    const centres = CLUSTERS.map((c) => ({
      x: c.words.reduce((s, w) => s + w.x, 0) / c.words.length,
      y: c.words.reduce((s, w) => s + w.y, 0) / c.words.length,
    }));
    for (const word of PLACEMENTS) {
      const sorted = [...centres].sort((a, b) => distance(a, word) - distance(b, word));
      // The nearest cluster earns full marks; no other cluster's middle earns anything.
      expect(placementPoints(sorted[0], word), word.text).toBe(1);
      for (const other of sorted.slice(1)) expect(placementPoints(other, word), word.text).toBe(0);
    }
  });

  it("finds the three articles that mean the same as the question", () => {
    expect([...NEAREST].sort()).toEqual(["Change your sign-in details", "I forgot my login", "Recover a locked account"]);
    expect(searchScore(NEAREST)).toBe(3);
    expect(searchScore(["I forgot my login", "Export your data", "Turn on dark mode"])).toBe(1);
    expect(ARTICLES).toHaveLength(8);
  });

  it("lands each analogy on its answer", () => {
    for (const a of ANALOGIES) {
      expect(distance(shifted(a.from, a.to, a.start), a.answer), a.answer.text).toBeLessThan(1);
      expect(a.options).toContain(a.answer.text);
    }
    expect(ANALOGIES).toHaveLength(3);
  });
});

describe("Turn the Dial", () => {
  const odd = TOKENS.map((t, i) => (t.odd ? i : -1)).filter((i) => i >= 0);
  const batch = (temperature: number, topP: number, samples: number[]): Batch => ({
    temperature,
    topP,
    samples,
    dist: distribution(LOGITS, temperature, topP),
  });
  const done = (mode: DialMode, b: Batch) => judgeBatch(mode, b, new Set()).completed;
  const ten = (...first: number[]) => Array.from({ length: 10 }, (_, i) => first[i % first.length]);

  it("has 3 tasks in each mode", () => {
    for (const mode of ["temperature", "top-p"] as const) expect(tasksFor(mode)).toHaveLength(3);
  });

  it("temperature: deterministic at 0, creative at a moderate setting, an oddity when a weird word appears", () => {
    expect(done("temperature", batch(0, 1, ten(0)))).toEqual(["deterministic"]);
    expect(done("temperature", batch(0.9, 1, ten(0, 1, 2)))).toEqual(["creative"]);
    expect(done("temperature", batch(2, 1, ten(0, 1, odd[0])))).toEqual(["oddity"]);
  });

  it("temperature: variety doesn't count while weird words are still likely", () => {
    const result = judgeBatch("temperature", batch(2, 1, ten(0, 1, 2)), new Set());
    expect(result.completed).toEqual([]);
    expect(result.notes[0].text).toMatch(/weird words still have/);
  });

  it("top-p: each task can be solved with the sliders' steps", () => {
    expect(done("top-p", batch(1, 0.75, ten(0, 1, 2)))).toEqual(["three"]);
    expect(done("top-p", batch(1.5, 0.9, ten(0, 1)))).toEqual(["no-weird"]);
    expect(done("top-p", batch(1, 0.3, ten(0)))).toEqual(["greedy"]);
  });

  it("top-p: near misses don't count", () => {
    expect(done("top-p", batch(1.5, 0.95, ten(0)))).toEqual([]);
    // Deterministic through temperature is not "with top-p alone".
    expect(done("top-p", batch(0, 1, ten(0)))).toEqual([]);
  });

  it("never completes a task twice", () => {
    expect(judgeBatch("temperature", batch(0, 1, ten(0)), new Set(["deterministic"])).completed).toEqual([]);
  });
});

describe("Limit or Not", () => {
  it("has 10 cards, spread over the three bins", () => {
    expect(CARDS).toHaveLength(10);
    expect(LIMIT_MAX).toBe(10);
    for (const bin of ["model", "tool", "data"] as const) expect(CARDS.filter((c) => c.bin === bin).length).toBeGreaterThanOrEqual(3);
  });

  it("scores a point per fitting bin, allowing a second fair answer", () => {
    expect(sortScore(Object.fromEntries(CARDS.map((c) => [c.id, c.bin])))).toBe(10);
    expect(sortScore({ rate: "tool", multiply: "data", summarise: "model" })).toBe(2);
    expect(sortScore({})).toBe(0);
  });
});

describe("API Playground", () => {
  const mission = (id: string) => MISSIONS.find((m) => m.id === id)!;
  const run = (id: (typeof MISSIONS)[number]["id"], patch: Partial<ApiRequest>) => {
    const request = { ...mission(id).start, ...patch };
    const replies = Array.from({ length: sendsFor(id) }, (_, i) => simulate(id, request, i));
    return { replies, passed: missionPassed(id, request, replies) };
  };

  it("has 5 missions", () => {
    expect(MISSION_COUNT).toBe(5);
    expect(BUG_CODE[BUG_ANSWER].code).toContain("API_KEY =");
  });

  it("can't be passed without changing anything", () => {
    for (const { id } of MISSIONS) expect(run(id, {}).passed, id).toBe(false);
  });

  it("can be passed with the controls on offer", () => {
    expect(run("system", { system: "You are a pirate. Answer in pirate speak." }).passed).toBe(true);
    expect(run("cutoff", { maxTokens: TOKEN_LIMITS[0] }).passed).toBe(true);
    expect(run("repeatable", { temperature: 0.2 }).passed).toBe(true);
    expect(run("history", { includeHistory: true }).passed).toBe(true);
  });

  it("answers from the settings", () => {
    expect(run("cutoff", { maxTokens: 16 }).replies[0]).toMatchObject({ cutOff: true, outputTokens: 16 });
    expect(run("cutoff", { maxTokens: 256 }).replies[0].cutOff).toBe(false);
    expect(run("history", { includeHistory: false }).replies[0].text).toMatch(/not sure/);
    expect(run("history", { includeHistory: true }).replies[0].text).toMatch(/Paris/);
    expect(run("repeatable", { temperature: 0.5 }).passed).toBe(false);
  });

  it("renders one request in all three shapes", () => {
    const request: ApiRequest = {
      system: "Be brief.",
      history: [{ role: "assistant", text: "Hi" }],
      includeHistory: true,
      user: "Hello",
      maxTokens: 16,
      temperature: 0.2,
    };
    expect(requestBody("openai", request)).toEqual({
      model: "a-model-id",
      instructions: "Be brief.",
      input: [{ role: "assistant", content: "Hi" }, { role: "user", content: "Hello" }],
      max_output_tokens: 16,
      temperature: 0.2,
    });
    expect(requestBody("anthropic", request)).toEqual({
      model: "a-model-id",
      system: "Be brief.",
      messages: [{ role: "assistant", content: "Hi" }, { role: "user", content: "Hello" }],
      max_tokens: 16,
    });
    expect(requestBody("google", request)).toEqual({
      systemInstruction: { parts: [{ text: "Be brief." }] },
      contents: [{ role: "model", parts: [{ text: "Hi" }] }, { role: "user", parts: [{ text: "Hello" }] }],
      generationConfig: { maxOutputTokens: 16 },
    });
  });

  it("says why a request carries no temperature", () => {
    for (const id of PROVIDER_IDS) {
      const sent = JSON.stringify(requestBody(id, mission("repeatable").start)).includes("temperature");
      expect(sent).toBe(FACTS.providers[id].samplingNote === null);
    }
  });

  it("leaves out an empty system prompt and unsent history", () => {
    const body = requestBody("anthropic", { ...mission("history").start });
    expect(body).not.toHaveProperty("system");
    expect(body.messages).toHaveLength(1);
  });

  it("reports the finish reason the way each provider does", () => {
    const [reply] = run("cutoff", { maxTokens: 16 }).replies;
    expect(responseBody("openai", reply)).toMatchObject({ status: "incomplete", incomplete_details: { reason: "max_output_tokens" } });
    expect(responseBody("anthropic", reply)).toMatchObject({ stop_reason: "max_tokens" });
    expect(responseBody("google", reply)).toMatchObject({ candidates: [{ finishReason: "MAX_TOKENS" }] });
  });
});

describe("StrawberryTokens", () => {
  it("shows the tokenizer's real split and IDs", async () => {
    const alone = (await tokenize("strawberry")).tokens;
    expect(alone.map(({ text, id }) => ({ text, id }))).toEqual(PIECES);
    expect((await tokenize(MID_SENTENCE.text)).tokens.map((t) => t.id)).toEqual([MID_SENTENCE.id]);
  });
});
