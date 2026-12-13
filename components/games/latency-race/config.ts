/** Made-up but realistic speeds, for one model on an ordinary day. */
export const RATES = {
  /** Network and queueing before anything happens, in seconds. */
  overhead: 0.3,
  /** Input tokens read per second: processed in parallel, so fast. */
  prefill: 5000,
  /** Output tokens written per second: one at a time, so slow. */
  decode: 50,
} as const;

export interface Request {
  input: number;
  output: number;
}

/** What the learner is asked to predict. */
export type Metric = "total" | "cost" | "first";

export interface Match {
  metric: Metric;
  a: Request;
  b: Request;
  /** Shown after the race: what this match-up teaches. */
  note: string;
}

export const QUESTIONS: Record<Metric, string> = {
  total: "Which request finishes first?",
  cost: "Which request costs more?",
  first: "With streaming on, which shows its first word sooner?",
};

export const MATCHES: Match[] = [
  {
    metric: "total",
    a: { input: 2000, output: 50 },
    b: { input: 50, output: 1000 },
    note: "Output is the slow part. A long prompt is read all at once; a long answer is written one token at a time.",
  },
  {
    metric: "cost",
    a: { input: 10_000, output: 100 },
    b: { input: 500, output: 1500 },
    note: "Each output token costs more than each input token, but enough input still adds up to more money.",
  },
  {
    metric: "total",
    a: { input: 20_000, output: 100 },
    b: { input: 200, output: 600 },
    note: "A prompt 100 times bigger still finishes first, because its answer is six times shorter.",
  },
  {
    metric: "cost",
    a: { input: 1000, output: 1000 },
    b: { input: 4000, output: 200 },
    note: "Fewer tokens in total can cost more, when more of them are output tokens.",
  },
  {
    metric: "first",
    a: { input: 100, output: 800 },
    b: { input: 30_000, output: 50 },
    note: "The first word waits for the whole prompt to be read. After that, streaming shows each token as it is written.",
  },
  {
    metric: "total",
    a: { input: 500, output: 400 },
    b: { input: 6000, output: 150 },
    note: "To make a slow request faster, asking for a shorter answer usually helps more than trimming the prompt.",
  },
];
