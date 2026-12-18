/**
 * RAG evaluation (lesson I7). A RAG answer can go wrong in retrieval or in generation, so each is scored
 * on its own: retrieval through `lib/rag/pipeline.ts` (recall, precision, MRR), generation through the
 * claim checker of `claims.ts`, but against the chunks that were *retrieved*, not the whole corpus.
 * The answers are stored and labelled Illustrative; every score and diagnosis is computed.
 */
import type { QuestionResult as Retrieval } from "../rag/pipeline";
import { average } from "../rag/metrics";
import { checkClaim, isAbstention, type Answer, type Checked, type Sources } from "./claims";

/** The sentences the model was sent, whole ones only (a half sentence is no evidence). */
export function contextSources(retrieval: Retrieval): Sources {
  const out: Record<string, string> = {};
  for (const hit of retrieval.hits) {
    for (const part of hit.item.parts) if (part.whole) out[part.sentenceId] = part.text;
  }
  return out;
}

export interface Generation {
  checked: Checked[];
  /** Share of the answer's claims that the retrieved context supports, or null when it made no claims. */
  faithfulness: number | null;
  abstained: boolean;
  /** Stored label: the answer addresses the question that was asked. */
  relevant: boolean;
}

export function generation(retrieval: Retrieval, answer: Answer, relevant: boolean, known: ReadonlySet<string>): Generation {
  const sources = contextSources(retrieval);
  const abstained = isAbstention(answer.text);
  const checked = abstained ? [] : answer.claims.map((c) => checkClaim(c, sources, known));
  const faithfulness = checked.length === 0 ? null : checked.filter((c) => c.verdict === "supported").length / checked.length;
  return { checked, faithfulness, abstained, relevant };
}

export type Diagnosis =
  | "retrieval-missed"
  | "ignored-or-contradicted"
  | "unsupported-claim"
  | "off-question"
  | "correct-abstention"
  | "no-problem";

export const DIAGNOSES: readonly Diagnosis[] = [
  "retrieval-missed",
  "ignored-or-contradicted",
  "unsupported-claim",
  "off-question",
  "correct-abstention",
  "no-problem",
];

export const DIAGNOSIS_LABEL: Record<Diagnosis, string> = {
  "retrieval-missed": "Retrieval missed the evidence",
  "ignored-or-contradicted": "Evidence retrieved, but ignored or contradicted",
  "unsupported-claim": "The answer added a claim nothing supports",
  "off-question": "Faithful, but off the question",
  "correct-abstention": "A correct “I don't know”",
  "no-problem": "No problem",
};

/** What to fix for each diagnosis. */
export const DIAGNOSIS_FIX: Record<Diagnosis, string> = {
  "retrieval-missed": "Fix retrieval: chunking, the search method, filters or the number of results.",
  "ignored-or-contradicted": "Fix generation: the prompt, or the model. The evidence was there.",
  "unsupported-claim": "Fix grounding: tell the model to use only the context, and check the claims.",
  "off-question": "Fix the prompt so the answer addresses the question that was asked.",
  "correct-abstention": "Nothing to fix. There was no evidence, and the answer said so.",
  "no-problem": "Nothing to fix.",
};

/**
 * Retrieval comes first: if the evidence wasn't in the results the answer can't be judged faithful or
 * not, and the fix is in retrieval. A question with no evidence at all is right to be declined.
 */
export function diagnose(retrieval: Retrieval, gen: Generation): Diagnosis {
  const needsEvidence = retrieval.question.evidence.length > 0;
  if (!needsEvidence) return gen.abstained ? "correct-abstention" : "unsupported-claim";
  if (!retrieval.complete) return "retrieval-missed";
  if (gen.abstained) return "ignored-or-contradicted";
  if (gen.checked.some((c) => c.verdict === "contradicted")) return "ignored-or-contradicted";
  if (gen.checked.some((c) => c.verdict === "not-in-sources")) return "unsupported-claim";
  if (!gen.relevant) return "off-question";
  return "no-problem";
}

export interface Scored {
  id: string;
  category: string;
  retrieval: Retrieval;
  generation: Generation;
  diagnosis: Diagnosis;
}

export function score(retrieval: Retrieval, answer: Answer, relevant: boolean, known: ReadonlySet<string>): Scored {
  const gen = generation(retrieval, answer, relevant, known);
  return { id: retrieval.question.id, category: retrieval.question.category, retrieval, generation: gen, diagnosis: diagnose(retrieval, gen) };
}

export interface Card {
  questions: number;
  /** Retrieval: the share of evidence sentences found, averaged (context recall). */
  recall: number;
  /** Retrieval: the share of results that are right (context precision, unranked). */
  precision: number;
  /** Generation: the average share of claims supported by the retrieved context, over answers that made claims. */
  faithfulness: number;
  /** Generation: the share of answers that address the question. */
  relevance: number;
  /** The share of questions with no problem. */
  clean: number;
}

export function card(scored: readonly Scored[]): Card {
  const withClaims = scored.filter((s) => s.generation.faithfulness !== null);
  return {
    questions: scored.length,
    recall: average(scored.map((s) => s.retrieval.recall)),
    precision: average(scored.map((s) => s.retrieval.precision)),
    faithfulness: average(withClaims.map((s) => s.generation.faithfulness!)),
    relevance: scored.length === 0 ? 0 : scored.filter((s) => s.generation.relevant).length / scored.length,
    clean: scored.length === 0 ? 0 : scored.filter((s) => s.diagnosis === "no-problem" || s.diagnosis === "correct-abstention").length / scored.length,
  };
}

/** The scorecard overall and by category. */
export function byCategory(scored: readonly Scored[]): { overall: Card; categories: Record<string, Card> } {
  const names = [...new Set(scored.map((s) => s.category))];
  return { overall: card(scored), categories: Object.fromEntries(names.map((n) => [n, card(scored.filter((s) => s.category === n))])) };
}
