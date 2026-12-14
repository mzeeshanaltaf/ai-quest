/**
 * What ConstrainedDecode shows. The probabilities are made up; the schema is real, and a test checks
 * that the assembled answer fits it and the loose one doesn't parse.
 */
import type { JsonSchema } from "@/lib/jsonSchema";

export const DECODE_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    priority: { type: "string", enum: ["low", "medium", "high"] },
    summary: { type: "string" },
  },
  required: ["priority", "summary"],
  additionalProperties: false,
};

/** The reply without a schema, in the pieces it arrives in. */
export const LOOSE = ["Sure! ", "Here's the JSON:\n", "```json\n", '{"priority": ', '"urgent", ', "…"];

export interface Candidate {
  token: string;
  /** Share of the model's choice, in percent, before anything is ruled out. */
  p: number;
  /** Why the schema rules it out. Unset means allowed. */
  out?: string;
}

/** One choice each: the first allowed candidate is taken. */
export const STEPS: Candidate[][] = [
  [
    { token: "Sure", p: 55, out: "an object starts with {" },
    { token: "{", p: 35 },
    { token: "```", p: 10, out: "an object starts with {" },
  ],
  [
    { token: '"urgency": ', p: 50, out: "not a field in the schema" },
    { token: '"priority": ', p: 45 },
    { token: '"note": ', p: 5, out: "not a field in the schema" },
  ],
  [
    { token: '"urgent"', p: 55, out: "not an allowed value" },
    { token: '"high"', p: 35 },
    { token: '"medium"', p: 10 },
  ],
  [
    { token: "}", p: 50, out: "summary is still missing" },
    { token: ', "summary": "Pole snapped"', p: 40 },
    { token: ', "mood": ', p: 10, out: "not a field in the schema" },
  ],
  [
    { token: "}", p: 90 },
    { token: ', "mood": ', p: 10, out: "not a field in the schema" },
  ],
];

export const chosen = (step: Candidate[]) => step.find((c) => !c.out)!.token;

export const ASSEMBLED = STEPS.map(chosen).join("");
