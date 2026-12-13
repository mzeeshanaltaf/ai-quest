/** The words and logits are ported from Pathfinder's `TEMPERATURE` sim config. Made-up numbers. */
export interface DialToken {
  text: string;
  logit: number;
  /** Picking one gives a hallucination-like oddity. */
  odd?: boolean;
}

export const PREFIX = "After a long day, the robot made itself a cup of";

export const TOKENS: DialToken[] = [
  { text: "tea", logit: 3.2 },
  { text: "coffee", logit: 2.9 },
  { text: "cocoa", logit: 1.9 },
  { text: "oil", logit: 1.6 },
  { text: "water", logit: 1.4 },
  { text: "soup", logit: 0.6 },
  { text: "thunder", logit: -0.5, odd: true },
  { text: "Tuesday", logit: -1.0, odd: true },
  { text: "spaghetti", logit: -1.2, odd: true },
];

export const LOGITS = TOKENS.map((t) => t.logit);

/** How many "Sample ×10" presses you get. */
export const BATCHES = 8;

export const MAX_SCORE = 3;
