/**
 * The ticket-triage shape the Intermediate lessons teach, once as JSON Schema and once as a Pydantic
 * model, and the exhibits their questions show. `questions.test.ts` checks every answer
 * about them against the validator and the simulator.
 */
import type { JsonSchema } from "@/lib/jsonSchema";
import type { PyModel } from "@/lib/pydanticSim";
import type { Exhibit } from "../../types";
import { ACME } from "@/data/scenarios/acme";

export const PRIORITIES = ["low", "medium", "high"] as const;

export const TICKET_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    category: { type: "string", enum: ACME.categories },
    priority: { type: "string", enum: PRIORITIES },
    order_id: { type: ["string", "null"], description: "Like A-10234, or null" },
    summary: { type: "string", description: "One sentence for the agent" },
  },
  required: ["category", "priority", "order_id", "summary"],
  additionalProperties: false,
};

export const TICKET_MODEL: PyModel = {
  name: "Ticket",
  fields: [
    { name: "category", type: { literal: ACME.categories } },
    { name: "priority", type: { literal: PRIORITIES } },
    { name: "order_id", type: "str", required: false },
    { name: "summary", type: "str", description: "One sentence for the agent" },
  ],
};

/** Lesson I6's "does it validate?" check. */
export const SCHEMA_CHECK = {
  schema: {
    type: "object",
    properties: {
      category: { enum: ["billing", "shipping"] },
      order_id: { type: "string" },
    },
    required: ["category"],
    additionalProperties: false,
  } satisfies JsonSchema,
  object: { category: "billing" },
};

const json = (value: unknown) => JSON.stringify(value, null, 2);

export const SCHEMA_CHECK_EXHIBITS: Exhibit[] = [
  {
    label: "Schema",
    code: [
      "{",
      '  "type": "object",',
      '  "properties": {',
      '    "category": {',
      '      "enum": ["billing", "shipping"]',
      "    },",
      '    "order_id": { "type": "string" }',
      "  },",
      '  "required": ["category"],',
      '  "additionalProperties": false',
      "}",
    ].join("\n"),
  },
  { label: "Object", code: json(SCHEMA_CHECK.object) },
];

/** The review's "does it validate?" question. */
export const REVIEW_SCHEMA = {
  schema: {
    type: "object",
    properties: {
      priority: { enum: PRIORITIES },
      items: { type: "array", items: { type: "string" } },
    },
    required: ["priority", "items"],
  } satisfies JsonSchema,
  objects: [
    { priority: "High", items: ["tent"] },
    { priority: "high", items: "tent" },
    { priority: "low", items: [], note: "call back" },
    { items: ["tent"] },
  ],
};

export const REVIEW_SCHEMA_EXHIBITS: Exhibit[] = [
  {
    label: "Schema",
    code: [
      "{",
      '  "type": "object",',
      '  "properties": {',
      '    "priority": {',
      '      "enum": ["low", "medium", "high"]',
      "    },",
      '    "items": {',
      '      "type": "array",',
      '      "items": { "type": "string" }',
      "    }",
      "  },",
      '  "required": ["priority", "items"]',
      "}",
    ].join("\n"),
  },
];

/** The review's lax-or-strict question. */
export const REVIEW_CONVERSION = {
  model: {
    name: "Order",
    fields: [
      { name: "quantity", type: "int" },
      { name: "note", type: "str" },
    ],
  } satisfies PyModel,
  raw: '{"quantity": "3", "note": "gift"}',
};

export const REVIEW_CONVERSION_EXHIBITS: Exhibit[] = [
  { label: "Model", code: "class Order(BaseModel):\n    quantity: int\n    note: str" },
  { label: "Model output", code: REVIEW_CONVERSION.raw },
];
