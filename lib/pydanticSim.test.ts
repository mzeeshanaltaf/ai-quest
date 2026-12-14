/**
 * The simulator against Pydantic itself: `pydanticSim.fixture.json` holds what real Pydantic did with
 * each input (regenerate it with `pydanticSim.fixture.py`). The named tests state the documented
 * behaviour the lessons teach.
 */
import { describe, expect, it } from "vitest";
import { FACTS } from "@/data/facts";
import { validate } from "./jsonSchema";
import fixture from "./pydanticSim.fixture.json";
import {
  fieldLine,
  formatErrors,
  formatInstance,
  toJsonSchema,
  toPython,
  validateModel,
  type PyField,
  type PyModel,
  type PyType,
} from "./pydanticSim";

const one = (name: string, type: PyType, extra: Partial<PyField> = {}): PyModel => ({ name, fields: [{ name: "x", type, ...extra }] });

const MODELS: Record<string, PyModel> = Object.fromEntries(
  [
    one("Str", "str"),
    one("Int", "int"),
    one("Float", "float"),
    one("Bool", "bool"),
    one("Lit", { literal: ["low", "medium", "high"] }),
    one("LitOne", { literal: ["yes"] }),
    one("StrList", "list[str]"),
    one("OptStr", "str", { required: false }),
    one("OptLit", { literal: ["a", "b"] }, { required: false }),
    one("OptInt", "int", { required: false }),
    one("Ranged", "int", { constraints: { ge: 1, le: 10 } }),
    one("RangedFloat", "float", { constraints: { ge: 0, le: 1.5 } }),
    one("Patterned", "str", { constraints: { pattern: "^A-\\d{5}$" } }),
    {
      name: "Two",
      fields: [
        { name: "category", type: { literal: ["billing", "shipping"] } },
        { name: "count", type: "int" },
        { name: "note", type: "str", required: false },
      ],
    } satisfies PyModel,
  ].map((model) => [model.name, model]),
);

function run(name: string, raw: string, strict: boolean) {
  const model = MODELS[name];
  const result = validateModel(model, raw, { strict });
  return result.ok ? { ok: formatInstance(model, result.value) } : { errors: result.errors.map((e) => [e.loc, e.type, e.message]) };
}

describe("matches Pydantic", () => {
  it("was recorded with the version the facts name", () => {
    expect(fixture.pydantic).toBe(FACTS.pydantic.checkedWith);
    expect(fixture.cases.length).toBeGreaterThan(1000);
  });

  it.each(Object.keys(MODELS))("%s", (name) => {
    const cases = fixture.cases.filter((c) => c.model === name);
    expect(cases.length).toBeGreaterThan(0);
    const wrong = cases.flatMap((c) => {
      const expected = "ok" in c ? { ok: c.ok } : { errors: c.errors };
      const got = run(name, c.raw, c.strict);
      return JSON.stringify(got) === JSON.stringify(expected) ? [] : [{ raw: c.raw, strict: c.strict, expected, got }];
    });
    expect(wrong.slice(0, 5)).toEqual([]);
  });
});

describe("the documented behaviour the lessons teach", () => {
  const ok = (name: string, raw: string, strict = false) => validateModel(MODELS[name], raw, { strict });

  it("lax mode converts a numeric string to an int, and says so here", () => {
    expect(ok("Int", '{"x": "3"}')).toMatchObject({ ok: true, value: { x: 3 }, conversions: [{ field: "x", from: '"3"', to: "3" }] });
    expect(ok("Int", '{"x": 3.0}')).toMatchObject({ ok: true, conversions: [{ from: "3.0", to: "3" }] });
    expect(ok("Int", '{"x": 3}')).toMatchObject({ ok: true, conversions: [] });
  });

  it("strict mode rejects what lax mode converts", () => {
    expect(ok("Int", '{"x": "3"}', true).ok).toBe(false);
    expect(ok("Bool", '{"x": "yes"}', true).ok).toBe(false);
    // An int is still a fine float, even in strict mode, and isn't counted as a conversion.
    expect(ok("Float", '{"x": 3}', true)).toMatchObject({ ok: true, conversions: [] });
  });

  it("never turns a number into a str", () => {
    expect(ok("Str", '{"x": 42}')).toMatchObject({ ok: false, errors: [{ type: "string_type", loc: ["x"] }] });
  });

  it("drops undeclared keys without complaint", () => {
    expect(ok("Str", '{"x": "a", "extra": 1}')).toMatchObject({ ok: true, ignored: ["extra"], value: { x: "a" } });
  });

  it("reports every failing field, in the model's order", () => {
    const result = validateModel(MODELS.Two, '{"count": "2.5", "category": "x", "note": 4}');
    expect(result).toMatchObject({ ok: false });
    if (result.ok) return;
    expect(formatErrors(MODELS.Two, result.errors)).toBe(
      [
        "3 validation errors for Two",
        "category",
        "  Input should be 'billing' or 'shipping' [type=literal_error]",
        "count",
        "  Input should be a valid integer, unable to parse string as an integer [type=int_parsing]",
        "note",
        "  Input should be a valid string [type=string_type]",
      ].join("\n"),
    );
  });
});

describe("rendering a model", () => {
  const model: PyModel = {
    name: "Ticket",
    fields: [
      { name: "category", type: { literal: ["billing", "returns"] } },
      { name: "order_id", type: "str", required: false, constraints: { pattern: "^A-\\d{5}$" } },
      { name: "count", type: "int", constraints: { ge: 1, le: 9 } },
      { name: "tags", type: "list[str]" },
      { name: "note", type: "str", required: false, description: "For the agent" },
    ],
  };

  it("writes Python with only the imports it needs", () => {
    expect(toPython(model)).toBe(
      [
        "from typing import Literal, Optional",
        "from pydantic import BaseModel, Field",
        "",
        "class Ticket(BaseModel):",
        '    category: Literal["billing", "returns"]',
        '    order_id: Optional[str] = Field(default=None, pattern=r"^A-\\d{5}$")',
        "    count: int = Field(ge=1, le=9)",
        "    tags: list[str]",
        '    note: Optional[str] = Field(default=None, description="For the agent")',
      ].join("\n"),
    );
    expect(toPython(MODELS.Str)).toBe("from pydantic import BaseModel\n\nclass Str(BaseModel):\n    x: str");
    expect(fieldLine({ name: "note", type: "str", required: false })).toBe("note: Optional[str] = None");
  });

  it("gives a JSON Schema that agrees with strict validation", () => {
    const schema = toJsonSchema(model);
    expect(schema.required).toEqual(["category", "count", "tags"]);
    const good = { category: "billing", order_id: null, count: 2, tags: ["a"] };
    for (const [value, valid] of [
      [good, true],
      [{ ...good, category: "other" }, false],
      [{ ...good, count: "2" }, false],
      [{ ...good, count: 10 }, false],
      [{ ...good, tags: "a" }, false],
      [{ category: "billing", tags: [] }, false],
    ] as const) {
      expect(validate(schema, value).valid).toBe(valid);
      expect(validateModel(model, JSON.stringify(value), { strict: true }).ok).toBe(valid);
    }
  });
});
