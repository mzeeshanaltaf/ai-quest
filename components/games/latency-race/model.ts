/** An illustrative timing and cost model for one request. */
import { exampleCost } from "@/data/facts";
import { MATCHES, RATES, type Match, type Metric, type Request } from "./config";

export interface Timing {
  /** Seconds until the first output token. */
  firstToken: number;
  /** Seconds until the last one. */
  total: number;
}

export function timing({ input, output }: Request): Timing {
  const firstToken = RATES.overhead + input / RATES.prefill + 1 / RATES.decode;
  return { firstToken, total: firstToken + Math.max(0, output - 1) / RATES.decode };
}

export const cost = ({ input, output }: Request) => exampleCost(input, output);

export function measure(metric: Metric, request: Request): number {
  if (metric === "cost") return cost(request);
  return metric === "first" ? timing(request).firstToken : timing(request).total;
}

export type Side = "a" | "b";

/** The faster request, or for "cost", the more expensive one. */
export function winner({ metric, a, b }: Match): Side {
  const [x, y] = [measure(metric, a), measure(metric, b)];
  if (metric === "cost") return x > y ? "a" : "b";
  return x < y ? "a" : "b";
}

export const MAX_SCORE = MATCHES.length;

export const formatSeconds = (s: number) => `${s.toFixed(s < 10 ? 1 : 0)} s`;
export const formatCost = (dollars: number) => `$${dollars.toFixed(4)}`;
