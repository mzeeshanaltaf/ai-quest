/**
 * The structured-output games. Their verdicts are computed, so these tests check that what the code
 * says is what each sample was written to show.
 */
import { describe, expect, it } from "vitest";
import { validate } from "@/lib/jsonSchema";
import { validateModel } from "@/lib/pydanticSim";
import { ARRIVALS as REFUNDS, ORDER_QUESTION } from "./guard-the-pipeline/config";
import { decide, MAX_SCORE as GUARD_MAX, orderScore } from "./guard-the-pipeline/logic";
import { FAILURES, SAMPLES, SCHEMA } from "./parse-or-fail/config";
import { CAUSES, judge, MAX_SCORE as PARSE_MAX, split } from "./parse-or-fail/logic";
import { ROUNDS, type Round, type Setting, type Settings } from "./schema-smith/config";
import { blank, buildSchema, MAX_SCORE as SMITH_MAX, runRound } from "./schema-smith/logic";
import { ARRIVALS, MODEL, SLIPS } from "./validation-station/config";
import { MAX_SCORE as STATION_MAX, verdict } from "./validation-station/logic";

describe("Parse or Fail", () => {
  const expected: Record<string, [string, string | null]> = {
    clean: ["fits", null],
    fence: ["no-parse", "wrapper"],
    "wrong-type": ["wrong-shape", "type"],
    "single-quotes": ["no-parse", "syntax"],
    "quotes-inside": ["fits", null],
    "extra-field": ["wrong-shape", "extra"],
    "missing-field": ["wrong-shape", "missing"],
    "bad-enum": ["wrong-shape", "enum"],
  };

  it("has 8 outputs and 4 failures, worth 12", () => {
    expect(SAMPLES.map((s) => s.id)).toEqual(Object.keys(expected));
    expect(FAILURES).toHaveLength(4);
    expect(PARSE_MAX).toBe(12);
    expect(PARSE_MAX).toBe(SAMPLES.length + FAILURES.length);
  });

  it.each(SAMPLES)("$id is judged as written", ({ id, raw }) => {
    const { verdict: found, cause } = judge(raw);
    expect([found, cause]).toEqual(expected[id]);
    if (found !== "fits") expect(CAUSES[found]).toContain(cause);
    // One thing wrong per output, so there is one right cause.
    if (found === "wrong-shape") expect(validate(SCHEMA, JSON.parse(raw)).errors).toHaveLength(1);
  });

  it("uses every cause", () => {
    const causes = SAMPLES.map((s) => judge(s.raw).cause).filter(Boolean);
    expect(new Set(causes)).toEqual(new Set([...CAUSES["no-parse"], ...CAUSES["wrong-shape"]]));
  });

  it("marks the offending characters", () => {
    const marked = (id: string) => {
      const { raw } = SAMPLES.find((s) => s.id === id)!;
      return split(raw, judge(raw).marks)
        .filter((p) => p.marked)
        .map((p) => p.text);
    };
    expect(marked("clean")).toEqual([]);
    expect(marked("fence")).toEqual(["Sure! Here is the ticket:\n```json\n", "\n```"]);
    expect(marked("single-quotes")).toEqual(["'"]);
    expect(marked("wrong-type")).toEqual(['["Boots too small", "Wants a swap"]']);
    expect(marked("extra-field")).toEqual(['"confidence": 0.9']);
    expect(marked("bad-enum")).toEqual(['"urgent"']);
  });

  it("asks for each level of reliability once, and each failure needs it", () => {
    expect(new Set(FAILURES.map((f) => f.answer)).size).toBe(4);
    const of = (answer: string) => judge(FAILURES.find((f) => f.answer === answer)!.raw);
    expect(of("prompt").verdict).toBe("no-parse");
    expect(of("json-mode").cause).toBe("wrapper");
    expect(of("schema").verdict).toBe("wrong-shape");
    expect(of("none").verdict).toBe("fits");
    for (const f of FAILURES) {
      expect(Object.keys(f.nope).sort()).toEqual(["json-mode", "none", "prompt", "schema"].filter((l) => l !== f.answer));
    }
  });
});

