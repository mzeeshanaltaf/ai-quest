/**
 * The timing model for one model call (LLM Fundamentals I6): the prompt is read all at once
 * (prefill, fast), then the reply is written one token at a time (decode, slow). Shared by Latency
 * Race and the AI Application Engineering topic. The speeds are made up: label what uses them
 * as Illustrative.
 */

/** Made-up but realistic speeds, for one model on an ordinary day. */
export const RATES = {
  /** Network and queueing before anything happens, in seconds. */
  overhead: 0.3,
  /** Input tokens read per second: processed in parallel, so fast. */
  prefill: 5000,
  /** Output tokens written per second: one at a time, so slow. */
  decode: 50,
} as const;

/** One call's size in tokens. */
export interface Workload {
  input: number;
  output: number;
}

export interface Timing {
  /** Seconds until the first output token. */
  firstToken: number;
  /** Seconds until the last one. */
  total: number;
}

export function timing({ input, output }: Workload): Timing {
  const firstToken = RATES.overhead + input / RATES.prefill + 1 / RATES.decode;
  return { firstToken, total: firstToken + Math.max(0, output - 1) / RATES.decode };
}
