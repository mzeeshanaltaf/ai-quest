/** The vector maths of retrieval. Vectors are plain number arrays of the same length. */

export type Vector = readonly number[];

export const dot = (a: Vector, b: Vector) => a.reduce((sum, x, i) => sum + x * b[i], 0);

export const norm = (a: Vector) => Math.sqrt(dot(a, a));

/** The same direction at length 1. A vector of zeros has no direction and stays zeros. */
export function normalize(a: Vector): number[] {
  const length = norm(a);
  return length === 0 ? a.map(() => 0) : a.map((x) => x / length);
}

/** Cosine of the angle between two vectors: 1 for the same direction, 0 for nothing in common. */
export function cosine(a: Vector, b: Vector): number {
  const lengths = norm(a) * norm(b);
  return lengths === 0 ? 0 : dot(a, b) / lengths;
}

/** The average of several vectors, optionally weighted. */
export function mean(vectors: readonly Vector[], weights?: readonly number[]): number[] {
  if (vectors.length === 0) return [];
  const total = weights ? weights.reduce((a, b) => a + b, 0) : vectors.length;
  return vectors[0].map((_, i) => vectors.reduce((sum, v, j) => sum + v[i] * (weights ? weights[j] : 1), 0) / total);
}
