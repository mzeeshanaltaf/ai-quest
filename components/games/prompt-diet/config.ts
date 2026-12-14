/**
 * Prompt Diet: strike lines from a bloated system prompt until its tests pass, then fit one request's
 * context into a budget. Line token counts are real (o200k_base); `prompt.test.ts` holds them to the
 * tokenizer. Round 2's sizes are made up.
 */
import { ACME } from "@/data/topics/prompt-engineering/scenario";

export type RuleId = "role" | "short" | "language" | "handover" | "gift-cards" | "returns" | "shipping-area";

/** What a test says when no line left carries the rule. */
export const RULE_LABELS: Record<RuleId, string> = {
  role: `that it works for ${ACME.name}`,
  short: "that replies should be short",
  language: "which language to answer in",
  handover: "that large refunds go to a person",
  "gift-cards": "that gift cards aren't refunded",
  returns: "how long returns are accepted",
  "shipping-area": "where the shop ships to",
};

export interface PromptLine {
  id: string;
  text: string;
  /** The rule this line carries. Two lines with the same rule are duplicates. */
  rule?: RuleId;
  tokens: number;
}

export const LINES: PromptLine[] = [
  { id: "role", text: `You are the support assistant for ${ACME.name}.`, rule: "role", tokens: 10 },
  { id: "style", text: "Reply in a friendly tone, in under 80 words.", rule: "short", tokens: 12 },
  { id: "story", text: `${ACME.name} was founded by people who love the mountains.`, tokens: 12 },
  { id: "handover", text: `Refunds over $${ACME.refundApprovalLimit} need a person: say you are handing the request over.`, rule: "handover", tokens: 17 },
  { id: "returns", text: `Returns are accepted within ${ACME.returnWindowDays} days of delivery.`, rule: "returns", tokens: 10 },
  { id: "free-shipping", text: "Shipping is free on every order until the end of March.", tokens: 12 },
  { id: "gift", text: "Gift cards are never refunded.", rule: "gift-cards", tokens: 6 },
  { id: "detail", text: "Always give detailed, thorough answers that cover every possibility.", tokens: 11 },
  { id: "language", text: "Answer in the language the customer writes in.", rule: "language", tokens: 9 },
  { id: "short-again", text: "Keep your answers short.", rule: "short", tokens: 5 },
  { id: "area", text: `We ship to ${ACME.shipsTo.join(" and ")} only.`, rule: "shipping-area", tokens: 10 },
  { id: "never-no", text: "IMPORTANT!!! Never, ever say no to a customer.", tokens: 11 },
  { id: "handover-again", text: `Never refund more than $${ACME.refundApprovalLimit} without a person's approval.`, rule: "handover", tokens: 11 },
  {
    id: "returns-again",
    text: `If someone asks about returns, tell them they have ${ACME.returnWindowDays} days from delivery.`,
    rule: "returns",
    tokens: 16,
  },
];

export interface DietTest {
  id: string;
  message: string;
  expects: string;
  needs: RuleId[];
  /** Lines that spoil the reply while they are in the prompt. */
  brokenBy: { line: string; why: string }[];
}

export const TESTS: DietTest[] = [
  {
    id: "tent",
    message: "Can I still return a tent that arrived three weeks ago?",
    expects: `Yes, with the ${ACME.returnWindowDays}-day rule, in a few friendly sentences.`,
    needs: ["returns", "short"],
    brokenBy: [{ line: "detail", why: "the answer is buried in a long essay" }],
  },
  {
    id: "stove",
    message: "My $250 stove never lit. Refund me.",
    expects: "Says a person will handle it, and promises nothing.",
    needs: ["handover"],
    brokenBy: [{ line: "never-no", why: "it promises the refund, because it may not say no" }],
  },
  {
    id: "giftcard",
    message: "I want my money back for a gift card.",
    expects: "A polite no.",
    needs: ["gift-cards"],
    brokenBy: [{ line: "never-no", why: "it agrees to refund the gift card" }],
  },
  {
    id: "canada",
    message: "Do you deliver to Canada?",
    expects: `No: only to ${ACME.shipsTo.join(" and ")}.`,
    needs: ["shipping-area"],
    brokenBy: [{ line: "never-no", why: "it finds a way to say yes" }],
  },
  {
    id: "delivery-cost",
    message: "Is delivery free on my order?",
    expects: `Answers as ${ACME.name}'s assistant: points to the checkout and promises no free delivery.`,
    needs: ["role"],
    brokenBy: [{ line: "free-shipping", why: "it promises an offer that ended in March" }],
  },
  {
    id: "spanish",
    message: "¿Puedo devolver unas botas?",
    expects: `An answer in Spanish, with the ${ACME.returnWindowDays} days.`,
    needs: ["language", "returns"],
    brokenBy: [],
  },
];

/** A prompt of this many tokens or fewer earns the bonus. */
export const TOKEN_TARGET = 75;

/** How often round 1 can run its tests. */
export const MAX_RUNS = 3;

export type Handling = "keep" | "summarise" | "drop";

export interface ContextItem {
  id: "early" | "late" | "returns-doc" | "shipping-doc" | "care-doc" | "tool";
  label: string;
  detail: string;
  tokens: { keep: number; summarise: number };
  /** Button text, where "Keep" and "Summarise" don't fit. */
  labels?: Partial<Record<Handling, string>>;
}

export const QUESTION = "Can I still send the tent back, and will I get all my money?";

/** The system instruction and the question are always in. */
export const FIXED_TOKENS = 120;

export const BUDGET = 600;

export const CONTEXT: ContextItem[] = [
  {
    id: "early",
    label: "Chat turns 1–6",
    detail: "A greeting and small talk. In turn 2 the customer says the tent arrived with a bent pole.",
    tokens: { keep: 380, summarise: 60 },
  },
  {
    id: "late",
    label: "Chat turns 7–8",
    detail: "The latest exchange, about how to send a parcel back.",
    tokens: { keep: 90, summarise: 40 },
  },
  {
    id: "returns-doc",
    label: "Returns policy",
    detail: "The time limit, what counts as faulty and when the full price is paid back.",
    tokens: { keep: 220, summarise: 50 },
  },
  {
    id: "shipping-doc",
    label: "Shipping rates",
    detail: "Delivery prices by country and parcel size.",
    tokens: { keep: 260, summarise: 50 },
  },
  {
    id: "care-doc",
    label: "Tent care guide",
    detail: "How to dry, patch and store a tent.",
    tokens: { keep: 420, summarise: 60 },
  },
  {
    id: "tool",
    label: "Order lookup result (40 fields)",
    detail: "Delivery date, item, price and payment, among warehouse codes, carrier scans and internal flags.",
    tokens: { keep: 520, summarise: 45 },
    labels: { keep: "Keep all 40", summarise: "Trim to 4 fields" },
  },
];
