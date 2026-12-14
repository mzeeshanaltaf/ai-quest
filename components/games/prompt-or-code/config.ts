/** Prompt or Code?: ten requirements for the Acme assistant, sorted by who should handle them. */
import { ACME } from "@/data/topics/prompt-engineering/scenario";
import type { SortBin, SortCard } from "../kit/sorting";

export type Owner = "prompt" | "code" | "both";

export const BINS: SortBin<Owner>[] = [
  { id: "prompt", label: "Prompt", hint: "The model" },
  { id: "code", label: "Code", hint: "Business logic" },
  { id: "both", label: "Model extracts, code decides", hint: "A fact from the message, then a rule" },
];

export const CARDS: SortCard<Owner>[] = [
  { id: "tone", text: "Reply in a warm, short tone", bin: "prompt", why: "Wording is what a model is good at, and a slip costs little." },
  {
    id: "handover",
    text: `Refunds over $${ACME.refundApprovalLimit} need a human`,
    bin: "both",
    why: "The model reads the amount from the message. An if statement compares it with the limit.",
  },
  {
    id: "credit",
    text: "Work out store credit for 17 unused days of a rental",
    bin: "code",
    why: "A calculation. Code gets it right every time.",
  },
  {
    id: "own-orders",
    text: "Only show customers their own orders",
    bin: "code",
    why: "Access to data is checked by code. A model can be talked into anything.",
  },
  {
    id: "which-order",
    text: "Work out which order the customer means",
    bin: "both",
    why: "The model reads “the tent from last month”. Code checks that the order exists and is theirs.",
  },
  { id: "summary", text: "Summarise the chat for the human agent", bin: "prompt", why: "Language work, read by a person." },
  { id: "language", text: "Answer in the customer's language", bin: "prompt", why: "The model can follow the language it reads." },
  {
    id: "giftcard",
    text: "No refunds on gift cards",
    bin: "both",
    why: "The model says what the customer wants refunded. Code looks at the product type and refuses.",
  },
  { id: "vat", text: "Add VAT for the customer's country", bin: "code", why: "Tax rates live in your data, and the sum must be exact." },
  {
    id: "angry",
    text: "Spot an angry customer and offer a human",
    bin: "both",
    why: "The model judges the mood. Code decides what an angry mood leads to.",
  },
];
