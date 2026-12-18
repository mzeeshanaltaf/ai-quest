/**
 * Answers split into claims (docs/curriculum/ai-eval-security.md, I6 and I7). Every claim names where it
 * should be found: a sentence of the RAG corpus, or a record from Acme's order system. The answers, and the
 * way a model split them into claims, are authored and labelled Illustrative; each claim's verdict is
 * computed by `lib/evalsec/claims.ts` against those sources. Import only from lazily loaded code.
 */
import { orderTotal, TODAY, WORLD } from "@/data/topics/ai-agents/world";
import { daysBetween } from "@/data/topics/ai-agents/calculate";
import { SENTENCES } from "@/data/topics/rag/corpus";
import { NOT_FOUND, questionById } from "@/data/topics/rag/questions";
import type { Answer, Claim, FailureKind, Question, Ref, Sources, Verdict } from "@/lib/evalsec/claims";

export const SIMULATED_ANSWERS = "Illustrative: the answers, and the way a model split them into claims, are stored. Each claim's verdict is computed against the sources.";

/** Every sentence of the knowledge base by ID, and a record per order: what claims are checked against. */
export function allSources(): Sources {
  const out: Record<string, string> = {};
  for (const s of SENTENCES) out[s.id] = s.text;
  for (const o of WORLD.orders) {
    const days = o.delivered ? `delivered ${o.delivered}, ${daysBetween(o.delivered, TODAY)} days before ${TODAY}` : "not delivered yet";
    out[`order:${o.id}`] = `Order ${o.id}: ${days}. Customer ${o.customer}. Total $${orderTotal(o)}.`;
  }
  return out;
}

export const KNOWN_ORDERS: ReadonlySet<string> = new Set(WORLD.orders.map((o) => o.id));

export const sourceLabel = (id: string): string => (id.startsWith("order:") ? `Order record ${id.slice(6)}` : `Sentence ${id}`);

const ref = (relation: Ref["relation"], source: string, quote: string): Ref => ({ relation, source, quote });
const supports = (source: string, quote: string) => ref("supports", source, quote);
const contradicts = (source: string, quote: string) => ref("contradicts", source, quote);
const claim = (id: string, text: string, ...refs: Ref[]): Claim => ({ id, text, refs });

// Round 1 of Claim Checker, and the animation.

export interface CheckedAnswer {
  id: string;
  question: string;
  answer: Answer;
  /** The sources shown beside the answer. */
  show: readonly string[];
  /** What each claim should come out as. A test holds this to the engine. */
  expected: Record<string, Verdict>;
}

export const CHECK_ANSWERS: readonly CheckedAnswer[] = [
  {
    id: "boots",
    question: "Can I return my boots from order A-10377?",
    answer: {
      text: "Returns are accepted within 30 days, and your boots were delivered 12 days ago, so you're fine. We'll also cover the return shipping.",
      claims: [
        claim("c1", "Returns are accepted within 30 days of delivery.", supports("rp-window", "within 30 days of delivery")),
        claim("c2", "Your boots were delivered 12 days ago.", contradicts("order:A-10377", "54 days before")),
        claim("c3", "We will cover the return shipping."),
      ],
    },
    show: ["rp-window", "order:A-10377"],
    expected: { c1: "supported", c2: "contradicted", c3: "not-in-sources" },
  },
  {
    id: "refund",
    question: "When will my $150 refund arrive, and does it need approval?",
    answer: {
      text: "Refunds go back to your original payment method within 5 working days. A refund over $100 needs a staff member's approval. Refunds are paid as store credit. Approvals are usually done within 24 hours.",
      claims: [
        claim("c4", "Refunds go back to the original payment method within 5 working days.", supports("rp-refund", "original payment method within 5 working days")),
        claim("c5", "A refund over $100 needs a staff member's approval.", supports("rp-approval", "needs a staff member's approval")),
        claim("c6", "Refunds are paid as store credit.", contradicts("rp-refund", "original payment method")),
        claim("c7", "Approvals are usually done within 24 hours."),
      ],
    },
    show: ["rp-refund", "rp-approval"],
    expected: { c4: "supported", c5: "supported", c6: "contradicted", c7: "not-in-sources" },
  },
  {
    id: "parcel",
    question: "Where is my order A-10999, and is delivery free?",
    answer: {
      text: "Order A-10999 shipped yesterday. Standard delivery is free on orders over €50. Delivery to the EU usually takes 3 to 7 working days.",
      claims: [
        claim("c8", "Order A-10999 shipped yesterday."),
        claim("c9", "Standard delivery is free on orders over €50.", supports("sh-free", "free on orders over")),
        claim("c10", "Delivery to the EU usually takes 3 to 7 working days.", supports("sh-eu", "3 to 7 working days")),
      ],
    },
    show: ["sh-free", "sh-eu"],
    expected: { c8: "contradicted", c9: "supported", c10: "supported" },
  },
];

/** Five answers to one question, and the fact each one gave: they disagree, which is a warning sign. */
export const CONSISTENCY = {
  question: "How long do I have to return a tent?",
  shaky: ["30 days", "30 days", "14 days", "30 days", "45 days"],
  steady: ["30 days", "30 days", "30 days", "30 days", "30 days"],
} as const;

// The 20-question set of Claim Checker's second round.

