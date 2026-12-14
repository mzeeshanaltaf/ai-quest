/**
 * Everything the Intermediate lessons, review and animations say about whether JSON parses, fits a
 * schema or passes a Pydantic model, checked against the code that decides it.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ASSEMBLED, DECODE_SCHEMA, LOOSE, STEPS } from "@/components/anim/constrainedData";
import { CAUGHT } from "@/components/anim/layersData";
import { decide } from "@/components/games/guard-the-pipeline/logic";
import { SCHEMA } from "@/components/games/parse-or-fail/config";
import { validate } from "@/lib/jsonSchema";
import { fieldLine, validateModel } from "@/lib/pydanticSim";
import { INTERMEDIATE_REVIEW } from "./reviews/intermediate";
import {
  REVIEW_CONVERSION,
  REVIEW_SCHEMA,
  REVIEW_SCHEMA_EXHIBITS,
  SCHEMA_CHECK,
  SCHEMA_CHECK_EXHIBITS,
  TICKET_MODEL,
  TICKET_SCHEMA,
} from "./tickets";

const lesson = (file: string) => readFileSync(join(process.cwd(), "content/prompt-engineering/intermediate", file), "utf8").replace(/\r/g, "");
const fences = (source: string, lang: string) => [...source.matchAll(new RegExp("```" + lang + "\\n([\\s\\S]*?)```", "g"))].map((m) => m[1]);
const question = (id: string) => INTERMEDIATE_REVIEW.find((q) => q.id === id)!;

describe("lesson code", () => {
  it("I5's example ticket fits the shape the game asks for", () => {
    const [example] = fences(lesson("05-structured-outputs.mdx"), "json");
    expect(validate(SCHEMA, JSON.parse(example)).valid).toBe(true);
  });

  it("I6 shows the ticket schema, and an object that fits it", () => {
    const [schema, object] = fences(lesson("06-json-schema.mdx"), "json");
    expect(JSON.parse(schema)).toEqual(TICKET_SCHEMA);
    expect(validate(TICKET_SCHEMA, JSON.parse(object)).valid).toBe(true);
  });

  it("I7's model, inputs and printed errors agree with the simulator", () => {
    const source = lesson("07-pydantic.mdx");
    const [code] = fences(source, "python");
    for (const field of TICKET_MODEL.fields) expect(code).toContain(fieldLine(field));
    const input = (name: string) => new RegExp(`^${name} = '(.*)'$`, "m").exec(code)![1];

    expect(validateModel(TICKET_MODEL, input("good")).ok).toBe(true);
    const bad = validateModel(TICKET_MODEL, input("bad"));
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    const [printed] = fences(source, "text");
    expect(printed).toContain(`${bad.errors.length} validation errors for Ticket`);
    for (const e of bad.errors) expect(printed).toContain(`${e.loc[0]}\n  ${e.message} [type=${e.type},`);
  });
});

describe("questions about data", () => {
  it("I6's check: the object validates, and that is the marked answer", () => {
    const [schema, object] = SCHEMA_CHECK_EXHIBITS.map((e) => JSON.parse(e.code));
    expect(schema).toEqual(SCHEMA_CHECK.schema);
    expect(validate(schema, object).valid).toBe(true);
    expect(lesson("06-json-schema.mdx")).toMatch(/\{ text: "Yes: everything required[^\n]*\n {4}\{ text: "No: category[^\n]*\n {2}\]\}\n {2}answer=\{1\}/);
  });

  it("the review's marked object is the only one that validates", () => {
    expect(JSON.parse(REVIEW_SCHEMA_EXHIBITS[0].code)).toEqual(REVIEW_SCHEMA.schema);
    const valid = REVIEW_SCHEMA.objects.flatMap((o, i) => (validate(REVIEW_SCHEMA.schema, o).valid ? [i] : []));
    const q = question("which-validates");
    expect(q.type === "mcq" && valid).toEqual([q.type === "mcq" && q.answer]);
  });

  it("the review's conversion happens in lax mode only", () => {
    const { model, raw } = REVIEW_CONVERSION;
    expect(validateModel(model, raw)).toMatchObject({ ok: true, value: { quantity: 3 } });
    expect(validateModel(model, raw, { strict: true }).ok).toBe(false);
    const q = question("lax-conversion");
    expect(q.type === "mcq" && q.options[q.answer].text).toContain("int 3");
    expect(question("strict-mode")).toMatchObject({ type: "true-false", answer: true });
  });

  it("the review's match pairs name the keyword the validator reports", () => {
    const cases: Record<string, unknown> = {
      enum: { category: "complaints" },
      required: {},
      "additionalProperties: false": { priority: "low", mood: "calm" },
      "minimum: 1": { quantity: 0 },
    };
    const schema = {
      type: "object" as const,
      properties: { category: { enum: ["billing"] }, priority: {}, quantity: { minimum: 1 } },
      additionalProperties: false,
    };
    const q = question("keyword-catches");
    expect(q.type).toBe("match");
    if (q.type !== "match") return;
    for (const { right } of q.pairs) {
      const required = right === "required" ? ["priority"] : [];
      expect(validate({ ...schema, required }, cases[right]).errors.map((e) => e.keyword)).toEqual([right.split(":")[0]]);
    }
  });
});

describe("ValidationLayers", () => {
  it("catches each reply at the sieve the picture shows", () => {
    expect(CAUGHT.map((c) => decide(c).layer)).toEqual(["parse", "schema", "values", "safe"]);
    expect(CAUGHT.map((c) => decide(c).action)).toEqual(["retry", "retry", "retry", "human"]);
    // The missing order is still missing after two retries, so a person gets it.
    expect(decide(CAUGHT[2], 3).action).toBe("human");
  });
});

describe("ConstrainedDecode", () => {
  it("assembles an answer that fits, beside one that doesn't parse", () => {
    expect(validate(DECODE_SCHEMA, JSON.parse(ASSEMBLED)).valid).toBe(true);
    expect(() => JSON.parse(LOOSE.join(""))).toThrow();
  });

  it("only rules out values the schema rejects", () => {
    const allowed = DECODE_SCHEMA.properties!.priority.enum!;
    for (const c of STEPS[2]) expect(allowed.includes(JSON.parse(c.token))).toBe(!c.out);
  });
});
