/** Latency Race's judging. The timing model itself is shared: `lib/latency.ts`. */
import { exampleCost } from "@/data/facts";
import { timing } from "@/lib/latency";
import { MATCHES, type Match, type Metric, type Request } from "./config";

export { timing, type Timing } from "@/lib/latency";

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
