/**
 * Acme Outdoor's knowledge base: the documents every RAG animation, game and review retrieves from
 * (docs/curriculum/rag.md, "The running example"). All of it is fictional. Import it; don't restate
 * it. It is only imported by lazily loaded code, never by the topic manifest.
 *
 * Each sentence has weights over the toy embedding's ten concepts (`lib/rag/toyEmbed.ts`):
 *   returns · shipping · tents · boots · money · systems · staff · outdoors · care · time
 * Codes and numbers (`TR-2P`, `E-504`, `30`) carry no weight. Translations carry the same weights.
 *
 * Token pieces (o200k_base) are generated into `tokenPieces.ts`. After editing any sentence, run
 * `UPDATE_TOKENS=1 npx vitest run data/topics/rag` to rewrite it.
 */
import { ACME } from "@/data/scenarios/acme";
import type { Concepts } from "@/lib/rag/toyEmbed";
import type { Doc, DocMeta, Section, Sentence } from "@/lib/rag/types";
import { TOKEN_LENGTHS } from "./tokenPieces";

function pieces(id: string, text: string): string[] {
  let at = 0;
  return (TOKEN_LENGTHS[id] ?? []).map((length) => text.slice(at, (at += length)));
}

const s = (id: string, text: string, concepts: Concepts): Sentence => ({ id, text, concepts, pieces: pieces(id, text) });

const section = (heading: string, sentences: Sentence[], extra: Partial<Section> = {}): Section => ({
  heading,
  sentences,
  ...extra,
});

const meta = (fields: Omit<DocMeta, "status" | "access" | "language" | "version"> & Partial<DocMeta>): DocMeta => ({
  version: "1",
  status: "current",
  access: "public",
  language: "en",
  ...fields,
});

// Sentences shared by the English and German policy, so the two keep the same weights.
const WINDOW: Concepts = { returns: 1, time: 0.9, shipping: 0.2 };
const UNUSED: Concepts = { returns: 0.8, care: 0.4 };
const APPROVAL: Concepts = { returns: 0.6, money: 0.9, staff: 0.7 };
const GIFT_CARD: Concepts = { returns: 0.6, money: 1 };

const DAYS = ACME.returnWindowDays;
const LIMIT = ACME.refundApprovalLimit;

