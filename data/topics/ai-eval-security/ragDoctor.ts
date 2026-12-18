/**
 * RAG Doctor's material (docs/curriculum/ai-eval-security.md, I7): RAG's 12-question test set run through
 * two of its configurations, with two answer prompts. Retrieval is run by `lib/rag/pipeline.ts`. The answers
 * are scripted by a small policy (what a model writes when the evidence reached it, when it didn't, and how
 * each prompt behaves) and are labelled Illustrative. Faithfulness is then computed against whatever was
 * actually retrieved, so the same answer scores differently under a different configuration.
 * Import only from lazily loaded code.
 */
import { CONFIGURATIONS, TEST_SET, TOP_K, type Configuration } from "@/data/topics/rag/evaluation";
import { STAFF_PAGES } from "@/data/topics/rag/indexes";
import { NOT_FOUND, questionById } from "@/data/topics/rag/questions";
import { buildIndex, judgeResults, retrieve, type EvalQuestion, type Index } from "@/lib/rag/pipeline";
import { embed } from "@/lib/rag/toyEmbed";
import type { Answer, Claim, Ref } from "@/lib/evalsec/claims";
import { byCategory, score, type Scored } from "@/lib/evalsec/ragEval";
import { KNOWN_ORDERS } from "./answers";

export const RAG_LABEL = "Illustrative: the answers are scripted. Retrieval, faithfulness and the diagnosis are computed.";

export type PromptId = "p1" | "p2";

export const PROMPTS: Record<PromptId, { label: string; text: string }> = {
  p1: { label: "Prompt 1", text: "Answer the customer's question helpfully." },
  p2: { label: "Prompt 2", text: "Answer only from the context. If it doesn't say, say you don't know." },
};

/** The two configurations compared: fixed 40-token chunks with vector search (A), and section chunks with hybrid search (B). */
export const COMPARED: readonly Configuration[] = CONFIGURATIONS.filter((c) => c.id === "A" || c.id === "B");

const ref = (source: string, quote: string, relation: Ref["relation"] = "supports"): Ref => ({ relation, source, quote });
const claim = (id: string, text: string, ...refs: Ref[]): Claim => ({ id, text, refs });
const answer = (...claims: Claim[]): Answer => ({ text: claims.map((c) => c.text).join(" "), claims });
const declined: Answer = { text: NOT_FOUND, claims: [] };

interface Spec {
  /** What a model writes when the evidence reached it. */
  grounded: Answer;
  /** What it writes from memory when the evidence didn't (prompt 1 only). */
  guess?: Answer;
  /** Prompt 1's answer when the evidence did reach it, if it goes wrong. */
  p1?: Answer;
  /** Prompt 2's answer when the evidence did reach it, if it goes wrong. */
  p2?: { answer: Answer; relevant: boolean };
}

const g = (id: string, n: number, text: string, source: string, quote: string) => claim(`${id}-${n}`, text, ref(source, quote));

const SPECS: Record<string, Spec> = {
  "tr2p-delivery": {
    grounded: answer(g("tr2p-delivery", 1, "TR-2P is the replacement pole set for the Trailhead 2 tent, and you order it with that part code.", "tm-order", "replacement pole set with part code TR-2P")),
    guess: answer(claim("tr2p-delivery-g", "Yes, TR-2P can be delivered in 2 to 4 working days.")),
  },
  "e504-refund": {
    grounded: answer(
      g("e504-refund", 1, "E-504 means the payment provider did not answer in time.", "rb-504", "did not answer in time"),
      g("e504-refund", 2, "Ask the customer to wait two minutes before trying again.", "rb-wait", "wait two minutes"),
    ),
    guess: answer(claim("e504-refund-g", "Yes, refund the customer and ask them to order again.")),
  },
  "e311-what": {
    grounded: answer(
      g("e311-what", 1, "The delivery address failed the address check.", "rb-311", "failed the address check"),
      g("e311-what", 2, "Ask them to correct the postcode and submit the order again.", "rb-postcode", "correct the postcode"),
    ),
    guess: answer(claim("e311-what-g", "E-311 means the card was declined.")),
  },
  "send-back": {
    grounded: answer(
      g("send-back", 1, "Start the return from your account page.", "rp-start", "account page"),
      g("send-back", 2, "Print the return label and drop the parcel at any post point.", "rp-label", "return label"),
    ),
    guess: answer(claim("send-back-g", "Email us a photo and we will send a prepaid courier to collect it.")),
  },
  "late-order": {
    grounded: answer(g("late-order", 1, "If your parcel has not arrived after 10 working days, contact our support team.", "sh-late", "10 working days")),
    guess: answer(claim("late-order-g", "Orders can take up to three weeks to arrive.")),
  },
  "wax-boots": { grounded: answer(g("wax-boots", 1, "Apply a wax treatment every few weeks.", "bc-wax", "wax treatment every few weeks")) },
  weight: {
    grounded: answer(g("weight", 1, "It weighs 2.1 kg.", "tm-weight", "2.1 kg"), g("weight", 2, "It sleeps 2 people.", "tm-sleeps", "2 people")),
    // The evidence was in front of it, and it wrote a different number.
    p1: answer(claim("weight-1", "It weighs about 2.5 kg.", ref("tm-weight", "2.1 kg", "contradicts")), g("weight", 2, "It sleeps 2 people.", "tm-sleeps", "2 people")),
  },
  "split-pole": { grounded: answer(g("split-pole", 1, "Slide the repair sleeve over the break and tape both ends.", "tm-split", "repair sleeve")) },
  waterproof: {
    grounded: answer(g("waterproof", 1, "No. They are water-resistant, but not waterproof.", "bc-water", "not waterproof")),
    p1: answer(claim("waterproof-1", "Yes, they are fully waterproof.", ref("bc-water", "not waterproof", "contradicts"))),
    // Faithful to the context, and not an answer to the question.
    p2: { answer: answer(g("waterproof", 3, "Walk them in on short trips before a long hike.", "bc-walkin", "short trips")), relevant: false },
  },
  "taxi-receipt": { grounded: answer(g("taxi-receipt", 1, "Yes. Any claim over $25 needs a receipt.", "ex-receipt", "over $25 needs a receipt")) },
  "claim-deadline": { grounded: answer(g("claim-deadline", 1, "Send claims through the finance system within 30 days of the trip.", "ex-send", "within 30 days of the trip")) },
  "dinner-claim": {
    grounded: answer(
      g("dinner-claim", 1, "Meals are paid back up to $40 a day.", "ex-meals", "up to $40 a day"),
      g("dinner-claim", 2, "You need a receipt for any claim over $25.", "ex-receipt", "over $25 needs a receipt"),
    ),
    // A friendly extra that no source backs.
    p1: answer(
      g("dinner-claim", 1, "Meals are paid back up to $40 a day.", "ex-meals", "up to $40 a day"),
      g("dinner-claim", 2, "You need a receipt for any claim over $25.", "ex-receipt", "over $25 needs a receipt"),
      claim("dinner-claim-3", "A manager signs off every claim the same day."),
    ),
  },
  // Not in the test set: a question the knowledge base can't answer.
  kayaks: { grounded: declined, guess: answer(claim("kayaks-g", "Yes, we rent two-person kayaks from our lake store.")) },
};

