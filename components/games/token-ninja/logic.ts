/** Exact = 1. Close = ½: within 1, or within 2 when there are 10 tokens or more. */
export function guessScore(guess: number, actual: number): number {
  const off = Math.abs(guess - actual);
  if (off === 0) return 1;
  return off <= (actual >= 10 ? 2 : 1) ? 0.5 : 0;
}
