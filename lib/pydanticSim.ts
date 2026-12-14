/**
 * A browser imitation of how Pydantic v2 checks a JSON string with `model_validate_json`, for the
 * types the lessons use: `str`, `int`, `float`, `bool`, `Literal[...]` of strings, `list[str]` and
 * `Optional[...] = None`, with `ge`, `le` and `pattern`. Pydantic itself runs in Python. The rules and
 * messages were checked against Pydantic 2.14.4 (see `lib/pydanticSim.test.ts`).
 */
import { FACTS } from "@/data/facts";
import type { JsonSchema, JsonType } from "./jsonSchema";
import { scanJson } from "./jsonScan";

export type PyType = "str" | "int" | "float" | "bool" | "list[str]" | { literal: readonly string[] };

export interface PyField {
  name: string;
  type: PyType;
  /** False makes it `Optional[...] = None`. */
  required?: boolean;
  description?: string;
  constraints?: { ge?: number; le?: number; pattern?: string };
}

export interface PyModel {
  name: string;
  fields: readonly PyField[];
}

export type ErrorType = keyof typeof FACTS.pydantic.messages;

export interface PyError {
  /** Empty when the whole input is wrong. */
  loc: (string | number)[];
  type: ErrorType;
  message: string;
}

/** A value lax mode changed on the way in. */
export interface Conversion {
  field: string;
  /** As written in the JSON. */
  from: string;
  /** As Python would print it. */
  to: string;
}

export type ModelResult =
  | { ok: true; value: Record<string, unknown>; conversions: Conversion[]; ignored: string[] }
  | { ok: false; errors: PyError[] };

const optional = (field: PyField) => field.required === false;
const isLiteral = (type: PyType): type is { literal: readonly string[] } => typeof type === "object";

/** `3.0`, not `3`: how Python prints a float. */
export function pyFloat(n: number): string {
  if (Number.isNaN(n)) return "nan";
  if (!Number.isFinite(n)) return n > 0 ? "inf" : "-inf";
  return Number.isInteger(n) ? `${n}.0` : String(n);
}

const ESCAPES: Record<string, string> = { "\\": "\\\\", "'": "\\'", "\n": "\\n", "\r": "\\r", "\t": "\\t" };
const pyString = (s: string) => `'${s.replace(/[\\'\n\r\t]/g, (c) => ESCAPES[c])}'`;

export function pyValue(value: unknown, type?: PyType): string {
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "number") return type === "float" ? pyFloat(value) : String(value);
  if (typeof value === "string") return pyString(value);
  if (Array.isArray(value)) return `[${value.map((v) => pyValue(v)).join(", ")}]`;
  return JSON.stringify(value);
}

// ---- Display ----

export function annotation(field: PyField): string {
  const type = isLiteral(field.type) ? `Literal[${field.type.literal.map((v) => JSON.stringify(v)).join(", ")}]` : field.type;
  return optional(field) ? `Optional[${type}]` : type;
}

export function fieldLine(field: PyField): string {
  const { ge, le, pattern } = field.constraints ?? {};
  const args = [
    ge !== undefined && `ge=${ge}`,
    le !== undefined && `le=${le}`,
    pattern !== undefined && `pattern=r"${pattern}"`,
    field.description !== undefined && `description=${JSON.stringify(field.description)}`,
  ].filter(Boolean) as string[];
  if (args.length && optional(field)) args.unshift("default=None");
  const value = args.length ? ` = Field(${args.join(", ")})` : optional(field) ? " = None" : "";
  return `${field.name}: ${annotation(field)}${value}`;
}

/** The model as Python source. */
export function toPython(model: PyModel): string {
  const lines = model.fields.map(fieldLine);
  const typing = [
    model.fields.some((f) => isLiteral(f.type)) && "Literal",
    model.fields.some(optional) && "Optional",
  ].filter(Boolean);
  const pydantic = ["BaseModel", ...(lines.some((l) => l.includes("Field(")) ? ["Field"] : [])];
  return [
    ...(typing.length ? [`from typing import ${typing.join(", ")}`] : []),
    `from pydantic import ${pydantic.join(", ")}`,
    "",
    `class ${model.name}(BaseModel):`,
    ...lines.map((line) => `    ${line}`),
  ].join("\n");
}