describe("Schema Smith", () => {
  const tweak = (round: Round, path: string | null, patch: Partial<Setting>, rest: Partial<Settings> = {}): Settings => ({
    ...round.target,
    ...rest,
    fields: path ? { ...round.target.fields, [path]: { ...round.target.fields[path], ...patch } } : round.target.fields,
  });
  const [triage, order, callback] = ROUNDS;

  it("has 3 rounds of 6 replies, worth 9", () => {
    expect(ROUNDS).toHaveLength(3);
    expect(SMITH_MAX).toBe(9);
    expect(SMITH_MAX).toBe(ROUNDS.length * 3);
    for (const round of ROUNDS) {
      expect(round.samples).toHaveLength(6);
      expect(round.samples.filter((s) => s.good).length).toBeGreaterThanOrEqual(2);
      expect(Object.keys(round.target.fields)).toEqual(round.fields.map((f) => f.path));
    }
  });

  describe.each(ROUNDS.map((r) => [r.id, r] as const))("%s", (_, round) => {
    it("can reach full score with the switches on screen", () => {
      for (const { path, choices } of round.fields) {
        const setting = round.target.fields[path];
        for (const value of setting.enum) expect(choices).toContain(value);
        if (setting.nullable) expect(round.nullable).toBe(true);
      }
      const { results, score } = runRound(round, round.target);
      expect(results.filter((r) => !r.right)).toEqual([]);
      expect(score).toBe(3);
    });

    it("scores less with nothing set", () => {
      expect(runRound(round, blank(round)).score).toBe(0);
    });

    it("builds a schema the validator supports", () => {
      for (const settings of [blank(round), round.target]) {
        expect(() => validate(buildSchema(round, settings), {})).not.toThrow();
      }
    });
  });

  it("costs a point for each usual mistake", () => {
    const scores = [
      runRound(triage, tweak(triage, null, {}, { forbidExtra: false })),
      runRound(triage, tweak(triage, "summary", { required: false })),
      runRound(triage, tweak(triage, "category", { enum: [] })),
      runRound(triage, tweak(triage, "priority", { enum: [] })),
      runRound(order, tweak(order, "items[].quantity", { type: "number" })),
      runRound(order, tweak(order, "gift_note", { required: true })),
      runRound(order, tweak(order, "status", { enum: [] })),
      runRound(callback, tweak(callback, "preferred_time", { nullable: false })),
      runRound(callback, tweak(callback, "preferred_time", { required: false })),
      runRound(callback, tweak(callback, "wants_email", { type: "string" })),
    ].map((r) => r.score);
    expect(scores.filter((s) => s === 3)).toEqual([]);
  });
});

describe("Validation Station", () => {
  const expected: Record<string, [string, string | null]> = {
    clean: ["passes", null],
    "quoted-number": ["converts", null],
    capital: ["fails", "category"],
    yes: ["converts", null],
    extra: ["passes", null],
    half: ["fails", "priority"],
    "number-summary": ["fails", "summary"],
    "tags-string": ["fails", "tags"],
  };

  it("has 8 replies and 3 slips, worth 11", () => {
    expect(ARRIVALS.map((a) => a.id)).toEqual(Object.keys(expected));
    expect(SLIPS).toHaveLength(3);
    expect(STATION_MAX).toBe(11);
    expect(STATION_MAX).toBe(ARRIVALS.length + SLIPS.length);
  });

  it.each(ARRIVALS)("$id is judged as written", ({ id, raw }) => {
    const { outcome, field, result } = verdict(raw);
    expect([outcome, field]).toEqual(expected[id]);
    if (!result.ok) expect(result.errors).toHaveLength(1);
    if (field) expect(MODEL.fields.map((f) => f.name)).toContain(field);
  });

  it.each(SLIPS)("$id has one declaration that fixes it", ({ field, bad, good, options, answer }) => {
    const accepts = (f: typeof field, raw: string) => validateModel({ name: "Slip", fields: [f] }, raw).ok;
    expect(accepts(field, bad)).toBe(true);
    const fixes = options.flatMap((o, i) => (!accepts(o.field, bad) && accepts(o.field, good) ? [i] : []));
    expect(fixes).toEqual([answer]);
  });
});

describe("Guard the Pipeline", () => {
  const expected: Record<string, [string, string | null]> = {
    fine: ["accept", null],
    broken: ["retry", "parse"],
    enum: ["retry", "schema"],
    "no-order": ["retry", "values"],
    "too-much": ["human", "values"],
    script: ["human", "safe"],
    past: ["retry", "values"],
    refusal: ["human", "parse"],
  };

  it("has 8 replies, worth 10 with the ordering round", () => {
    expect(REFUNDS.map((r) => r.id)).toEqual(Object.keys(expected));
    expect(GUARD_MAX).toBe(10);
    expect(GUARD_MAX).toBe(2 + REFUNDS.length);
    expect(ORDER_QUESTION.type === "order" && ORDER_QUESTION.items).toEqual(["Parse", "Schema", "Values", "Safe to use"]);
    expect([orderScore(0, false), orderScore(1, false), orderScore(1, true)]).toEqual([2, 1, 0]);
  });

  it.each(REFUNDS)("$id is handled as written", (item) => {
    const { action, layer } = decide(item);
    expect([action, layer]).toEqual(expected[item.id]);
  });

  it("hands over once the retries are used up", () => {
    for (const item of REFUNDS.filter((r) => decide(r).action === "retry")) {
      expect(decide(item, 2).action).toBe("retry");
      expect(decide(item, 3).action).toBe("human");
    }
  });
});
