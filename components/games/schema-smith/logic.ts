import { validate, type JsonSchema } from "@/lib/jsonSchema";
import { ROUNDS, type Round, type Setting, type Settings } from "./config";

const PER_ROUND = 3;
export const MAX_SCORE = ROUNDS.length * PER_ROUND;

/** Nothing decided yet: any type, optional, no extra rules. */
export const blank = (round: Round): Settings => ({
  fields: Object.fromEntries(round.fields.map((f) => [f.path, { type: "", required: false, nullable: false, enum: [] }])),
  forbidExtra: false,
});

function fieldSchema({ type, nullable, enum: values }: Setting): JsonSchema {
  return {
    ...(type && { type: nullable ? [type, "null"] : type }),
    // An enum has to list null too, or null can't pass it.
    ...(values.length && { enum: nullable ? [...values, null] : values }),
  };
}

function objectSchema(paths: string[], prefix: string, settings: Settings): JsonSchema {
  const names = paths.filter((p) => p.startsWith(prefix) && !p.slice(prefix.length).includes("."));
  const short = (path: string) => path.slice(prefix.length);
  const required = names.filter((p) => settings.fields[p].required).map(short);
  return {
    type: "object",
    properties: Object.fromEntries(
      names.map((path) => {
        const own = fieldSchema(settings.fields[path]);
        const each = `${path}[].`;
        const hasItems = paths.some((p) => p.startsWith(each));
        return [short(path), hasItems ? { ...own, items: objectSchema(paths, each, settings) } : own];
      }),
    ),
    ...(required.length && { required }),
    ...(settings.forbidExtra && { additionalProperties: false }),
  };
}

/** The JSON Schema the learner's switches describe. */
export const buildSchema = (round: Round, settings: Settings): JsonSchema =>
  objectSchema(
    round.fields.map((f) => f.path),
    "",
    settings,
  );

export interface SampleResult {
  accepted: boolean;
  /** The schema treated it as the brief says it should. */
  right: boolean;
  /** The validator's first complaint, when rejected. */
  message: string | null;
}

export function runRound(round: Round, settings: Settings): { results: SampleResult[]; score: number } {
  const schema = buildSchema(round, settings);
  const results = round.samples.map(({ value, good }) => {
    const { valid, errors } = validate(schema, value);
    const [first] = errors;
    return {
      accepted: valid,
      right: valid === good,
      message: first ? `${first.path}: ${first.message}` : null,
    };
  });
  return { results, score: Math.max(0, PER_ROUND - results.filter((r) => !r.right).length) };
}
