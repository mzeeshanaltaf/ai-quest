/** Ported from Pathfinder's `ATTENTION_BEAMS` (data/sims.ts). Weights and probabilities are made up. */

export interface AttentionRound {
  tokens: string[];
  /** Index of the highlighted token whose attention we look at. */
  query: number;
  /** Illustrative attention weights over `tokens` (sum ≈ 1; masked tokens get 0). */
  weights: number[];
  /** Decoder-style causal mask: tokens after `query` are hidden. */
  causal?: boolean;
  explain: string;
}

export const ROUNDS: AttentionRound[] = [
  {
    tokens: ["The", "robot", "picked", "up", "the", "ball", "because", "it", "was", "light"],
    query: 7,
    weights: [0.03, 0.16, 0.04, 0.02, 0.03, 0.52, 0.04, 0.08, 0.03, 0.05],
    explain: "Light describes the ball, so “it” pulls most of its meaning from “ball”.",
  },
  {
    tokens: ["The", "robot", "picked", "up", "the", "ball", "because", "it", "was", "strong"],
    query: 7,
    weights: [0.03, 0.5, 0.05, 0.02, 0.03, 0.18, 0.04, 0.08, 0.03, 0.04],
    explain: "Change one word and attention shifts: robots can be strong, balls are not. Context decides.",
  },
  {
    tokens: ["The", "cat", "that", "chased", "the", "mice", "was", "tired"],
    query: 6,
    weights: [0.04, 0.48, 0.05, 0.08, 0.03, 0.17, 0.07, 0.08],
    explain: "“was” is singular, so it agrees with “cat”, not the nearer “mice”. Attention can reach any distance.",
  },
  {
    tokens: ["She", "poured", "water", "from", "the", "pitcher", "into", "the", "cup", "until", "it", "was", "full"],
    query: 10,
    weights: [0.03, 0.05, 0.1, 0.02, 0.02, 0.12, 0.03, 0.02, 0.45, 0.03, 0.06, 0.02, 0.05],
    explain: "Things get full when you pour into them, so “it” attends to “cup”.",
  },
  {
    tokens: ["The", "keys", "to", "the", "cabinet", "are", "on", "the", "table"],
    query: 5,
    weights: [0.04, 0.55, 0.05, 0.03, 0.2, 0.13, 0, 0, 0],
    causal: true,
    explain: "In a decoder (like GPT) each token only sees earlier tokens: the future is masked. “are” agrees with “keys”.",
  },
];

/** The five stages of the pipeline round, in the right order. */
export const PIPELINE: string[] = [
  "Split the text into tokens",
  "Turn each token into an embedding and add its position",
  "Self-attention: each token weighs the earlier ones",
  "A feed-forward network refines each token's vector",
  "Turn the last position's vector into next-token probabilities",
];

export const PIPELINE_WHY =
  "Tokens first, then embeddings with positions. Each layer runs attention and then the feed-forward network. Only after the last layer come the probabilities.";

/** The closing loop: a prompt, then generated tokens with their top candidates. */
export const GENERATION: { prompt: string[]; steps: { pick: string; candidates: [string, number][] }[] } = {
  prompt: ["The", "robot", "picked", "up", "the"],
  steps: [
    { pick: "ball", candidates: [["ball", 0.38], ["box", 0.21], ["cup", 0.14], ["phone", 0.09]] },
    { pick: "and", candidates: [["and", 0.33], ["because", 0.24], ["carefully", 0.15], [".", 0.12]] },
    { pick: "threw", candidates: [["threw", 0.29], ["placed", 0.22], ["rolled", 0.17], ["kept", 0.1]] },
    { pick: "it", candidates: [["it", 0.46], ["the", 0.28], ["a", 0.08], ["them", 0.05]] },
  ],
};
