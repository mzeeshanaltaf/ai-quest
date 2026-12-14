import { validate, type JsonSchema, type Keyword } from "@/lib/jsonSchema";
import { scanJson } from "@/lib/jsonScan";
import { FAILURES, SAMPLES, SCHEMA } from "./config";

/** 1 point for each output's verdict and cause, 1 for each failure's fix. */
export const MAX_SCORE = SAMPLES.length + FAILURES.length;

export type Verdict = "fits" | "wrong-shape" | "no-parse";
export type Cause = "wrapper" | "syntax" | "missing" | "type" | "extra" | "enum";

export const VERDICT_LABELS: Record<Verdict, string> = {
  fits: "Parses and fits",
  "wrong-shape": "Parses, wrong shape",
  "no-parse": "Doesn't parse",
};

export const CAUSE_LABELS: Record<Cause, string> = {
  wrapper: "Text or a fence around the JSON",
  syntax: "Broken JSON syntax",
  missing: "A field is missing",
  type: "Wrong type",
  extra: "An extra field",
  enum: "A value that isn't allowed",
};

export const CAUSES: Record<Exclude<Verdict, "fits">, Cause[]> = {
  "no-parse": ["wrapper", "syntax"],
  "wrong-shape": ["missing", "type", "extra", "enum"],
};

const KEYWORD_CAUSE: Partial<Record<Keyword, Cause>> = {
  required: "missing",
  type: "type",
  additionalProperties: "extra",
  enum: "enum",
};

export interface Judgement {
  verdict: Verdict;
  cause: Cause | null;
  /** What the parser or the validator says. */
  message: string | null;
  /** The offending parts of the text, as `[start, end)`. */
  marks: [number, number][];
}

const parses = (text: string) => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};

/** Where `"key": value` sits in the text: the whole pair, or just the value. */
function find(raw: string, key: string, whole: boolean): [number, number][] {
  const match = new RegExp(`"${key}"\\s*:\\s*("(?:[^"\\\\]|\\\\.)*"|\\[[^\\]]*\\]|[^,}\\s]+)`, "d").exec(raw);
  if (!match) return [];
  return [whole ? [match.index, match.index + match[0].length] : match.indices![1]];
}

/** What `JSON.parse` and the validator make of a model's output. */
export function judge(raw: string, schema: JsonSchema = SCHEMA): Judgement {
  if (!parses(raw)) {
    const open = raw.indexOf("{");
    const end = raw.lastIndexOf("}") + 1;
    if (open >= 0 && end > open && parses(raw.slice(open, end))) {
      const marks: [number, number][] = [
        [0, open],
        [end, raw.length],
      ];
      return {
        verdict: "no-parse",
        cause: "wrapper",
        message: "There is text around the JSON, so the string as a whole isn't JSON.",
        marks: marks.filter(([from, to]) => raw.slice(from, to).trim() !== ""),
      };
    }
    const { error } = scanJson(raw);
    const at = error ? Math.min(error.index, raw.length - 1) : 0;
    return {
      verdict: "no-parse",
      cause: "syntax",
      message: error && `${error.message} at line ${error.line} column ${error.column}`,
      marks: [[at, at + 1]],
    };
  }

  const { valid, errors } = validate(schema, JSON.parse(raw));
  if (valid) return { verdict: "fits", cause: null, message: null, marks: [] };
  const [first] = errors;
  return {
    verdict: "wrong-shape",
    cause: KEYWORD_CAUSE[first.keyword] ?? "type",
    message: first.message,
    marks: first.keyword === "required" ? [] : find(raw, first.path, first.keyword === "additionalProperties"),
  };
}

/** The text cut into marked and unmarked runs. */
export function split(raw: string, marks: [number, number][]): { text: string; marked: boolean }[] {
  const parts: { text: string; marked: boolean }[] = [];
  let at = 0;
  for (const [from, to] of marks) {
    if (from > at) parts.push({ text: raw.slice(at, from), marked: false });
    parts.push({ text: raw.slice(from, to), marked: true });
    at = to;
  }
  if (at < raw.length) parts.push({ text: raw.slice(at), marked: false });
  return parts;
}
