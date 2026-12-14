/**
 * The Advanced review: 10 questions across lessons A9–A12. The two capstone questions pull from all
 * three levels and are tagged `support-assistant`.
 */
import type { ReviewQuestion } from "@/data/types";

export const ADVANCED_REVIEW: ReviewQuestion[] = [
  {
    id: "tool-result",
    lesson: "context-engineering",
    type: "mcq",
    question: "A tool returns an order with 40 fields. The customer only asked when it arrived. What goes into the context?",
    options: [
      { text: "All 40 fields, in case one is useful", why: "The rest costs tokens and buries the date." },
      { text: "The few fields the question needs", why: "Trim tool results to what matters." },
      { text: "Nothing: the model can guess the date", why: "It would invent one." },
    ],
    answer: 1,
  },
  {
    id: "contradiction",
    lesson: "context-engineering",
    type: "mcq",
    question: "A system prompt says “never say no to a customer” and also “refuse gift card refunds”. What is the best fix?",
    options: [
      { text: "Add a third rule saying which one wins", why: "A patch on a patch. The prompt keeps growing." },
      { text: "Remove or rewrite the rule that causes the clash, then test", why: "Fix the cause and check that nothing else broke." },
      { text: "Leave both, since the model will work it out", why: "It will work it out differently on different days." },
    ],
    answer: 1,
  },
  {
    id: "stable-first",
    lesson: "context-engineering",
    type: "true-false",
    question: "Putting the text that never changes at the start of the prompt can help providers cache it.",
    answer: true,
    why: "True. Caching reuses a repeated start, so fixed text goes first and the request last.",
  },
  {
    id: "what-is-a-version",
    lesson: "prompt-versioning",
    type: "mcq",
    question: "Which of these is a new version of your prompt setup?",
    options: [
      { text: "Only a change to the prompt's wording", why: "The wording is one part of it." },
      { text: "The same prompt sent to a different model", why: "The model, settings and schema are part of the version, so this counts." },
      { text: "The same setup answering a different customer", why: "That is just another request." },
    ],
    answer: 1,
  },
  {
    id: "one-category",
    lesson: "prompt-versioning",
    type: "mcq",
    question: "A new version moves from 24/30 to 27/30 overall, but refunds drop from 10/10 to 7/10. What do you do?",
    options: [
      { text: "Don't ship until refunds are fixed", why: "Read the categories: the gain elsewhere doesn't pay for broken refunds." },
      { text: "Ship it, because 27 is more than 24", why: "The total hides the regression." },
      { text: "Remove the refund cases from the test set", why: "The problem would still be there, unseen." },
    ],
    answer: 0,
  },
  {
    id: "release-order",
    lesson: "prompt-versioning",
    type: "order",
    question: "Production goes wrong right after a prompt release. Put the response in order.",
    items: ["Roll back to the last good version", "Add the failing case to the evaluation set", "Fix the prompt and run the set", "Release the fixed version"],
    why: "Stop the harm first, then make sure the same mistake can't ship twice.",
  },
  {
    id: "where-it-lives",
    lesson: "business-logic",
    type: "match",
    question: "Match each requirement to where it belongs.",
    pairs: [
      { left: "Sound warm and brief", right: "The prompt" },
      { left: "Add VAT to the price", right: "Code, on its own" },
      { left: "Refuse gift card refunds", right: "The model extracts, code decides" },
    ],
    why: "Language goes to the model, sums go to code, and rules about a message need both.",
  },
  {
    id: "new-limit",
    lesson: "business-logic",
    type: "mcq",
    question: "The refund limit changes from $100 to $150. With the rule in code and the limit in config, what has to change?",
    options: [
      { text: "The system prompt, and every example that mentions refunds", why: "That is what happens when the rule lives in the prompt." },
      { text: "One config value", why: "The code reads the limit from config, so nothing about the prompt changes." },
      { text: "The model", why: "The model never applied the limit." },
    ],
    answer: 1,
  },
  {
    id: "new-feature",
    lesson: "support-assistant",
    type: "mcq",
    question:
      "You add “change my delivery address”, allowed only before the parcel ships. Which design is best?",
    options: [
      {
        text: "Prompt the model to refuse if the parcel has shipped, and let it update the address",
        why: "The model would be both judging the rule and changing data.",
      },
      {
        text: "The model returns the intent and new address in a schema; code checks ownership and shipping status, then updates",
        why: "The model reads the message, validation checks its shape, and code applies the rule and acts.",
      },
      {
        text: "Ask the customer in the reply whether the parcel has shipped",
        why: "Your own data knows, and a customer can answer anything.",
      },
    ],
    answer: 1,
  },
  {
    id: "new-feature-order",
    lesson: "support-assistant",
    type: "order",
    question: "Put the work of adding that address change in order.",
    items: [
      "Add the intent and address fields to the schema",
      "Write the rule and the update in code",
      "Add address cases to the evaluation set",
      "Run the set on the new version",
      "Release it and watch the logs",
    ],
    why: "Shape first, then the rules, then proof that it works before customers meet it.",
  },
];