const SCHEMA_TYPES: Record<Exclude<PyType, object>, JsonType> = {
  str: "string",
  int: "integer",
  float: "number",
  bool: "boolean",
  "list[str]": "array",
};

/**
 * The model's JSON Schema, in the subset `lib/jsonSchema.ts` reads. Pydantic's own output says the
 * same with `anyOf` for optional fields, plus titles and defaults; `pattern` is left out here.
 */
export function toJsonSchema(model: PyModel): JsonSchema {
  const properties = model.fields.map((field): [string, JsonSchema] => {
    const type = isLiteral(field.type) ? "string" : SCHEMA_TYPES[field.type];
    const { ge, le } = field.constraints ?? {};
    return [
      field.name,
      {
        type: optional(field) ? [type, "null"] : type,
        ...(isLiteral(field.type) && { enum: optional(field) ? [...field.type.literal, null] : field.type.literal }),
        ...(field.type === "list[str]" && { items: { type: "string" } }),
        ...(ge !== undefined && { minimum: ge }),
        ...(le !== undefined && { maximum: le }),
        ...(field.description !== undefined && { description: field.description }),
      },
    ];
  });
  return {
    type: "object",
    properties: Object.fromEntries(properties),
    required: model.fields.filter((f) => !optional(f)).map((f) => f.name),
  };
}

// ---- Validation ----

function error(type: ErrorType, loc: (string | number)[] = [], fill: Record<string, string | number> = {}): PyError {
  const message = FACTS.pydantic.messages[type].replace(/\{(\w+)\}/g, (_, key: string) => String(fill[key]));
  return { loc, type, message };
}

const INT_STRING = /^[+-]?\d+(?:_\d+)*(?:\.0+)?$/;
const DIGITS = String.raw`\d+(?:_\d+)*`;
const FLOAT_STRING = new RegExp(String.raw`^[+-]?(?:(?:${DIGITS}(?:\.(?:${DIGITS})?)?|\.${DIGITS})(?:[eE][+-]?\d+)?|inf|infinity|nan)$`, "i");
const TRUE_STRINGS = ["1", "on", "t", "true", "y", "yes"];
const FALSE_STRINGS = ["0", "off", "f", "false", "n", "no"];

const oneOf = (values: readonly string[]) => {
  const quoted = values.map(pyString);
  return quoted.length === 1 ? quoted[0] : `${quoted.slice(0, -1).join(", ")} or ${quoted.at(-1)}`;
};

type Checked = { value: unknown; converted?: boolean } | { errors: PyError[] };