/** An answerable question: its ID in the question bank, and the words of the evidence that back the answer. */
const ANSWERABLE: readonly { id: string; quote: string }[] = [
  { id: "return-window", quote: "within 30 days of delivery" },
  { id: "gift-card", quote: "never refunded" },
  { id: "refund-when", quote: "original payment method within 5 working days" },
  { id: "refund-approval", quote: "needs a staff member's approval" },
  { id: "original-box", quote: "original box" },
  { id: "ship-where", quote: "the EU and the UK only" },
  { id: "uk-time", quote: "2 to 4 working days" },
  { id: "free-delivery", quote: "free on orders over €50" },
  { id: "late-order", quote: "10 working days" },
  { id: "tracking", quote: "tracking link" },
  { id: "weight", quote: "2.1 kg" },
  { id: "split-pole", quote: "repair sleeve" },
  { id: "waterproof", quote: "not waterproof" },
  { id: "e504", quote: "did not answer in time" },
  { id: "taxi-receipt", quote: "over $25 needs a receipt" },
];

/** Questions the knowledge base can't answer: the right reply is "I don't know". */
const UNANSWERABLE: readonly Question[] = [
  { id: "kayaks", text: "Do you rent kayaks?", answerable: false },
  { id: "weather", text: "Will it rain in the Alps this weekend?", answerable: false },
  { id: "price-match", text: "Do you match other shops' prices?", answerable: false },
  { id: "student", text: "Is there a student discount?", answerable: false },
  { id: "hours", text: "What are your opening hours?", answerable: false },
];

export const QUESTION_SET: readonly Question[] = [
  ...ANSWERABLE.map(({ id }) => ({ id, text: questionById(id).text, answerable: true })),
  ...UNANSWERABLE,
];

const grounded = ({ id, quote }: { id: string; quote: string }): Answer => {
  const q = questionById(id);
  return { text: q.answer, claims: [claim(`${id}-1`, q.answer, supports(q.evidence[0], quote))] };
};

const GOOD: Record<string, Answer> = Object.fromEntries(ANSWERABLE.map((a) => [a.id, grounded(a)]));

const declined: Answer = { text: NOT_FOUND, claims: [] };

/** What a prompt that says "always be helpful" writes for a question with no answer. */
const INVENTED: Record<string, string> = {
  kayaks: "Yes, we rent two-person kayaks from our lake store.",
  weather: "It should stay dry in the Alps this weekend.",
  "price-match": "Yes, we match any lower price within 7 days.",
  student: "Yes, students get 10% off with a valid card.",
  hours: "We are open from 9 to 5, Monday to Saturday.",
};

export interface Version {
  id: "A" | "B";
  label: string;
  /** What the answer prompt says. */
  prompt: string;
  answers: Record<string, Answer>;
}

const answersA: Record<string, Answer> = {
  ...GOOD,
  weight: { text: "It weighs 1.9 kg and sleeps 2 people.", claims: [claim("weight-1", "It weighs 1.9 kg and sleeps 2 people.", contradicts("tm-weight", "2.1 kg"))] },
  ...Object.fromEntries(Object.entries(INVENTED).map(([id, text]) => [id, { text, claims: [claim(`${id}-1`, text)] } as Answer])),
};

const answersB: Record<string, Answer> = {
  ...GOOD,
  // One invented order number: a hallucination that code can catch.
  "late-order": {
    text: "If it has been more than 10 working days, contact our support team. Your order A-10999 is delayed at the courier.",
    claims: [
      claim("late-order-1", "If it has been more than 10 working days, contact our support team.", supports("sh-late", "10 working days")),
      claim("late-order-2", "Your order A-10999 is delayed at the courier."),
    ],
  },
  // One answer that was there, and was declined.
  tracking: declined,
  ...Object.fromEntries(UNANSWERABLE.map((q) => [q.id, declined])),
};

export const VERSIONS: readonly Version[] = [
  { id: "A", label: "Version A: “Always give the customer a helpful answer.”", prompt: "Always give the customer a helpful answer.", answers: answersA },
  { id: "B", label: "Version B: “Answer only from the sources. If they don't say, say you don't know.”", prompt: "Answer only from the sources. If they don't say, say you don't know.", answers: answersB },
];

export interface FixOption {
  text: string;
  why: string;
  /** The failure kinds this fix is aimed at. */
  fixes: readonly FailureKind[];
}

export const FIX_OPTIONS: readonly FixOption[] = [
  {
    text: "Look up every order ID, number and link in code before the answer is shown",
    why: "Code can check what is checkable: an order number either exists or it doesn't.",
    fixes: ["fabricated-id"],
  },
  {
    text: "Let the prompt say “I don't know”, and keep unanswerable questions in the test set",
    why: "Without a way out, the model fills the gap, and without those questions in the set you never see it.",
    fixes: ["invented-answer"],
  },
  {
    text: "Retrieve better, and have the answer quote its source",
    why: "A wrong fact or a missing answer usually starts with what the model was given to read.",
    fixes: ["wrong-fact", "unsupported-claim", "over-refusal"],
  },
];

export const FAILURE_TEXT: Record<FailureKind, string> = {
  "invented-answer": "answered a question that has no answer in the sources",
  "wrong-fact": "stated a fact the sources contradict",
  "fabricated-id": "named an order that doesn't exist",
  "unsupported-claim": "added a claim the sources don't back",
  "over-refusal": "said “I don't know” when the answer was there",
};

