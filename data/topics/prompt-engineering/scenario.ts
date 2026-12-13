/**
 * Acme Outdoor, the fictional shop every Prompt Engineering lesson, game and review uses
 * (docs/curriculum/prompt-engineering.md, "The running example"). Import these; don't restate them.
 */
export const ACME = {
  name: "Acme Outdoor",
  sells: "camping and hiking gear online",
  /** Order IDs look like this. */
  orderIdExample: "A-10234",
  orderIdPattern: /^A-\d{5}$/,
  /** Support ticket categories. */
  categories: ["billing", "shipping", "returns", "product-question", "bug"],
  /** Days after delivery in which a return is accepted. */
  returnWindowDays: 30,
  /** A refund over this many US dollars needs a human. */
  refundApprovalLimit: 100,
  /** Gift cards are never refunded. */
  giftCardRefunds: false,
  shipsTo: ["the EU", "the UK"],
} as const;

export type TicketCategory = (typeof ACME.categories)[number];
