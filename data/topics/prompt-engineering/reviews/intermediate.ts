/** The Intermediate review: 10 questions across lessons I5–I8. */
import type { ReviewQuestion } from "@/data/types";
import { REVIEW_CONVERSION_EXHIBITS, REVIEW_SCHEMA, REVIEW_SCHEMA_EXHIBITS } from "../tickets";

export const INTERMEDIATE_REVIEW: ReviewQuestion[] = [
  {
    id: "why-json",
    lesson: "structured-outputs",
    type: "mcq",
    question: "Why ask a model for JSON when your code reads the answer?",
    options: [
      { text: "JSON answers are always correct", why: "The shape says nothing about whether the values are true." },
      { text: "Code can read named fields instead of guessing from prose", why: "That is the point of a structured output." },
      { text: "JSON always uses fewer tokens", why: "Field names and punctuation cost tokens too." },
    ],
    answer: 1,
  },
  {
    id: "which-guarantees-fields",
    lesson: "structured-outputs",
    type: "mcq",
    question: "Which of these makes the provider hold the reply to your field names?",
    options: [
      { text: "Writing “reply in JSON” in the prompt", why: "A request, with no guarantee." },
      { text: "JSON mode", why: "It promises valid JSON with any fields." },
      { text: "A schema-constrained output", why: "The schema names the fields and their types, within the provider's limits." },
    ],
    answer: 2,
  },
  {
    id: "which-validates",
    lesson: "json-schema",
    type: "mcq",
    question: "Which object validates against this schema?",
    exhibits: REVIEW_SCHEMA_EXHIBITS,
    options: REVIEW_SCHEMA.objects.map((object, i) => ({
      text: JSON.stringify(object),
      why: [
        "“High” isn't in the enum: the match is exact, capitals included.",
        "items must be an array, and this is a string.",
        "Both required keys are there and fit. The extra note is allowed, because nothing forbids it.",
        "priority is required, and it is missing.",
      ][i],
    })),
    answer: 2,
  },
  {
    id: "keyword-catches",
    lesson: "json-schema",
    type: "match",
    question: "Match each bad reply to the rule that catches it.",
    pairs: [
      { left: "A category you have never heard of", right: "enum" },
      { left: "No priority at all", right: "required" },
      { left: "A surprise “mood” key", right: "additionalProperties: false" },
      { left: "A quantity of 0", right: "minimum: 1" },
    ],
    why: "Each keyword guards one kind of mistake: the value, the key that must exist, the key that mustn't, and the range.",
  },
  {
    id: "lax-conversion",
    lesson: "pydantic",
    type: "mcq",
    question: "In the default (lax) mode, what does Order.model_validate_json do with this reply?",
    exhibits: REVIEW_CONVERSION_EXHIBITS,
    options: [
      { text: "Raises a ValidationError, because quantity is a string", why: "That is what strict mode would do." },
      { text: "Returns an Order with quantity as the int 3", why: "Lax mode converts a numeric string to an int." },
      { text: "Returns an Order with quantity as the string \"3\"", why: "The result always has the declared type." },
    ],
    answer: 1,
  },
  {
    id: "strict-mode",
    lesson: "pydantic",
    type: "true-false",
    question: "With strict=True, the string \"3\" is rejected for an int field.",
    answer: true,
    why: "True. Strict mode doesn't convert it, so validation fails.",
  },
  {
    id: "validation-error",
    lesson: "pydantic",
    type: "mcq",
    question: "Two fields of a reply are wrong. What does the ValidationError tell you?",
    options: [
      { text: "Only that the data is invalid", why: "It says much more, which is what makes retries useful." },
      { text: "The first problem, then it stops", why: "Pydantic checks every field and lists each failure." },
      { text: "Every failing field, with a message for each", why: "You can log it, or send it back to the model." },
    ],
    answer: 2,
  },
  {
    id: "over-limit",
    lesson: "output-validation",
    type: "mcq",
    question: "A reply parses, fits the schema and names a real order, but proposes a $250 refund. The shop's limit is $100. What should the pipeline do?",
    options: [
      { text: "Accept it, since it passed the schema", why: "A schema checks shape. The limit is a business rule." },
      { text: "Retry until the amount is under $100", why: "That pressures the model into changing the facts." },
      { text: "Send it to a person", why: "The rule says a person approves refunds over $100, so your code routes it there." },
    ],
    answer: 2,
  },
  {
    id: "html-reply",
    lesson: "output-validation",
    type: "mcq",
    question: "A reply that will be shown on a web page contains a <script> tag. What must never happen?",
    options: [
      { text: "It is logged", why: "Logging it helps you see what is going on." },
      { text: "It is shown as HTML", why: "The script would run in the reader's browser." },
      { text: "A person looks at it", why: "That is a reasonable thing to do with it." },
    ],
    answer: 1,
  },
  {
    id: "repair-loop",
    lesson: "output-validation",
    type: "order",
    question: "Put a repair loop in order.",
    items: ["Validate the reply", "Send the error back with the original request", "Validate the new reply", "If it still fails, fall back to a person"],
    why: "Check, explain what was wrong, check again, and stop after a fixed number of tries.",
  },
];
