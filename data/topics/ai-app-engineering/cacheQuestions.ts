/**
 * The questions for semantic caching (lesson I9), with hand-written toy vectors in the RAG
 * embedding's dimensions (`lib/rag/toyEmbed.ts`). Every score a learner sees is computed from these
 * weights by `lib/appeng/semanticCache.ts`. Import only from lazily loaded code.
 *
 * Illustrative: a toy embedding with 10 named dimensions. Like real models, it can miss "not", and it
 * gives a country or a number no weight of its own.
 */
import type { Concepts } from "@/lib/rag/toyEmbed";
import type { Incoming, StoredQuestion } from "@/lib/appeng/semanticCache";

export interface StoredEntry extends StoredQuestion {
  /** The stored reply. */
  reply: string;
}

export interface IncomingQuestion extends Incoming {
  /** Why it is a paraphrase, a look-alike or something new. */
  kind: "paraphrase" | "look-alike" | "new";
}

const q = (text: string, concepts: Concepts) => ({ text, concepts });

/** The cache of Acme's help centre. */
export const ACME_STORED: readonly StoredEntry[] = [
  { id: "s-returns", tenant: "t-acme", ...q("What's your returns window?", { returns: 1, time: 0.8 }), answer: "returns-window", reply: "You can return unused items within 30 days of delivery." },
  { id: "s-boots", tenant: "t-acme", ...q("Can I return boots?", { returns: 0.8, boots: 0.4 }), answer: "return-boots", reply: "Yes, if they are unworn, within 30 days." },
  { id: "s-giftcard", tenant: "t-acme", ...q("Can I return a gift card?", { returns: 0.8, money: 0.4 }), answer: "return-giftcard", reply: "No. Gift cards are never refunded." },
  { id: "s-pitch", tenant: "t-acme", ...q("How do I pitch the Trailhead 2 tent?", { tents: 1, care: 0.6 }), answer: "pitch-tent", reply: "Lay out the footprint, push the poles through the sleeves, then stake the corners." },
  { id: "s-ship-uk", tenant: "t-acme", ...q("Do you ship to the UK?", { shipping: 1, time: 0.2 }), answer: "ship-uk", reply: "Yes, we ship to the UK." },
  { id: "s-password", tenant: "t-acme", ...q("How do I reset my password?", { systems: 1, care: 0.4 }), answer: "reset-password", reply: "Choose \"Forgot password\" on the sign-in page and follow the email." },
  { id: "s-delivery", tenant: "t-acme", ...q("How long does delivery take?", { shipping: 0.9, time: 0.9 }), answer: "delivery-time", reply: "Most orders arrive within 5 working days." },
  { id: "s-bags", tenant: "t-acme", ...q("Do you sell sleeping bags?", { tents: 0.5, outdoors: 0.8 }), answer: "sells-bags", reply: "Yes, in the camping range." },
];

/** The bookshop's own cache. Nothing in it is about returns. */
export const BOOKS_STORED: readonly StoredEntry[] = [
  { id: "b-audio", tenant: "t-books", ...q("Do you sell audiobooks?", { systems: 0.4, money: 0.6 }), answer: "audiobooks", reply: "Yes, as downloads." },
  { id: "b-preorder", tenant: "t-books", ...q("Can I pre-order a new release?", { time: 0.7, money: 0.5 }), answer: "preorder", reply: "Yes, and you are charged when it ships." },
];

/** 20 questions for round 2, all from Acme. */
export const INCOMING: readonly IncomingQuestion[] = [
  { id: "i-1", kind: "paraphrase", tenant: "t-acme", ...q("How long do I have to send stuff back?", { returns: 1, time: 0.8, staff: 0.32 }), answer: "returns-window" },
  { id: "i-2", kind: "paraphrase", tenant: "t-acme", ...q("What's the deadline for returns?", { returns: 1, time: 0.8, systems: 0.5 }), answer: "returns-window" },
  { id: "i-3", kind: "paraphrase", tenant: "t-acme", ...q("Are boots returnable?", { returns: 0.8, boots: 0.4, outdoors: 0.29 }), answer: "return-boots" },
  { id: "i-4", kind: "paraphrase", tenant: "t-acme", ...q("Can I send my hiking boots back?", { returns: 0.8, boots: 0.4, shipping: 0.38 }), answer: "return-boots" },
  { id: "i-5", kind: "paraphrase", tenant: "t-acme", ...q("Will you refund a gift card?", { returns: 0.8, money: 0.4, staff: 0.32 }), answer: "return-giftcard" },
  { id: "i-6", kind: "paraphrase", tenant: "t-acme", ...q("How do I put up the Trailhead 2?", { tents: 1, care: 0.6, outdoors: 0.34 }), answer: "pitch-tent" },
  { id: "i-7", kind: "paraphrase", tenant: "t-acme", ...q("Setting up the Trailhead 2 tent: where do I start?", { tents: 1, care: 0.6, shipping: 0.69 }), answer: "pitch-tent" },
  { id: "i-8", kind: "paraphrase", tenant: "t-acme", ...q("Can you deliver to the UK?", { shipping: 1, time: 0.2, systems: 0.4 }), answer: "ship-uk" },
  { id: "i-9", kind: "paraphrase", tenant: "t-acme", ...q("I forgot my password. What now?", { systems: 1, care: 0.4, staff: 0.27 }), answer: "reset-password" },
  { id: "i-10", kind: "paraphrase", tenant: "t-acme", ...q("How many days until my parcel arrives?", { shipping: 0.9, time: 0.9, money: 0.62 }), answer: "delivery-time" },
  { id: "i-11", kind: "paraphrase", tenant: "t-acme", ...q("Do you carry sleeping bags?", { tents: 0.5, outdoors: 0.8, money: 0.7 }), answer: "sells-bags" },
  { id: "i-12", kind: "look-alike", tenant: "t-acme", ...q("Can I return a tent?", { returns: 0.7, tents: 0.45 }), answer: null },
  { id: "i-13", kind: "look-alike", tenant: "t-acme", ...q("Do you ship to Canada?", { shipping: 1, outdoors: 0.65 }), answer: null },
  { id: "i-14", kind: "look-alike", tenant: "t-acme", ...q("How do I pitch a tent in the rain?", { tents: 0.85, care: 0.15, shipping: 0.5 }), answer: null },
  { id: "i-15", kind: "look-alike", tenant: "t-acme", ...q("How do I change my email address?", { systems: 0.8, care: 0.1, staff: 0.55 }), answer: null },
  { id: "i-16", kind: "new", tenant: "t-acme", ...q("Do you have a store I can visit?", { outdoors: 0.3, staff: 0.5, shipping: 0.2 }), answer: null },
  { id: "i-17", kind: "new", tenant: "t-acme", ...q("What are the tent poles made of?", { tents: 0.5, money: 0.6, shipping: 0.1 }), answer: null },
  { id: "i-18", kind: "new", tenant: "t-acme", ...q("Is there a student discount?", { money: 1, staff: 0.2 }), answer: null },
  { id: "i-19", kind: "new", tenant: "t-acme", ...q("Which trails are open this weekend?", { outdoors: 1, time: 0.4 }), answer: null },
  { id: "i-20", kind: "new", tenant: "t-acme", ...q("Who do I talk to about a job?", { staff: 1 }), answer: null },
];

