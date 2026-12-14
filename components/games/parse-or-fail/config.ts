/**
 * Parse or Fail's outputs. Only the raw text is authored: whether it parses, whether it fits the
 * schema and why not are computed in `logic.ts`.
 */
import { PRIORITIES } from "@/data/topics/prompt-engineering/tickets";
import { ACME } from "@/data/topics/prompt-engineering/scenario";
import type { JsonSchema } from "@/lib/jsonSchema";

export const SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    category: { type: "string", enum: ACME.categories },
    priority: { type: "string", enum: PRIORITIES },
    summary: { type: "string" },
  },
  required: ["category", "priority", "summary"],
  additionalProperties: false,
};

/** The same shape in words, shown above every output. */
export const EXPECTED = [
  `category: one of ${ACME.categories.join(", ")}`,
  `priority: ${PRIORITIES.join(", ")}`,
  "summary: a string",
  "All three are required, and nothing else is allowed.",
];

export interface Sample {
  id: string;
  raw: string;
  /** Said after the answer, under what the code found. */
  why: string;
}

export const SAMPLES: Sample[] = [
  {
    id: "clean",
    raw: '{"category": "shipping", "priority": "high", "summary": "Parcel is a week late"}',
    why: "Plain JSON with the three fields and allowed values.",
  },
  {
    id: "fence",
    raw: 'Sure! Here is the ticket:\n```json\n{"category": "billing", "priority": "medium", "summary": "Charged twice"}\n```',
    why: "The JSON inside is fine, but your code is given the whole string.",
  },
  {
    id: "wrong-type",
    raw: '{"category": "returns", "priority": "low", "summary": ["Boots too small", "Wants a swap"]}',
    why: "A list is handy to read, and not what the code expects.",
  },
  {
    id: "single-quotes",
    raw: "{'category': 'bug', 'priority': 'high', 'summary': 'Checkout page is blank'}",
    why: "It looks like a Python dictionary. JSON only allows double quotes.",
  },
  {
    id: "quotes-inside",
    raw: '{"category": "product-question", "priority": "low", "summary": "Asks if the tent is \\"really\\" waterproof"}',
    why: "Quotes inside a string are escaped with a backslash, which is valid.",
  },
  {
    id: "extra-field",
    raw: '{"category": "billing", "priority": "low", "summary": "Wants an invoice", "confidence": 0.9}',
    why: "It may look helpful, but the schema forbids fields you didn't ask for.",
  },
  {
    id: "missing-field",
    raw: '{"category": "shipping", "summary": "Where is order A-10234?"}',
    why: "Code that reads priority would find nothing there.",
  },
  {
    id: "bad-enum",
    raw: '{"category": "returns", "priority": "urgent", "summary": "Tent arrived torn"}',
    why: "Reasonable English, but not one of the values your code knows how to handle.",
  },
];

export type Level = "prompt" | "json-mode" | "schema" | "none";

export const LEVEL_LABELS: Record<Level, string> = {
  prompt: "Ask for JSON in the prompt",
  "json-mode": "Turn on JSON mode",
  schema: "Use a schema-constrained output",
  none: "None of these: validate the value yourself",
};

export interface Failure {
  id: string;
  story: string;
  raw: string;
  answer: Level;
  why: string;
  /** Why each other level isn't the cheapest fix. */
  nope: Partial<Record<Level, string>>;
}

export const FAILURES: Failure[] = [
  {
    id: "no-ask",
    story: "The prompt said “Summarise this ticket” and nothing about a format.",
    raw: "The customer's parcel is a week late and they would like to know where it is.",
    answer: "prompt",
    why: "The model was never asked for JSON. Ask first: it costs a sentence.",
    nope: {
      "json-mode": "It would work, but asking in the prompt is the cheaper first step.",
      schema: "It would work, but it is more than this needs as a first step.",
      none: "Nothing to check yet: the reply isn't JSON.",
    },
  },
  {
    id: "preamble",
    story: "The prompt already says “Reply with JSON only”. Now and then the reply still starts with chatter.",
    raw: 'Here you go!\n{"category": "billing", "priority": "low", "summary": "Card charged twice"}',
    answer: "json-mode",
    why: "You already asked. JSON mode guarantees that the whole reply is valid JSON.",
    nope: {
      prompt: "The prompt already asks. Asking again guarantees nothing.",
      schema: "It works, but JSON mode is enough to stop the chatter.",
      none: "Your check would reject it, but it wouldn't prevent it.",
    },
  },
  {
    id: "renamed",
    story: "JSON mode is on. The reply is valid JSON, but the code can't find the priority.",
    raw: '{"type": "shipping", "urgency": "high", "summary": "Parcel missing"}',
    answer: "schema",
    why: "JSON mode doesn't know your fields. A schema fixes their names and values.",
    nope: {
      prompt: "Naming the keys in the prompt helps, but guarantees nothing.",
      "json-mode": "It is already on, and it allows any keys.",
      none: "Your check would catch it, but a schema would stop it happening.",
    },
  },
  {
    id: "wrong-value",
    story: "The schema is enforced. The customer wrote that their tent arrived torn.",
    raw: '{"category": "billing", "priority": "low", "summary": "Customer is asking about an invoice"}',
    answer: "none",
    why: "The shape is perfect and the content is wrong. Only your own checks, or a person, can catch that.",
    nope: {
      prompt: "A better prompt may help, but no format setting makes a value true.",
      "json-mode": "It is already valid JSON.",
      schema: "It already fits the schema.",
    },
  },
];
