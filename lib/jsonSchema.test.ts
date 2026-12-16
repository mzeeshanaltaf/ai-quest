import { describe, expect, it } from "vitest";
import { validate, type JsonSchema } from "./jsonSchema";
import { scanJson } from "./jsonScan";

const TICKET: JsonSchema = {
  type: "object",
  properties: {
    category: { type: "string", enum: ["billing", "shipping"], description: "What it is about" },
    order_id: { type: ["string", "null"] },
    items: {
      type: "array",
      items: { type: "object", properties: { quantity: { type: "integer", minimum: 1, maximum: 9 } }, required: ["quantity"] },
    },
  },
  required: ["category", "order_id"],
  additionalProperties: false,
};

const errors = (value: unknown, schema = TICKET) => validate(schema, value).errors.map((e) => [e.path, e.keyword]);

describe("validate", () => {
  it("accepts a value that fits", () => {
    expect(validate(TICKET, { category: "billing", order_id: null, items: [{ quantity: 2 }] })).toEqual({ valid: true, errors: [] });
  });

  it("names the path and the rule for each problem", () => {
    expect(errors({ category: "urgent", items: [{ quantity: 0 }, {}], note: "x" })).toEqual([
      ["order_id", "required"],
      ["category", "enum"],
      ["items[0].quantity", "minimum"],
      ["items[1].quantity", "required"],
      ["note", "additionalProperties"],
    ]);
  });

  it("reports one error for a value of the wrong type", () => {
    expect(errors({ category: 3, order_id: 4 })).toEqual([
      ["category", "type"],
      ["order_id", "type"],
    ]);
    expect(errors([])).toEqual([["", "type"]]);
  });

  it("treats integer as a whole number, and writes plain messages", () => {
    expect(validate({ type: "integer" }, 3).valid).toBe(true);
    expect(validate({ type: "integer" }, 3.5).errors[0].message).toBe("Expected integer, got the number 3.5.");
    expect(validate({ type: "integer" }, "3").errors[0].message).toBe('Expected integer, got the string "3".');
    expect(validate({ type: ["string", "null"] }, 1).errors[0].message).toBe("Expected string or null, got the number 1.");
    expect(validate({ maximum: 5 }, 6).errors[0].message).toBe("6 is above the maximum of 5.");
  });

  it("checks a string's length in characters", () => {
    const schema: JsonSchema = { type: "string", minLength: 1, maxLength: 3 };
    expect(validate(schema, "").errors[0].keyword).toBe("minLength");
    expect(validate(schema, "abcd").errors[0].message).toBe("Too long: 4 characters, at most 3 allowed.");
    // An emoji is one character, though JavaScript stores it as two units.
    expect(validate(schema, "ab😀").valid).toBe(true);
  });

  it("requires null in an enum before null can pass", () => {
    expect(validate({ type: ["string", "null"], enum: ["a"] }, null).valid).toBe(false);
    expect(validate({ type: ["string", "null"], enum: ["a", null] }, null).valid).toBe(true);
  });

  it("allows extra keys unless they are forbidden", () => {
    expect(validate({ type: "object", properties: {} }, { x: 1 }).valid).toBe(true);
    expect(validate({ type: "object", properties: {}, additionalProperties: false }, { constructor: 1 }).valid).toBe(false);
  });

  it("throws on anything outside the subset, wherever it sits", () => {
    for (const schema of [
      { format: "email" },
      { anyOf: [] },
      { type: "date" },
      { additionalProperties: { type: "string" } },
      { properties: { never: { pattern: "x" } } },
      { items: [{ type: "string" }] },
    ]) {
      expect(() => validate(schema as unknown as JsonSchema, {}), JSON.stringify(schema)).toThrow(/Unsupported/);
    }
  });
});

describe("scanJson", () => {
  const SAMPLES = [
    '{"a": [1, -2.5, 3e2, true, false, null, "x\\n\\u0041"]}',
    "[]",
    ' {"a": {}} ',
    "3",
    "",
    "{",
    '{"a": 1,}',
    "[1,]",
    "{'a': 1}",
    '{"a": 1}{',
    '{"a" 1}',
    '{"a": .5}',
    '{"a": 1.}',
    '{"a": +1}',
    '{"a": "x\ny"}',
    "Sure!",
    "```json\n{}\n```",
  ];

  it.each(SAMPLES)("agrees with JSON.parse on %j", (text) => {
    let parses = true;
    try {
      JSON.parse(text);
    } catch {
      parses = false;
    }
    expect(scanJson(text).error === null).toBe(parses);
  });

  it("points at the character to look at", () => {
    const text = '{"a": 1,\n}';
    expect(scanJson(text).error).toMatchObject({ index: 9, line: 2, column: 1, message: "trailing comma" });
  });

  it("notes which numbers were written as floats", () => {
    expect(scanJson('{"a": 3.0, "b": 3, "c": [1e2]}').floats).toEqual(["a", "c[0]"]);
  });
});