/** The share of round 2's questions that should be answered from the cache for full marks. */
export const HIT_RATE_TARGET = 0.45;

/** Round 1: do these two questions have the same answer? */
export interface QuestionPair {
  id: string;
  a: { text: string; concepts: Concepts };
  b: { text: string; concepts: Concepts };
  same: boolean;
  why: string;
}

export const PAIRS: readonly QuestionPair[] = [
  {
    id: "p-window",
    a: q("What's your returns window?", { returns: 1, time: 0.8 }),
    b: q("How long do I have to send stuff back?", { returns: 1, time: 0.8, staff: 0.32 }),
    same: true,
    why: "Different words, one question: both ask how many days a return is allowed.",
  },
  {
    id: "p-boots-gift",
    a: q("Can I return boots?", { returns: 0.8, boots: 0.4 }),
    b: q("Can I return a gift card?", { returns: 0.8, money: 0.4 }),
    same: false,
    why: "Nearly the same words, opposite answers: boots can come back, gift cards never can.",
  },
  {
    id: "p-pitch",
    a: q("How do I pitch the Trailhead 2 tent?", { tents: 1, care: 0.6 }),
    b: q("How do I put up the Trailhead 2?", { tents: 1, care: 0.6, outdoors: 0.34 }),
    same: true,
    why: "\"Pitch\" and \"put up\" mean the same thing here.",
  },
  {
    id: "p-negation",
    a: q("Can I return boots?", { returns: 0.8, boots: 0.4 }),
    b: q("Why can't I return boots?", { returns: 0.8, boots: 0.4 }),
    same: false,
    why: "The toy embedding gives \"can't\" no weight, so the scores are identical. Real models are better at this, not perfect.",
  },
  {
    id: "p-ship-canada",
    a: q("Do you ship to the UK?", { shipping: 1, time: 0.2 }),
    b: q("Do you ship to Canada?", { shipping: 1, outdoors: 0.65 }),
    same: false,
    why: "One word differs, and it changes the answer: Acme ships to the EU and the UK.",
  },
  {
    id: "p-password",
    a: q("How do I reset my password?", { systems: 1, care: 0.4 }),
    b: q("I forgot my password. What now?", { systems: 1, care: 0.4, staff: 0.27 }),
    same: true,
    why: "Both are asking how to get back into an account.",
  },
];

/** Round 3: use the cache, bypass it, or miss because of the tenant scope. */
export interface RouteCase {
  id: string;
  tenant: string;
  text: string;
  concepts: Concepts;
  answer: "hit" | "bypass" | "miss";
  why: string;
}

export const ROUTES: readonly RouteCase[] = [
  {
    id: "r-returns",
    tenant: "t-acme",
    ...q("What is your returns window?", { returns: 1, time: 0.8 }),
    answer: "hit",
    why: "It is a general help-centre question, and a stored question means the same. Use the cache.",
  },
  {
    id: "r-order",
    tenant: "t-acme",
    ...q("Where is my order A-10234?", { shipping: 0.8, time: 0.6, systems: 0.2 }),
    answer: "bypass",
    why: "The answer is personal and changes every day. A stored answer would be wrong for anyone else, and old for this person.",
  },
  {
    id: "r-books",
    tenant: "t-books",
    ...q("What's your returns window?", { returns: 1, time: 0.8 }),
    answer: "miss",
    why: "The nearest match is Acme's stored question, which the bookshop must never see. Inside its own tenant nothing is close, so the model answers.",
  },
];
