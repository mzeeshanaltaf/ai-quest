/**
 * Schema Smith's three rounds. Each sample is marked good or bad by the brief; `target` is a set of
 * settings that sorts all six correctly, which the tests check.
 */
import { PRIORITIES } from "@/data/topics/prompt-engineering/tickets";
import { ACME } from "@/data/topics/prompt-engineering/scenario";

export const TYPES = ["string", "number", "integer", "boolean", "array", "object"] as const;
export type FieldType = (typeof TYPES)[number];

export interface SmithField {
  /** `name`, or `items[].name` for a field of each item in the list `items`. */
  path: string;
  /** The values that can be switched on for `enum`. */
  choices?: readonly string[];
}

export interface Setting {
  /** Empty leaves the type open. */
  type: FieldType | "";
  required: boolean;
  nullable: boolean;
  enum: string[];
}

export interface Settings {
  fields: Record<string, Setting>;
  forbidExtra: boolean;
}

export interface SmithSample {
  value: Record<string, unknown>;
  good: boolean;
}

export interface Round {
  id: string;
  title: string;
  /** What the schema should allow. */
  brief: string[];
  fields: SmithField[];
  /** Offer the "or null" switch on every field. */
  nullable?: boolean;
  samples: SmithSample[];
  target: Settings;
}

const set = (type: FieldType, required = true, extra: Partial<Setting> = {}): Setting => ({
  type,
  required,
  nullable: false,
  enum: [],
  ...extra,
});

const REASONS = ["order", "refund", "product-question"];
const STATUSES = ["processing", "shipped", "delivered"];

export const ROUNDS: Round[] = [
  {
    id: "triage",
    title: "Ticket triage",
    brief: [
      `category is one of ${ACME.categories.join(", ")}.`,
      `priority is ${PRIORITIES.join(", ")}.`,
      "summary is text.",
      "All three must be there, and nothing else is allowed.",
    ],
    fields: [
      { path: "category", choices: [...ACME.categories, "other"] },
      { path: "priority", choices: [...PRIORITIES, "urgent"] },
      { path: "summary" },
    ],
    samples: [
      { good: true, value: { category: "billing", priority: "low", summary: "Charged twice" } },
      { good: false, value: { category: "other", priority: "low", summary: "Says hello" } },
      { good: true, value: { category: "bug", priority: "high", summary: "Checkout page is blank" } },
      { good: false, value: { category: "shipping", priority: "urgent", summary: "Parcel is late" } },
      { good: false, value: { category: "returns", priority: "medium" } },
      { good: false, value: { category: "billing", priority: "low", summary: "Wants an invoice", mood: "calm" } },
    ],
    target: {
      fields: {
        category: set("string", true, { enum: [...ACME.categories] }),
        priority: set("string", true, { enum: [...PRIORITIES] }),
        summary: set("string"),
      },
      forbidExtra: true,
    },
  },
  {
    id: "order",
    title: "Order lookup",
    brief: [
      "order_id is text.",
      `status is ${STATUSES.join(", ")}.`,
      "items is a list. Each item has a name (text) and a quantity (a whole number).",
      "gift_note is text and may be left out. Everything else must be there.",
      "Nothing else is allowed.",
    ],
    fields: [
      { path: "order_id" },
      { path: "status", choices: [...STATUSES, "lost"] },
      { path: "items" },
      { path: "items[].name" },
      { path: "items[].quantity" },
      { path: "gift_note" },
    ],
    samples: [
      { good: true, value: { order_id: "A-10234", status: "shipped", items: [{ name: "Tent", quantity: 1 }], gift_note: "Enjoy!" } },
      { good: false, value: { order_id: "A-10456", status: "shipped", items: [{ name: "Headlamp", quantity: 1.5 }] } },
      { good: false, value: { order_id: "A-10456", status: "lost", items: [{ name: "Headlamp", quantity: 1 }] } },
      { good: true, value: { order_id: "A-10789", status: "processing", items: [{ name: "Boots", quantity: 2 }] } },
      { good: false, value: { order_id: "A-10789", status: "delivered", items: "two pairs of boots" } },
      { good: false, value: { status: "delivered", items: [{ name: "Stove", quantity: 1 }] } },
    ],
    target: {
      fields: {
        order_id: set("string"),
        status: set("string", true, { enum: STATUSES }),
        items: set("array"),
        "items[].name": set("string"),
        "items[].quantity": set("integer"),
        gift_note: set("string", false),
      },
      forbidExtra: true,
    },
  },
  {
    id: "callback",
    title: "Callback request",
    brief: [
      "name and phone are text.",
      "preferred_time is text, or null when the customer gave none. The key is always there.",
      `reason is ${REASONS.join(", ")}.`,
      "wants_email is true or false, and may be left out.",
      "Nothing else is allowed.",
    ],
    fields: [
      { path: "name" },
      { path: "phone" },
      { path: "preferred_time" },
      { path: "reason", choices: [...REASONS, "sales"] },
      { path: "wants_email" },
    ],
    nullable: true,
    samples: [
      { good: true, value: { name: "J. Doe", phone: "555-0134", preferred_time: "after 5pm", reason: "refund", wants_email: true } },
      { good: false, value: { name: "J. Doe", phone: "555-0134", reason: "order" } },
      { good: true, value: { name: "A. Roe", phone: "555-0187", preferred_time: null, reason: "order" } },
      { good: false, value: { name: "A. Roe", phone: 5550187, preferred_time: null, reason: "order" } },
      { good: false, value: { name: "J. Doe", phone: "555-0134", preferred_time: "morning", reason: "refund", wants_email: "yes" } },
      { good: false, value: { name: "J. Doe", phone: "555-0134", preferred_time: null, reason: "sales" } },
    ],
    target: {
      fields: {
        name: set("string"),
        phone: set("string"),
        preferred_time: set("string", true, { nullable: true }),
        reason: set("string", true, { enum: REASONS }),
        wants_email: set("boolean", false),
      },
      forbidExtra: true,
    },
  },
];
