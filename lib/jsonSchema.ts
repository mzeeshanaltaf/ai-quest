/**
 * A validator for the subset of JSON Schema the lessons and games use. Supported keywords: `type`
 * (including a list such as `["string", "null"]`), `properties`, `required`, `enum`, `items`,
 * `additionalProperties` (true or false), `minimum`, `maximum`, `minLength` and `maxLength`; `title`
 * and `description` are allowed and ignored. Anything else throws, so an authored schema can never
 * pass by being skipped.
 */

export type JsonType = "string" | "number" | "integer" | "boolean" | "object" | "array" | "null";

export interface JsonSchema {
  type?: JsonType | readonly JsonType[];
  properties?: Record<string, JsonSchema>;
  required?: readonly string[];
  enum?: readonly (string | number | boolean | null)[];
  items?: JsonSchema;
  additionalProperties?: boolean;
  minimum?: number;
  maximum?: number;
  /** Lengths count characters, not UTF-16 units, as JSON Schema does. */
  minLength?: number;
  maxLength?: number;
  title?: string;
  description?: string;
}

export type Keyword = "type" | "required" | "enum" | "additionalProperties" | "minimum" | "maximum" | "minLength" | "maxLength";

export interface SchemaError {
  /** `""` for the whole value, else `priority` or `items[0].quantity`. */
  path: string;
  keyword: Keyword;
  message: string;
}

const KEYWORDS = new Set(["type", "properties", "required", "enum", "items", "additionalProperties", "minimum", "maximum", "minLength", "maxLength", "title", "description"]);
const TYPES: readonly string[] = ["string", "number", "integer", "boolean", "object", "array", "null"];

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const typesOf = (schema: JsonSchema): readonly JsonType[] => (schema.type === undefined ? [] : ([schema.type].flat() as JsonType[]));

function assertSupported(schema: JsonSchema, at: string) {
  if (!isObject(schema as unknown)) throw new Error(`Unsupported schema at ${at}: expected an object`);
  for (const keyword of Object.keys(schema)) {
    if (!KEYWORDS.has(keyword)) throw new Error(`Unsupported JSON Schema keyword "${keyword}" at ${at}`);
  }
  for (const type of typesOf(schema)) {
    if (!TYPES.includes(type)) throw new Error(`Unsupported JSON Schema type "${type}" at ${at}`);
  }
  if (schema.additionalProperties !== undefined && typeof schema.additionalProperties !== "boolean") {
    throw new Error(`Unsupported "additionalProperties" at ${at}: only true or false`);
  }
  for (const [name, child] of Object.entries(schema.properties ?? {})) assertSupported(child, `${at}.${name}`);
  if (schema.items !== undefined) assertSupported(schema.items, `${at}[]`);
}

function isType(value: unknown, type: JsonType): boolean {
  if (type === "null") return value === null;
  if (type === "array") return Array.isArray(value);
  if (type === "object") return isObject(value);
  if (type === "integer") return Number.isInteger(value);
  return typeof value === type;
}

function describe(value: unknown): string {
  if (typeof value === "string") return `the string ${JSON.stringify(value)}`;
  if (typeof value === "number") return `the number ${value}`;
  if (Array.isArray(value)) return "an array";
  if (isObject(value)) return "an object";
  return String(value);
}

function visit(schema: JsonSchema, value: unknown, path: string, errors: SchemaError[]) {
  const fail = (keyword: Keyword, message: string, at = path) => errors.push({ path: at, keyword, message });
  const child = (name: string) => (path ? `${path}.${name}` : name);

  const types = typesOf(schema);
  // A value of the wrong type gets one error: its other rules would only repeat it.
  if (types.length > 0 && !types.some((type) => isType(value, type))) {
    fail("type", `Expected ${types.join(" or ")}, got ${describe(value)}.`);
    return;
  }
  if (schema.enum && !schema.enum.includes(value as string)) {
    fail("enum", `${JSON.stringify(value)} is not one of ${schema.enum.map((v) => JSON.stringify(v)).join(", ")}.`);
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) fail("minimum", `${value} is below the minimum of ${schema.minimum}.`);
    if (schema.maximum !== undefined && value > schema.maximum) fail("maximum", `${value} is above the maximum of ${schema.maximum}.`);
  }
  if (typeof value === "string") {
    const length = [...value].length;
    if (schema.minLength !== undefined && length < schema.minLength) fail("minLength", `Too short: ${length} characters, at least ${schema.minLength} needed.`);
    if (schema.maxLength !== undefined && length > schema.maxLength) fail("maxLength", `Too long: ${length} characters, at most ${schema.maxLength} allowed.`);
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, i) => visit(schema.items!, item, `${path}[${i}]`, errors));
  }
  if (isObject(value)) {
    const properties = schema.properties ?? {};
    for (const name of schema.required ?? []) {
      if (!Object.hasOwn(value, name)) fail("required", `The required field "${name}" is missing.`, child(name));
    }
    for (const [name, item] of Object.entries(value)) {
      if (Object.hasOwn(properties, name)) visit(properties[name], item, child(name), errors);
      else if (schema.additionalProperties === false) {
        fail("additionalProperties", `The field "${name}" isn't in the schema, and extra fields aren't allowed.`, child(name));
      }
    }
  }
}

export function validate(schema: JsonSchema, value: unknown): { valid: boolean; errors: SchemaError[] } {
  assertSupported(schema, "the schema");
  const errors: SchemaError[] = [];
  visit(schema, value, "", errors);
  return { valid: errors.length === 0, errors };
}