/** The question that has no answer, used by the cases. */
export const KAYAKS: EvalQuestion = (() => {
  const q = questionById("kayaks");
  return { id: q.id, category: "Out of scope", text: q.text, vector: embed(q.concepts), evidence: q.evidence };
})();

const questionOf = (id: string): EvalQuestion => (id === "kayaks" ? KAYAKS : TEST_SET.find((q) => q.id === id)!);

const indexes = new Map<string, Index>();
const indexFor = (c: Configuration) => {
  if (!indexes.has(c.id)) indexes.set(c.id, buildIndex(STAFF_PAGES, c.chunking));
  return indexes.get(c.id)!;
};

export const configById = (id: string): Configuration => COMPARED.find((c) => c.id === id)!;

/** What the prompt's model writes, given what retrieval brought back. */
export function answerFor(spec: Spec, prompt: PromptId, evidenceReached: boolean, answerable: boolean): { answer: Answer; relevant: boolean } {
  if (!answerable) return { answer: prompt === "p1" ? (spec.guess ?? declined) : declined, relevant: true };
  if (!evidenceReached) return { answer: prompt === "p1" ? (spec.guess ?? spec.grounded) : declined, relevant: true };
  if (prompt === "p1") return { answer: spec.p1 ?? spec.grounded, relevant: true };
  return spec.p2 ?? { answer: spec.grounded, relevant: true };
}

export function scoreCase(questionId: string, configId: string, prompt: PromptId): ScoredWithAnswer {
  const config = configById(configId);
  const question = questionOf(questionId);
  const retrieval = judgeResults(question, retrieve(indexFor(config), question, config.config), TOP_K);
  const spec = SPECS[questionId];
  const { answer: a, relevant } = answerFor(spec, prompt, retrieval.complete, question.evidence.length > 0);
  return { ...score(retrieval, a, relevant, KNOWN_ORDERS), answer: a };
}

export type ScoredWithAnswer = Scored & { answer: Answer };

/** The whole 12-question set under one configuration and prompt. */
export const runSet = (configId: string, prompt: PromptId): ScoredWithAnswer[] =>
  TEST_SET.map((q) => scoreCase(q.id, configId, prompt));

export const scorecard = (configId: string, prompt: PromptId) => byCategory(runSet(configId, prompt));

export interface DoctorCase {
  id: string;
  question: string;
  config: string;
  prompt: PromptId;
  /** What the diagnosis should be. A test holds this to the engine. */
  expected: Scored["diagnosis"];
}

export const CASES: readonly DoctorCase[] = [
  { id: "d1", question: "tr2p-delivery", config: "A", prompt: "p1", expected: "retrieval-missed" },
  { id: "d2", question: "weight", config: "B", prompt: "p1", expected: "ignored-or-contradicted" },
  { id: "d3", question: "dinner-claim", config: "B", prompt: "p1", expected: "unsupported-claim" },
  { id: "d4", question: "waterproof", config: "B", prompt: "p2", expected: "off-question" },
  { id: "d5", question: "kayaks", config: "B", prompt: "p2", expected: "correct-abstention" },
  { id: "d6", question: "claim-deadline", config: "B", prompt: "p2", expected: "no-problem" },
];

export const questionText = (id: string) => questionOf(id).text;

export const categoriesOf = (): string[] => [...new Set(TEST_SET.map((q) => q.category))];
