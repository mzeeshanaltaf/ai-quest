/**
 * How a next token is picked from a model's scores: temperature-scaled softmax, then an optional
 * cut (top-p or top-k). `distribution` is ported from Pathfinder's Temperature sim.
 */
import type { Rng } from "./random";

export interface Distribution {
  /** Probabilities after temperature, before any cut. */
  raw: number[];
  /** Which tokens survive the cut. */
  kept: boolean[];
  /** Probabilities of the survivors, adding up to 1. Cut tokens are 0. */
  final: number[];
}

/** Temperature 0 puts everything on the highest score. */
export function softmax(logits: readonly number[], temperature: number): number[] {
  if (temperature <= 0) {
    const best = logits.indexOf(Math.max(...logits));
    return logits.map((_, i) => (i === best ? 1 : 0));
  }
  const scaled = logits.map((l) => l / temperature);
  const max = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/** Token indexes, most likely first. */
export function byProbability(probs: readonly number[]): number[] {
  return probs.map((_, i) => i).sort((a, b) => probs[b] - probs[a]);
}

/** Zeroes the tokens that were cut and rescales the rest. */
function renormalise(raw: number[], kept: boolean[]): Distribution {
  const total = raw.reduce((sum, p, i) => sum + (kept[i] ? p : 0), 0);
  return { raw, kept, final: raw.map((p, i) => (kept[i] ? p / total : 0)) };
}

/**
 * Temperature, then top-p (nucleus): the smallest group of the most likely tokens whose
 * probabilities add up to at least `topP`. At `topP` 1 nothing with a chance is cut.
 */
export function distribution(logits: readonly number[], temperature: number, topP = 1): Distribution {
  const raw = softmax(logits, temperature);
  const kept = raw.map(() => false);
  let cumulative = 0;
  for (const i of byProbability(raw)) {
    if (raw[i] <= 0) break;
    kept[i] = true;
    cumulative += raw[i];
    if (topP < 1 && cumulative >= topP - 1e-9) break;
  }
  return renormalise(raw, kept);
}

/** Keeps the `k` most likely tokens (at least one). */
export function topK(probs: readonly number[], k: number): Distribution {
  const keep = new Set(byProbability(probs).slice(0, Math.max(1, k)));
  return renormalise([...probs], probs.map((p, i) => p > 0 && keep.has(i)));
}

/** Picks a token index according to `probs`. */
export function sample(probs: readonly number[], rng: Rng = Math.random): number {
  let r = rng();
  for (let i = 0; i < probs.length; i++) {
    r -= probs[i];
    if (r < 0) return i;
  }
  // Floating-point leftovers: fall back to the last token that can be picked.
  for (let i = probs.length - 1; i >= 0; i--) if (probs[i] > 0) return i;
  return 0;
}

/** 0.0831 → "8.3%", with "<0.1%" for a sliver that is still possible. */
export function formatPercent(p: number): string {
  if (p >= 0.995) return "100%";
  if (p < 0.001) return p > 0 ? "<0.1%" : "0%";
  return `${(p * 100).toFixed(p < 0.1 ? 1 : 0)}%`;
}
