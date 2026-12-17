/**
 * A semantic cache (lesson I9): a new question is embedded, the nearest stored question in the
 * caller's own tenant is found by cosine, and its answer is reused if the score reaches a threshold.
 * The embedding is RAG's toy one (`lib/rag/toyEmbed.ts`), so every score can be explained. Whether a
 * hit was right comes from labels: two questions "have the same answer" when their `answer` IDs match.
 */
import { cosine, embed, type Concepts } from "../rag/toyEmbed";

export interface StoredQuestion {
  id: string;
  tenant: string;
  text: string;
  concepts: Concepts;
  /** The ID of the answer stored with it. */
  answer: string;
}

export interface Incoming {
  id: string;
  tenant: string;
  text: string;
  concepts: Concepts;
  /** The ID of the answer this question should get, or `null` when no stored answer fits. */
  answer: string | null;
}

export interface Nearest<S extends StoredQuestion = StoredQuestion> {
  entry: S;
  score: number;
}

/** Cosine of two questions' toy embeddings. */
export const similarity = (a: Concepts, b: Concepts) => cosine(embed(a), embed(b));

/** The nearest stored question, in the same tenant unless `scoped` is false. */
export function nearest<S extends StoredQuestion>(stored: readonly S[], incoming: Incoming, scoped = true): Nearest<S> | null {
  const vector = embed(incoming.concepts);
  let best: Nearest<S> | null = null;
  for (const entry of stored) {
    if (scoped && entry.tenant !== incoming.tenant) continue;
    const score = cosine(vector, embed(entry.concepts));
    if (!best || score > best.score) best = { entry, score };
  }
  return best;
}

/** What the toy scores show on screen: two decimals, and the threshold is compared against that. */
export const shown = (score: number) => Math.round(score * 100) / 100;

export type Verdict = "correct-hit" | "wrong-answer" | "missed-chance" | "miss";

export interface Row<S extends StoredQuestion = StoredQuestion> {
  incoming: Incoming;
  nearest: Nearest<S> | null;
  /** The stored answer served, when the score reached the threshold. */
  hit: S | null;
  verdict: Verdict;
}

export interface Judged<S extends StoredQuestion = StoredQuestion> {
  rows: Row<S>[];
  hits: number;
  correct: number;
  wrong: number;
  /** A stored answer was right but the threshold was too strict to find it. */
  missedChances: number;
  hitRate: number;
}

export function judge<S extends StoredQuestion>(stored: readonly S[], incoming: readonly Incoming[], threshold: number, scoped = true): Judged<S> {
  const rows = incoming.map((question): Row<S> => {
    const near = nearest(stored, question, scoped);
    const hit = near && shown(near.score) >= threshold ? near.entry : null;
    if (hit) return { incoming: question, nearest: near, hit, verdict: question.answer === hit.answer ? "correct-hit" : "wrong-answer" };
    const couldHave = question.answer !== null && stored.some((s) => s.answer === question.answer && (!scoped || s.tenant === question.tenant));
    return { incoming: question, nearest: near, hit: null, verdict: couldHave ? "missed-chance" : "miss" };
  });
  const count = (v: Verdict) => rows.filter((r) => r.verdict === v).length;
  const correct = count("correct-hit");
  const wrong = count("wrong-answer");
  return {
    rows,
    hits: correct + wrong,
    correct,
    wrong,
    missedChances: count("missed-chance"),
    hitRate: rows.length === 0 ? 0 : (correct + wrong) / rows.length,
  };
}

/** Questions that must never be answered from a cache: they are personal, or the answer changes. */
const ORDER_ID = /\b[A-Z]-\d{4,6}\b/;
const PERSONAL = /\b(my|mine)\b/i;
const CHANGING = /\b(today|right now|currently|latest|status)\b/i;

export function bypass(text: string): { skip: boolean; reason: string | null } {
  if (ORDER_ID.test(text)) return { skip: true, reason: "It names an order, so the answer is personal and changes." };
  if (PERSONAL.test(text)) return { skip: true, reason: "It is about this person's own account or order." };
  if (CHANGING.test(text)) return { skip: true, reason: "The answer changes, so a stored one would go out of date." };
  return { skip: false, reason: null };
}

/** What a cache does with one question: use it, or leave it to the model. */
export function decide(stored: readonly StoredQuestion[], incoming: Incoming, threshold: number): "bypass" | "hit" | "miss" {
  if (bypass(incoming.text).skip) return "bypass";
  const near = nearest(stored, incoming);
  return near && shown(near.score) >= threshold ? "hit" : "miss";
}