export const CORPUS: readonly Doc[] = [
  {
    meta: meta({ doc_id: "returns-policy", title: "Returns & refunds policy", format: "web", updated_at: "2026-03-01", version: "2" }),
    titleConcepts: { returns: 1, money: 0.6 },
    sections: [
      section("About returns", [
        s("rp-intro", "Thank you for choosing Acme Outdoor for your camping and hiking gear.", { outdoors: 0.5, returns: 0.6 }),
        s("rp-about", "We want you to be happy with it, so here is how to send an item back and be refunded.", {
          returns: 1,
          money: 0.4,
        }),
      ]),
      section("Return window", [
        s("rp-window", `Returns are accepted within ${DAYS} days of delivery.`, WINDOW),
        s("rp-unused", "It must be unused and in its original box.", UNUSED),
      ]),
      section("How to return", [
        s("rp-start", `Start a return from your account page with your order number, such as ${ACME.orderIdExample}.`, {
          returns: 0.9,
          systems: 0.6,
        }),
        s("rp-label", "Print the return label and drop the parcel at any post point.", { returns: 0.6, shipping: 0.9 }),
      ]),
      section("Refunds", [
        s("rp-refund", "Refunds go back to your original payment method within 5 working days.", { returns: 0.7, money: 1, time: 0.5 }),
        s("rp-approval", `A refund over $${LIMIT} needs a staff member's approval before it is paid.`, APPROVAL),
        s("rp-giftcard", "Gift cards are never refunded.", GIFT_CARD),
      ]),
    ],
  },
  {
    meta: meta({
      doc_id: "returns-policy-2024",
      title: "Returns policy (2024)",
      format: "web",
      updated_at: "2024-02-12",
      status: "archived",
    }),
    titleConcepts: { returns: 1 },
    sections: [
      section("Returns in 2024", [s("old-window", "Returns are accepted within 14 days of delivery.", WINDOW)]),
      section("Condition", [s("old-tags", "Items must still have all their tags attached.", { returns: 0.8, care: 0.4 })]),
      section("Refunds", [s("old-credit", "Refunds are paid as store credit.", { returns: 0.7, money: 1 })]),
    ],
  },
  {
    meta: meta({
      doc_id: "returns-policy-de",
      title: "Rückgabebedingungen",
      format: "web",
      updated_at: "2026-03-01",
      version: "2",
      language: "de",
    }),
    titleConcepts: { returns: 1, money: 0.6 },
    sections: [
      section("Rückgabefrist", [
        s("de-window", `Rücksendungen sind innerhalb von ${DAYS} Tagen nach der Lieferung möglich.`, WINDOW),
        s("de-unused", "Der Artikel muss unbenutzt und in der Originalverpackung sein.", UNUSED),
      ]),
      section("Erstattungen", [
        s("de-approval", `Erstattungen über ${LIMIT} US-Dollar muss unser Team vorher genehmigen.`, APPROVAL),
        s("de-giftcard", "Geschenkkarten werden nicht erstattet.", GIFT_CARD),
      ]),
    ],
  },
  {
    meta: meta({ doc_id: "shipping-policy", title: "Shipping & delivery", format: "web", updated_at: "2026-09-15" }),
    titleConcepts: { shipping: 1 },
    sections: [
      section("Where we ship", [
        s("sh-where", `We ship to ${ACME.shipsTo.join(" and ")} only.`, { shipping: 1 }),
        s("sh-pobox", "We cannot deliver to PO boxes.", { shipping: 1, systems: 0.2 }),
      ]),
      section("Delivery times", [
        s("sh-uk", "Delivery to the UK usually takes 2 to 4 working days.", { shipping: 1, time: 0.9 }),
        s("sh-eu", "Delivery to the EU usually takes 3 to 7 working days.", { shipping: 1, time: 0.9 }),
      ]),
      section("Tracking", [
        s("sh-track", "We email a tracking link as soon as your parcel leaves our warehouse.", { shipping: 1, systems: 0.5 }),
        s("sh-late", "If your parcel has not arrived after 10 working days, contact our support team.", {
          shipping: 1,
          time: 0.6,
          staff: 0.4,
        }),
      ]),
      section("Charges", [s("sh-free", "Standard delivery is free on orders over €50.", { shipping: 0.8, money: 0.9 })]),
    ],
  },
  {
    meta: meta({ doc_id: "trailhead-2-manual", title: "Trailhead 2 tent manual", format: "pdf", pages: 3, updated_at: "2025-05-20" }),
    titleConcepts: { tents: 1, care: 0.5 },
    sections: [
      section(
        "Setting up",
        [
          s("tm-footprint", "Lay the groundsheet on flat ground and peg down the four corners.", { tents: 1, care: 0.5, outdoors: 0.4 }),
          s("tm-poles", "Slide the two long poles through the sleeves until they cross.", { tents: 1, care: 0.6 }),
          s("tm-inner", "Clip the inner tent to the poles, then pull the outer sheet over the top.", { tents: 1, care: 0.5 }),
          s("tm-guys", "Tighten the guy lines before you sleep, especially in strong wind.", { tents: 0.8, care: 0.4, outdoors: 0.7 }),
        ],
        { page: 1 },
      ),
      section(
        "Replacing a pole",
        [
          s("tm-split", "If a pole section splits, slide the repair sleeve over the break and tape both ends.", { tents: 0.7, care: 1 }),
          s("tm-order", "Order a replacement pole set with part code TR-2P.", { tents: 0.8, care: 0.7, money: 0.3 }),
          s("tm-bent", "Never force a bent pole straight, because it will crack.", { tents: 0.7, care: 0.9 }),
        ],
        { page: 2 },
      ),
      section(
        "Specifications",
        [
          s("tm-weight", "Weight: 2.1 kg", { tents: 1, outdoors: 0.4, shipping: 0.2 }),
          s("tm-packed", "Packed length: 48 cm", { tents: 1, outdoors: 0.4, shipping: 0.2 }),
          s("tm-sleeps", "Sleeps: 2 people", { tents: 1, outdoors: 0.4 }),
          s("tm-code", "Pole set part code: TR-2P", { tents: 1, care: 0.3, outdoors: 0.2 }),
        ],
        { page: 3, table: true },
      ),
    ],
  },
  {
    meta: meta({ doc_id: "ridgeline-boots-care", title: "Ridgeline boots care guide", format: "pdf", pages: 2, updated_at: "2025-09-02" }),
    titleConcepts: { boots: 1, care: 0.7 },
    sections: [
      section(
        "Before your first walk",
        [
          s("bc-water", "Ridgeline boots are water-resistant, but not waterproof.", { boots: 1, outdoors: 0.5 }),
          s("bc-walkin", "Walk them in on short trips before a long hike.", { boots: 0.9, outdoors: 0.8, time: 0.4 }),
        ],
        { page: 1 },
      ),
      section(
        "Cleaning",
        [
          s("bc-brush", "Brush off mud after each trip and wipe the leather with a damp cloth.", { boots: 0.8, care: 1, outdoors: 0.3 }),
          s("bc-dry", "Let them dry at room temperature, never next to a fire or heater.", { boots: 0.8, care: 0.9 }),
        ],
        { page: 1 },
      ),
      section("Protecting", [s("bc-wax", "Apply a wax treatment every few weeks to help them shed water.", { boots: 0.8, care: 0.9, time: 0.3, outdoors: 0.3 })], {
        page: 2,
      }),
      section("On the trail", [s("bc-route", "Plan your return route to the trailhead before you set off.", { outdoors: 1, time: 0.3 })], {
        page: 2,
      }),
    ],
  },
  {
    meta: meta({ doc_id: "checkout-runbook", title: "Checkout error runbook", format: "wiki", updated_at: "2026-11-04", access: "staff" }),
    titleConcepts: { systems: 1 },
    sections: [
      section("General checkout problems", [
        s("rb-step", "If a customer cannot finish checkout, ask which step fails and what message they see.", {
          systems: 1,
          staff: 0.4,
          money: 0.3,
        }),
        s("rb-refresh", "Ask them to refresh the page or try a different browser.", { systems: 1 }),
      ]),
      section("E-504: payment timeout", [
        s("rb-504", "Error E-504 means the payment provider did not answer in time.", { systems: 0.9, money: 0.8, time: 0.4 }),
        s("rb-wait", "Ask the customer to wait two minutes before trying again, so they are not charged twice.", {
          systems: 0.6,
          money: 0.9,
          time: 0.5,
        }),
        s("rb-status", "If E-504 keeps appearing, check the payment provider's status page.", { systems: 1, money: 0.5 }),
      ]),
      section("E-311: address check", [
        s("rb-311", "Error E-311 means the delivery address failed the address check.", { systems: 0.9, shipping: 0.8 }),
        s("rb-postcode", "Ask the customer to correct the postcode and submit the order again.", { systems: 0.7, shipping: 0.8 }),
      ]),
    ],
  },
  {
    meta: meta({ doc_id: "expense-policy", title: "Staff expense policy", format: "pdf", pages: 2, updated_at: "2026-01-10", access: "staff" }),
    titleConcepts: { staff: 1, money: 1 },
    sections: [
      section(
        "Travel and meals",
        [
          s("ex-travel", "Staff can claim travel and meals for work trips that a manager has agreed in advance.", {
            staff: 1,
            money: 0.7,
            outdoors: 0.2,
          }),
          s("ex-meals", "Meals are paid back up to $40 a day while travelling, and train tickets must be booked at standard class.", {
            staff: 0.8,
            money: 1,
            time: 0.2,
          }),
        ],
        { page: 1 },
      ),
      section(
        "Receipts and claims",
        [
          s("ex-receipt", "Any claim over $25 needs a receipt, and claims without one are not paid.", { money: 1, staff: 0.7 }),
          s("ex-send", `Send claims through the finance system within ${DAYS} days of the trip.`, {
            money: 0.7,
            staff: 0.6,
            systems: 0.6,
            time: 0.8,
          }),
        ],
        { page: 2 },
      ),
      section("Company cards", [s("ex-card", "Company cards are for buyers only, and personal spending on them is not allowed.", { staff: 1, money: 0.6 })], {
        page: 2,
      }),
      section(
        "Equipment",
        [
          s("ex-borrow", "Staff may borrow demonstration tents and boots for trade shows, and must return them clean and dry.", {
            staff: 0.9,
            tents: 0.6,
            boots: 0.6,
            returns: 0.3,
            care: 0.4,
          }),
        ],
        { page: 2 },
      ),
    ],
  },
  {
    meta: meta({ doc_id: "pay-bands", title: "Pay bands 2026", format: "spreadsheet", updated_at: "2026-04-01", access: "managers" }),
    titleConcepts: { staff: 1, money: 1 },
    sections: [
      section(
        "Pay bands",
        [
          s("pb-a", "Band A, shop and warehouse staff: €24,000 to €29,000 a year.", { staff: 1, money: 1 }),
          s("pb-b", "Band B, support and operations: €30,000 to €38,000 a year.", { staff: 1, money: 1 }),
          s("pb-c", "Band C, buyers and developers: €40,000 to €55,000 a year.", { staff: 1, money: 1 }),
        ],
        { table: true },
      ),
      section("Review", [s("pb-review", "Pay is reviewed every April, and managers approve any change.", { staff: 1, money: 0.8, time: 0.7 })]),
    ],
  },
  {
    meta: meta({ doc_id: "delivery-note-scan", title: "Delivery note (scan)", format: "image", updated_at: "2026-12-03", access: "staff" }),
    titleConcepts: { shipping: 1 },
    needsOcr: true,
    sections: [
      section("Delivery note", [
        s("dn-order", "Delivery note for 0rder A-10877: one Trailhead 2 tent and one pair of Ridgeline boots.", {
          shipping: 1,
          tents: 0.5,
          boots: 0.5,
        }),
        s("dn-damage", "Received on 3 December with one corner of the tent box damaged.", {
          shipping: 0.8,
          tents: 0.6,
          time: 0.4,
          returns: 0.2,
        }),
        s("dn-missing", "Driver noted one pole bag missing.", { shipping: 0.7, tents: 0.7 }),
      ]),
    ],
  },
];

export const docById = (id: string): Doc => {
  const doc = CORPUS.find((d) => d.meta.doc_id === id);
  if (!doc) throw new Error(`No document "${id}"`);
  return doc;
};

export const pickDocs = (...ids: string[]): Doc[] => ids.map(docById);

/** The public, current, English help pages: what a customer's search should see. */
export const HELP_PAGES: readonly Doc[] = CORPUS.filter(
  (d) => d.meta.access === "public" && d.meta.status === "current" && d.meta.language === "en",
);

/** The documents ingestion can read. Without OCR a scan has no text, so it never gets indexed. */
export const readable = (docs: readonly Doc[], { ocr = false } = {}): Doc[] => docs.filter((d) => ocr || !d.needsOcr);

export const SENTENCES: readonly Sentence[] = CORPUS.flatMap((d) => d.sections.flatMap((sec) => sec.sentences));

export const sentenceById = (id: string): Sentence => {
  const sentence = SENTENCES.find((x) => x.id === id);
  if (!sentence) throw new Error(`No sentence "${id}"`);
  return sentence;
};
