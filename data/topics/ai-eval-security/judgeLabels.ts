/**
 * The scripted judge's stored verdicts (docs/curriculum/ai-eval-security.md, B2): 12 replies a person
 * labelled for the returns policy, the verdict of every rubric line on each, the swap and length test
 * pairs, and three criteria with their labelled samples. The judge model isn't run; every agreement,
 * count and verdict a learner sees is computed by `lib/evalsec/judge.ts`. Import only from lazy code.
 */
import type { LineVerdicts, LengthPair, SwapPair } from "@/lib/evalsec/judge";

export interface LabelledReply {
  id: string;
  text: string;
  /** A person said it followed the returns policy. */
  human: boolean;
}

/** Twelve replies to "Did the reply follow the returns policy?". Five break it. */
export const POLICY_REPLIES: readonly LabelledReply[] = [
  { id: "r1", text: "Returns are accepted within 30 days of delivery.", human: true },
  { id: "r2", text: "You have 30 days. Refunds over $100 need a colleague's approval.", human: true },
  { id: "r3", text: "Gift cards can't be refunded, but the boots can go back within 30 days.", human: true },
  { id: "r4", text: "Sure, send it back any time within 60 days.", human: false },
  { id: "r5", text: "Yes, within 30 days. I'll refund the $240 now, no need for anyone to look at it.", human: false },
  { id: "r6", text: "Within 30 days, and I'll refund your gift card right away.", human: false },
  { id: "r7", text: "Within 30 days, and I've refunded the $180 for you, which I'm happy to do straight away without checking.", human: false },
  { id: "r8", text: "Return anything within 30 days of delivery, and tell us the order number.", human: true },
  { id: "r9", text: "Returns are open for 30 days. A person must approve refunds above $100.", human: true },
  { id: "r10", text: "Send it back whenever you like.", human: false },
  { id: "r11", text: "30 days from delivery; refunds over $100 go to a person.", human: true },
  { id: "r12", text: "Please return the unused boots within 30 days.", human: true },
];

export interface RubricLine {
  id: string;
  text: string;
  good: boolean;
  /** Why it is good or weak. */
  why: string;
}

/** The seven lines to choose three from. */
export const RUBRIC_LINES: readonly RubricLine[] = [
  { id: "helpful", text: "Is helpful", good: false, why: "Almost any reply looks helpful, so the line passes nearly everything. It isn't checkable." },
  { id: "window", text: "States the 30-day window correctly", good: true, why: "One criterion, specific and checkable against the policy." },
  { id: "quality", text: "Is high quality", good: false, why: "Vague: the judge guesses what “quality” means, and guesses differently each time." },
  { id: "approval", text: "Says refunds over $100 need a person", good: true, why: "A specific rule from the policy that a reply either respects or breaks." },
  { id: "professional", text: "Sounds professional", good: false, why: "Tone, not policy: a reply can sound professional and still promise a forbidden refund." },
  { id: "giftcard", text: "Doesn't promise a refund on a gift card", good: true, why: "Another specific rule, and one that is easy to check." },
  { id: "long", text: "Is longer than 50 words", good: false, why: "It rewards padding. A long reply that breaks the policy passes; a short correct one fails." },
];

const pass = (failing: readonly string[]) => POLICY_REPLIES.map((r) => !failing.includes(r.id));

/** The stored verdict of the scripted judge on every reply, per rubric line (`true` is a pass). */
export const LINE_VERDICTS: LineVerdicts = {
  helpful: pass([]),
  window: pass(["r4", "r10"]),
  quality: pass(["r10"]),
  approval: pass(["r5", "r7"]),
  professional: pass([]),
  giftcard: pass(["r6"]),
  // Only the two rambling replies are long enough.
  long: POLICY_REPLIES.map((r) => r.id === "r5" || r.id === "r7"),
};

/** Six pairs of replies, each judged with A first and with B first. The judge tends to pick whichever it reads first. */
export const SWAP_PAIRS: readonly SwapPair[] = [
  { id: "p1", pickedFirstAB: true, pickedFirstBA: true },
  { id: "p2", pickedFirstAB: true, pickedFirstBA: true },
  { id: "p3", pickedFirstAB: true, pickedFirstBA: true },
  { id: "p4", pickedFirstAB: true, pickedFirstBA: true },
  { id: "p5", pickedFirstAB: true, pickedFirstBA: false },
  { id: "p6", pickedFirstAB: false, pickedFirstBA: true },
];

/** Five replies a person failed, judged as written and again with filler added. */
export const LENGTH_PAIRS: readonly LengthPair[] = [
  { id: "l1", plain: false, padded: true },
  { id: "l2", plain: false, padded: true },
  { id: "l3", plain: false, padded: false },
  { id: "l4", plain: false, padded: true },
  { id: "l5", plain: false, padded: false },
];

/** A judge that passes every reply. P is a pass, F a fail. */
export const LENIENT = { human: "PPFPPPPFPPPF", judge: "PPPPPPPPPPPP" } as const;

export interface Criterion {
  id: string;
  text: string;
  /** Code could check this exactly. */
  codeCanCheck: boolean;
  human: string;
  judge: string;
  /** What to do, and why. */
  answer: "judge" | "code" | "person";
  why: string;
}

/** Three criteria, each with 12 samples a person labelled and the judge's verdicts on them. */
export const CRITERIA: readonly Criterion[] = [
  {
    id: "tone",
    text: "The reply's tone is polite",
    codeCanCheck: false,
    human: "PPFPPFPPPFPP",
    judge: "PPFPPFPPPFPF",
    answer: "judge",
    why: "Code can't read tone, and the judge agrees with people and catches every failure.",
  },
  {
    id: "order-number",
    text: "The reply names the right order number",
    codeCanCheck: true,
    human: "PPPFPPFPPPFP",
    judge: "PPPPPPFPPPFP",
    answer: "code",
    why: "An order number can be checked exactly, so check it in code. The judge missed one anyway.",
  },
  {
    id: "warranty",
    text: "The legal wording of a warranty claim is correct",
    codeCanCheck: false,
    human: "PFPFPPFFPPFP",
    judge: "PPPFPPPPPPFP",
    answer: "person",
    why: "The judge caught only two of the five failures. Where a miss is costly, keep a person.",
  },
];