/** One field's value. `float` says the JSON wrote the number with a point or an exponent. */
function check(field: PyField, input: unknown, float: boolean, strict: boolean): Checked {
  const loc = [field.name];
  const fail = (type: ErrorType, fill?: Record<string, string | number>): Checked => ({ errors: [error(type, loc, fill)] });
  const { type } = field;
  if (input === null && optional(field)) return { value: null };

  if (isLiteral(type)) {
    return typeof input === "string" && type.literal.includes(input) ? { value: input } : fail("literal_error", { expected: oneOf(type.literal) });
  }
  if (type === "str") {
    if (typeof input !== "string") return fail("string_type");
    const { pattern } = field.constraints ?? {};
    return pattern && !new RegExp(pattern).test(input) ? fail("string_pattern_mismatch", { pattern }) : { value: input };
  }
  if (type === "list[str]") {
    if (!Array.isArray(input)) return fail("list_type");
    const errors = input.flatMap((item, i) => (typeof item === "string" ? [] : [error("string_type", [field.name, i])]));
    return errors.length ? { errors } : { value: input };
  }
  if (type === "bool") {
    if (typeof input === "boolean") return { value: input };
    if (strict) return fail("bool_type");
    if (typeof input === "string") {
      const word = input.toLowerCase();
      if (TRUE_STRINGS.includes(word)) return { value: true, converted: true };
      return FALSE_STRINGS.includes(word) ? { value: false, converted: true } : fail("bool_parsing");
    }
    if (typeof input !== "number") return fail("bool_type");
    if (input === 0 || input === 1) return { value: input === 1, converted: true };
    return fail(Number.isInteger(input) ? "bool_parsing" : "bool_type");
  }

  // The two number types.
  let value: number;
  let converted = false;
  if (typeof input === "number") {
    if (type === "int") {
      if (strict && float) return fail("int_type");
      if (!Number.isInteger(input)) return fail("int_from_float");
      converted = float;
    }
    value = input;
  } else if (strict) {
    return fail(`${type}_type`);
  } else if (typeof input === "boolean") {
    value = Number(input);
    converted = true;
  } else if (typeof input === "string") {
    const text = input.trim();
    if (!(type === "int" ? INT_STRING : FLOAT_STRING).test(text)) return fail(`${type}_parsing`);
    value = Number(text.replace(/_/g, "").replace(/inf(inity)?$/i, "Infinity"));
    converted = true;
  } else {
    return fail(`${type}_type`);
  }

  const { ge, le } = field.constraints ?? {};
  if (ge !== undefined && !(value >= ge)) return fail("greater_than_equal", { limit: ge });
  if (le !== undefined && !(value <= le)) return fail("less_than_equal", { limit: le });
  return { value, converted };
}

/** Like `Model.model_validate_json(raw)`. `strict` is Pydantic's `strict=True`. */
export function validateModel(model: PyModel, raw: string, { strict = false } = {}): ModelResult {
  const { error: syntax, floats } = scanJson(raw);
  if (syntax) {
    const detail = `${syntax.message} at line ${syntax.line} column ${syntax.column}`;
    return { ok: false, errors: [error("json_invalid", [], { detail })] };
  }
  const data: unknown = JSON.parse(raw);
  if (typeof data !== "object" || data === null || Array.isArray(data)) return { ok: false, errors: [error("model_type")] };

  const input = data as Record<string, unknown>;
  const value: Record<string, unknown> = {};
  const conversions: Conversion[] = [];
  const errors: PyError[] = [];

  for (const field of model.fields) {
    if (!Object.hasOwn(input, field.name)) {
      if (optional(field)) value[field.name] = null;
      else errors.push(error("missing", [field.name]));
      continue;
    }
    const given = input[field.name];
    const float = floats.includes(field.name);
    const result = check(field, given, float, strict);
    if ("errors" in result) {
      errors.push(...result.errors);
      continue;
    }
    value[field.name] = result.value;
    if (result.converted) {
      const from = typeof given === "number" && float ? pyFloat(given) : JSON.stringify(given);
      conversions.push({ field: field.name, from, to: pyValue(result.value, field.type) });
    }
  }

  if (errors.length) return { ok: false, errors };
  // By default Pydantic drops keys the model doesn't declare, without complaint.
  const ignored = Object.keys(input).filter((key) => !model.fields.some((f) => f.name === key));
  return { ok: true, value, conversions, ignored };
}

/** `priority`, `tags.1`, or `""` for the whole input. */
export const errorPath = (e: PyError) => e.loc.join(".");

/** The report Pydantic prints, without its `input_value` details and help links. */
export function formatErrors(model: PyModel, errors: readonly PyError[]): string {
  const head = `${errors.length} validation error${errors.length === 1 ? "" : "s"} for ${model.name}`;
  return [head, ...errors.flatMap((e) => [...(e.loc.length ? [errorPath(e)] : []), `  ${e.message} [type=${e.type}]`])].join("\n");
}

/** The typed object, as Python prints it: `category='billing' order_id=None`. */
export function formatInstance(model: PyModel, value: Record<string, unknown>): string {
  return model.fields.map((f) => `${f.name}=${pyValue(value[f.name], f.type)}`).join(" ");
}
