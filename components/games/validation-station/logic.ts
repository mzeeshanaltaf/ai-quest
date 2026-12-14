import { validateModel, type ModelResult, type PyModel } from "@/lib/pydanticSim";
import { ARRIVALS, MODEL, SLIPS } from "./config";

/** 1 point for each prediction, with the right field for a failure, and 1 for each slip fixed. */
export const MAX_SCORE = ARRIVALS.length + SLIPS.length;

export type Outcome = "passes" | "converts" | "fails";

export const OUTCOME_LABELS: Record<Outcome, string> = {
  passes: "Passes",
  converts: "Passes after conversion",
  fails: "Fails",
};

export interface Verdict {
  outcome: Outcome;
  /** The field that fails, or `null`. */
  field: string | null;
  result: ModelResult;
}

export function verdict(raw: string, model: PyModel = MODEL): Verdict {
  const result = validateModel(model, raw);
  if (!result.ok) return { outcome: "fails", field: String(result.errors[0].loc[0]), result };
  return { outcome: result.conversions.length ? "converts" : "passes", field: null, result };
}
