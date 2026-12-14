/**
 * The toy embedding model (docs/curriculum/rag.md, "The retrieval engine"). Real embedding models
 * can't run in the browser without a large download, and their numbers would be opaque. Here every
 * sentence and question has hand-written weights over the named concepts below, and everything else
 * (chunk vectors, scores, ranks) is computed from them.
 *
 * Two rules give it the weaknesses of a real model: codes and numbers (`TR-2P`, `E-504`, `30`) carry
 * no weight, and a translation gets the same weights as the original.
 */
import { cosine, mean, normalize, type Vector } from "./vectors";

export const CONCEPTS = [
  /** Sending things back, refunds. */
  "returns",
  /** Delivery, parcels, addresses. */
  "shipping",
  /** Tents and pitching them. */
  "tents",
  /** Boots and footwear. */
  "boots",
  /** Payments, prices, expenses, pay. */
  "money",
  /** Software, errors, checkout, accounts. */
  "systems",
  /** Employees, managers, company rules. */
  "staff",
  /** Trails, routes, weather, being outside. */
  "outdoors",
  /** Looking after things, repairing them, instructions. */
  "care",
  /** Time limits, dates, how long something takes. */
  "time",
] as const;

export type Concept = (typeof CONCEPTS)[number];

/** Weights by concept; anything left out is 0. */
export type Concepts = Partial<Record<Concept, number>>;

/** Show this next to every score the toy embedding produces. */
export const TOY_EMBEDDING_LABEL = `Illustrative: a toy embedding with ${CONCEPTS.length} named dimensions. Real embedding models learn hundreds or thousands of dimensions that have no names.`;

/** A sentence's or question's vector, at length 1. */
export const embed = (concepts: Concepts): number[] => normalize(CONCEPTS.map((c) => concepts[c] ?? 0));

/**
 * A chunk's vector: the normalised mean of its sentences' vectors. A chunk that mixes topics gets a
 * blurred vector, which is the real effect of chunking too coarsely. `weights` lets a sentence cut in
 * half count for half. `header` is a contextual header (the document title's concepts).
 */
export function embedChunk(sentences: readonly Concepts[], weights?: readonly number[], header?: Concepts): number[] {
  if (sentences.length === 0) return CONCEPTS.map(() => 0);
  const vectors: Vector[] = sentences.map(embed);
  const all = weights ? [...weights] : sentences.map(() => 1);
  if (header) {
    vectors.push(embed(header));
    all.push(1);
  }
  return normalize(mean(vectors, all));
}

/**
 * Stands in for a second embedding model: the same information laid out along different axes. Its
 * vectors are fine among themselves and meaningless next to the first model's.
 */
export const asOtherModel = (vector: Vector): number[] => vector.map((_, i) => vector[(i * 3 + 4) % vector.length]);

export { cosine };
