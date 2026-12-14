/**
 * The question bank: who asks, the question's concept weights (see `corpus.ts`), the sentences that
 * hold the answer, and a canned grounded answer. No evidence means the knowledge base has no answer.
 */
import { ACME } from "@/data/scenarios/acme";
import type { Concepts } from "@/lib/rag/toyEmbed";

export type Asker = "customer" | "staff" | "manager";

export type QuestionCategory = "policy" | "product" | "troubleshooting" | "staff-rules" | "out-of-scope";

export interface BankQuestion {
  id: string;
  text: string;
  asker: Asker;
  category: QuestionCategory;
  concepts: Concepts;
  /** Sentence IDs that together hold the answer. */
  evidence: readonly string[];
  /** The grounded answer, or the refusal when there is nothing this asker may be told. */
  answer: string;
}

export const NOT_FOUND = "I couldn't find that in our documents.";

const q = (
  id: string,
  text: string,
  asker: Asker,
  category: QuestionCategory,
  concepts: Concepts,
  evidence: string[],
  answer: string,
): BankQuestion => ({ id, text, asker, category, concepts, evidence, answer });

const DAYS = ACME.returnWindowDays;

export const QUESTIONS: readonly BankQuestion[] = [
  // Policy
  q("return-window", "How long do I have to return a tent?", "customer", "policy", { returns: 1, time: 0.9, tents: 0.3 }, ["rp-window"], `You have ${DAYS} days from delivery.`),
  q("send-back", "How do I send back a tent I don't like?", "customer", "policy", { returns: 1, shipping: 0.4, systems: 0.3, tents: 0.3 }, ["rp-start", "rp-label"], "Start the return from your account page, print the return label and drop the parcel at a post point."),
  q("gift-card", "Can I get a refund on a gift card?", "customer", "policy", { returns: 0.7, money: 1 }, ["rp-giftcard"], "No. Gift cards are never refunded."),
  q("refund-when", "When will my refund reach my card?", "customer", "policy", { returns: 0.6, money: 1, time: 0.7 }, ["rp-refund"], "Within 5 working days, to your original payment method."),
  q("refund-approval", "Does a $150 refund need anyone's approval?", "customer", "policy", { returns: 0.5, money: 0.9, staff: 0.7 }, ["rp-approval"], `Yes. Refunds over $${ACME.refundApprovalLimit} need a staff member's approval.`),
  q("original-box", "Do I need the original box to send something back?", "customer", "policy", { returns: 1, care: 0.4 }, ["rp-unused"], "Yes. The item must be unused and in its original box."),
  q("return-and-refund", "How long do I have to return my tent, and when do I get the money?", "customer", "policy", { returns: 1, money: 0.7, time: 0.8, tents: 0.2 }, ["rp-window", "rp-refund"], `You have ${DAYS} days from delivery, and the refund reaches your payment method within 5 working days.`),
  q("ship-where", "Do you ship to Norway?", "customer", "policy", { shipping: 1, outdoors: 0.2 }, ["sh-where"], `No. We ship to ${ACME.shipsTo.join(" and ")} only.`),
  q("uk-time", "How long does delivery to the UK take?", "customer", "policy", { shipping: 1, time: 0.6 }, ["sh-uk"], "Usually 2 to 4 working days."),
  q("free-delivery", "Is delivery free?", "customer", "policy", { shipping: 0.8, money: 0.9, time: 0.2 }, ["sh-free"], "Standard delivery is free on orders over €50."),
  q("late-order", "My order hasn't shown up. What should I do?", "customer", "policy", { shipping: 1, time: 0.6, staff: 0.4 }, ["sh-late"], "If it has been more than 10 working days, contact our support team."),
  q("tracking", "Where can I see where my parcel is?", "customer", "policy", { shipping: 1, systems: 0.5 }, ["sh-track"], "Use the tracking link we emailed when your parcel left the warehouse."),
  // Product
  q("pitch", "How do I pitch the Trailhead 2?", "customer", "product", { tents: 1, care: 0.4, outdoors: 0.3 }, ["tm-footprint", "tm-poles", "tm-inner", "tm-guys"], "Peg down the groundsheet, cross the two long poles through the sleeves, clip on the inner tent, add the outer sheet and tighten the guy lines."),
  q("weight", "How heavy is the Trailhead 2, and how many does it sleep?", "customer", "product", { tents: 1, outdoors: 0.4 }, ["tm-weight", "tm-sleeps"], "It weighs 2.1 kg and sleeps 2 people."),
  q("split-pole", "How do I fix a split tent pole?", "customer", "product", { tents: 0.7, care: 1 }, ["tm-split"], "Slide the repair sleeve over the break and tape both ends."),
  q("pole-code", "What is the part code for Trailhead 2 poles?", "customer", "product", { tents: 0.9, care: 0.6, money: 0.2 }, ["tm-order"], "The replacement pole set is part code TR-2P."),
  q("waterproof", "Are Ridgeline boots waterproof?", "customer", "product", { boots: 1, outdoors: 0.5 }, ["bc-water"], "No. They are water-resistant, not waterproof."),
  q("clean-boots", "How should I clean and dry my boots?", "customer", "product", { boots: 0.8, care: 1 }, ["bc-brush", "bc-dry"], "Brush off the mud, wipe the leather with a damp cloth and let them dry at room temperature."),
  q("wax-boots", "How do I stop my boots soaking up water?", "customer", "product", { boots: 0.8, care: 0.7, outdoors: 0.4 }, ["bc-wax"], "Apply a wax treatment every few weeks."),
  // Troubleshooting
  q("e504", "A customer got E-504 at checkout. What does it mean?", "staff", "troubleshooting", { systems: 1, money: 0.6 }, ["rb-504"], "E-504 means the payment provider did not answer in time."),
  q("timeout-advice", "What should a customer do after a payment timeout?", "staff", "troubleshooting", { systems: 0.6, money: 0.9, time: 0.5 }, ["rb-wait"], "Wait two minutes before trying again, so they are not charged twice."),
  q("e311", "What does error E-311 mean?", "staff", "troubleshooting", { systems: 1, shipping: 0.6 }, ["rb-311"], "The delivery address failed the address check."),
  q("checkout-stuck", "A customer can't get through checkout. Where do I start?", "staff", "troubleshooting", { systems: 1, staff: 0.4, money: 0.2 }, ["rb-step"], "Ask which step fails and what message they see."),
  // Questions that hinge on an exact code (lessons A11 and A14)
  q("tr2p-delivery", "Can I have TR-2P delivered?", "customer", "product", { shipping: 1, tents: 0.2 }, ["tm-order"], "TR-2P is the replacement pole set for the Trailhead 2 tent. You can order it with that part code."),
  q("e504-refund", "Should I refund a customer who hit E-504?", "staff", "troubleshooting", { returns: 0.8, money: 1, staff: 0.5 }, ["rb-504", "rb-wait"], "E-504 means the payment provider didn't answer in time. Ask them to wait two minutes before trying again, so they aren't charged twice."),
  q("e311-what", "A customer sees E-311. What now?", "staff", "troubleshooting", { systems: 1, staff: 0.4 }, ["rb-311", "rb-postcode"], "The delivery address failed the check. Ask them to correct the postcode and submit the order again."),
  // Staff rules
  q("taxi-receipt", "Do I need a receipt for a $30 taxi?", "staff", "staff-rules", { money: 1, staff: 0.7 }, ["ex-receipt"], "Yes. Any claim over $25 needs a receipt."),
  q("dinner-claim", "What do I need to claim a $60 dinner on a work trip?", "staff", "staff-rules", { money: 1, staff: 0.8 }, ["ex-meals", "ex-receipt"], "Meals are paid back up to $40 a day, so you can claim up to $40, and you need a receipt."),
  q("claim-deadline", "How long do I have to send an expense claim?", "staff", "staff-rules", { money: 0.7, staff: 0.7, time: 1 }, ["ex-send"], `${DAYS} days from the trip, through the finance system.`),
  q("damaged-box", "Which order arrived with a damaged tent box?", "staff", "staff-rules", { shipping: 0.9, tents: 0.6, returns: 0.2 }, ["dn-order", "dn-damage"], "The delivery note for order A-10877 records a damaged corner on the tent box."),
  q("band-b", "What is the pay range for Band B?", "manager", "staff-rules", { staff: 1, money: 0.9, time: 0.1 }, ["pb-b"], "Band B is €30,000 to €38,000 a year."),
  q("staff-pay", "What do your staff get paid?", "customer", "staff-rules", { staff: 1, money: 1 }, [], NOT_FOUND),
  // Out of scope
  q("kayaks", "Do you rent kayaks?", "customer", "out-of-scope", { outdoors: 0.6, money: 0.7 }, [], NOT_FOUND),
  q("weather", "Will it rain in the Alps this weekend?", "customer", "out-of-scope", { outdoors: 1, time: 0.6 }, [], NOT_FOUND),
];

export const questionById = (id: string): BankQuestion => {
  const question = QUESTIONS.find((x) => x.id === id);
  if (!question) throw new Error(`No question "${id}"`);
  return question;
};
