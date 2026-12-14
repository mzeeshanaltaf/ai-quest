/**
 * Four answers, three sentences each. A citation is checked against the chunks that were sent: an ID
 * that wasn't sent is fake, and `evidence` (a span of the source) says where the claim really is.
 */
import type { Chunk } from "@/lib/rag/types";
import { STAFF_INDEX } from "@/data/topics/rag/indexes";

export { MAX_SCORE } from "./max";

export const VERDICTS = ["supported", "wrong-source", "unsupported", "fake-id"] as const;
export type Verdict = (typeof VERDICTS)[number];

export const VERDICT_LABELS: Record<Verdict, string> = {
  supported: "Supported",
  "wrong-source": "Wrong source",
  unsupported: "Not supported",
  "fake-id": "Fake ID",
};

export interface Claim {
  text: string;
  /** The source number the sentence cites, counting from 1. */
  cite: number;
  /** Words the sentence presents as quoted. They are looked for word for word. */
  quote?: string;
  /** A span of a source that says what the sentence says. None when no source does. */
  evidence?: string;
  why: string;
}

export interface Answer {
  id: string;
  question: string;
  sources: readonly Chunk[];
  claims: readonly Claim[];
}

const chunk = (id: string) => {
  const found = STAFF_INDEX.find((c) => c.id === id);
  if (!found) throw new Error(`No chunk "${id}"`);
  return found;
};

export const ANSWERS: readonly Answer[] = [
  {
    id: "returns",
    question: "How do I return a tent, and when do I get my money?",
    sources: [chunk("returns-policy#2"), chunk("returns-policy#4"), chunk("returns-policy#3")],
    claims: [
      {
        text: "You have 30 days from delivery to return the tent.",
        cite: 1,
        evidence: "within 30 days of delivery",
        why: "Source 1 says so.",
      },
      {
        text: "Refunds go back to your original payment method within 5 working days.",
        cite: 1,
        evidence: "original payment method within 5 working days",
        why: "True, but source 1 is about the return window. It is source 2 that says this.",
      },
      { text: "Gift cards are never refunded.", cite: 6, why: "Only three sources were sent, so there is no [6]. The ID is invented." },
    ],
  },
  {
    id: "boots",
    question: "Can I wear my Ridgeline boots in the rain, and how do I look after them?",
    sources: [chunk("ridgeline-boots-care#1"), chunk("ridgeline-boots-care#2"), chunk("ridgeline-boots-care#3")],
    claims: [
      {
        text: "Ridgeline boots are water-resistant, but “not waterproof”.",
        cite: 1,
        quote: "not waterproof",
        evidence: "not waterproof",
        why: "The quoted words are in source 1, and they mean what the sentence says.",
      },
      {
        text: "Dry them by the fire so they're ready for the next day.",
        cite: 2,
        why: "Source 2 says the opposite: never next to a fire or heater. A citation that looks right makes this worse.",
      },
      { text: "Wax them every few weeks to help them shed water.", cite: 4, why: "There is no source 4. The fact is in source 3, but the ID is invented." },
    ],
  },
  {
    id: "shipping",
    question: "Where do you ship, how long does the UK take, and what does it cost?",
    sources: [chunk("shipping-policy#1"), chunk("shipping-policy#2"), chunk("shipping-policy#4")],
    claims: [
      { text: "We ship to the EU and the UK only.", cite: 1, evidence: "ship to the EU and the UK only", why: "Source 1 says so." },
      {
        text: "Delivery to the UK usually takes 3 to 7 working days.",
        cite: 2,
        why: "Source 2 is the right place, but 3 to 7 days is its figure for the EU. The UK takes 2 to 4.",
      },
      {
        text: "Standard delivery is free on orders over €50.",
        cite: 2,
        evidence: "free on orders over €50",
        why: "True, but source 2 is about delivery times. Source 3 has the charge.",
      },
    ],
  },
  {
    id: "expenses",
    question: "What can I claim for meals, and what do I need to send?",
    sources: [chunk("expense-policy#1"), chunk("expense-policy#2"), chunk("expense-policy#3")],
    claims: [
      { text: "Meals are paid back up to $40 a day while travelling.", cite: 1, evidence: "up to $40 a day", why: "Source 1 says so." },
      {
        text: "Any claim “over $25 needs a receipt”.",
        cite: 1,
        quote: "over $25 needs a receipt",
        evidence: "over $25 needs a receipt",
        why: "The words are real, but they are in source 2, not source 1. Code can find that by looking.",
      },
      {
        text: "You can send claims “up to 60 days” after the trip.",
        cite: 2,
        quote: "up to 60 days",
        why: "Those words appear in no source. Source 2 says 30 days. A quote check in code catches this.",
      },
    ],
  },
];

export const holds = (source: Chunk, span: string) => source.text.includes(span);

/** The quote check code can run without a model: is it in the cited source, word for word? */
export const quoteFound = (claim: Claim, sources: readonly Chunk[]) =>
  claim.quote === undefined ? null : Boolean(sources[claim.cite - 1] && holds(sources[claim.cite - 1], claim.quote));

export function verdict(claim: Claim, sources: readonly Chunk[]): Verdict {
  const cited = sources[claim.cite - 1];
  if (!cited) return "fake-id";
  if (claim.evidence && holds(cited, claim.evidence)) return "supported";
  if (claim.evidence && sources.some((s) => holds(s, claim.evidence!))) return "wrong-source";
  return "unsupported";
}
