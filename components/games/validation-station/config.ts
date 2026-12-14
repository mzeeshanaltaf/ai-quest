/**
 * Validation Station. The verdicts and error texts all come from `lib/pydanticSim.ts`; only the
 * inputs and the explanations are written here.
 */
import type { PyField, PyModel } from "@/lib/pydanticSim";

export const MODEL: PyModel = {
  name: "Ticket",
  fields: [
    { name: "category", type: { literal: ["billing", "shipping", "returns"] } },
    { name: "priority", type: "int" },
    { name: "order_id", type: "str", required: false },
    { name: "is_gift", type: "bool" },
    { name: "tags", type: "list[str]" },
    { name: "summary", type: "str" },
  ],
};

export interface Arrival {
  id: string;
  raw: string;
  why: string;
}

export const ARRIVALS: Arrival[] = [
  {
    id: "clean",
    raw: '{"category": "shipping", "priority": 2, "order_id": "A-10234", "is_gift": false, "tags": ["late"], "summary": "Parcel is late"}',
    why: "Every value already has its type.",
  },
  {
    id: "quoted-number",
    raw: '{"category": "billing", "priority": "3", "order_id": null, "is_gift": false, "tags": [], "summary": "Charged twice"}',
    why: "Lax mode reads a numeric string as an int. null is fine for an Optional field.",
  },
  {
    id: "capital",
    raw: '{"category": "Billing", "priority": 1, "is_gift": false, "tags": [], "summary": "Wants an invoice"}',
    why: "A Literal matches exactly, capital letters included.",
  },
  {
    id: "yes",
    raw: '{"category": "returns", "priority": 1, "is_gift": "yes", "tags": ["swap"], "summary": "Gift does not fit"}',
    why: "Lax mode accepts a few words for a bool, and \"yes\" is one of them.",
  },
  {
    id: "extra",
    raw: '{"category": "returns", "priority": 1, "is_gift": true, "tags": [], "summary": "Wants to return a stove", "confidence": 0.9}',
    why: "order_id can be left out because it has a default, and an undeclared key is silently dropped.",
  },
  {
    id: "half",
    raw: '{"category": "shipping", "priority": 2.5, "is_gift": false, "tags": [], "summary": "Where is my parcel?"}',
    why: "An int field doesn't round. A fraction is an error.",
  },
  {
    id: "number-summary",
    raw: '{"category": "billing", "priority": 1, "is_gift": false, "tags": [], "summary": 404}',
    why: "Lax mode reads strings as numbers, but it never turns a number into a str.",
  },
  {
    id: "tags-string",
    raw: '{"category": "shipping", "priority": 2, "is_gift": false, "tags": "late, damaged", "summary": "Damaged and late"}',
    why: "A comma-separated string isn't a list, and Pydantic won't split it for you.",
  },
];

export interface Slip {
  id: string;
  story: string;
  /** How the field is declared now, and lets the bad value through. */
  field: PyField;
  bad: string;
  /** A value the field must still accept. */
  good: string;
  options: { field: PyField; why: string }[];
  answer: number;
}

const PRIORITY = { literal: ["low", "medium", "high"] };

export const SLIPS: Slip[] = [
  {
    id: "priority",
    story: "A ticket with priority “URGENT!!!” reached the queue.",
    field: { name: "priority", type: "str" },
    bad: '{"priority": "URGENT!!!"}',
    good: '{"priority": "high"}',
    options: [
      {
        field: { name: "priority", type: "str", description: "low, medium or high" },
        why: "A description tells the model what you want. Pydantic doesn't check it.",
      },
      { field: { name: "priority", type: PRIORITY }, why: "A Literal allows exactly these values and nothing else." },
      { field: { name: "priority", type: "str", required: false }, why: "Optional only adds None. Any string still passes." },
    ],
    answer: 1,
  },
  {
    id: "quantity",
    story: "An order for 2.5 tents went through.",
    field: { name: "quantity", type: "float" },
    bad: '{"quantity": 2.5}',
    good: '{"quantity": 2}',
    options: [
      { field: { name: "quantity", type: "int" }, why: "An int rejects a fraction." },
      { field: { name: "quantity", type: "str" }, why: "It would reject the number 2 as well." },
      { field: { name: "quantity", type: "float", required: false }, why: "Optional only adds None. 2.5 still passes." },
    ],
    answer: 0,
  },
  {
    id: "discount",
    story: "A 500% discount was proposed and accepted.",
    field: { name: "discount_percent", type: "int" },
    bad: '{"discount_percent": 500}',
    good: '{"discount_percent": 10}',
    options: [
      { field: { name: "discount_percent", type: "float" }, why: "500 is a perfectly good float." },
      { field: { name: "discount_percent", type: "int", required: false }, why: "Optional only adds None. 500 still passes." },
      {
        field: { name: "discount_percent", type: "int", constraints: { ge: 0, le: 100 } },
        why: "ge and le set the range. Who may get a discount at all still belongs in your code.",
      },
    ],
    answer: 2,
  },
];
