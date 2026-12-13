import { ANALOGIES, ARTICLES, PICKS, PLACEMENTS, QUERY, type Point } from "./config";

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Within this many map units of the true position: full marks, then half. */
export const CLOSE = 14;
export const NEAR = 26;

export function placementPoints(placed: Point, truth: Point): number {
  const d = distance(placed, truth);
  if (d <= CLOSE) return 1;
  return d <= NEAR ? 0.5 : 0;
}

export const ROUND_MAX = 3;

/** Six words, scaled to 3 points and rounded to the nearest ½. */
export function placementScore(points: readonly number[]): number {
  const total = points.reduce((a, b) => a + b, 0);
  return Math.round((total / PLACEMENTS.length) * ROUND_MAX * 2) / 2;
}

/** The articles nearest the query, closest first. */
export const NEAREST = [...ARTICLES]
  .sort((a, b) => distance(a, QUERY) - distance(b, QUERY))
  .slice(0, PICKS)
  .map((a) => a.text);

export const searchScore = (picked: readonly string[]) => picked.filter((text) => NEAREST.includes(text)).length;

export const MAX_SCORE = ROUND_MAX * 3;

/** `from → to` added to `start`. */
export const shifted = (from: Point, to: Point, start: Point): Point => ({
  x: start.x + to.x - from.x,
  y: start.y + to.y - from.y,
});

export const ANALOGY_COUNT = ANALOGIES.length;
