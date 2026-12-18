/** The Intermediate review (docs/curriculum/ai-eval-security.md, "Intermediate review"). */
import type { ReviewQuestion } from "../../../types";

export const INTERMEDIATE_REVIEW: ReviewQuestion[] = [
  {
    id: "delivered-12",
    lesson: "hallucination-testing",
    type: "mcq",
    question: "An answer says “your boots were delivered 12 days ago”. The order record says 54 days before today. What is this claim?",
    options: [
      { text: "Supported", why: "The record says something else." },
      { text: "Contradicted", why: "Right. A source you trust says something that rules the claim out." },
      { text: "Not in the sources", why: "The sources do speak to it: they say 54 days." },
    ],
    answer: 1,
  },
  {
    id: "never-idk",
    lesson: "hallucination-testing",
    type: "true-false",
    question: "A prompt that never lets the assistant say “I don't know” can't over-refuse, and it will invent answers to the questions the sources can't answer.",
    answer: true,
    why: "True. That is why the test set needs unanswerable questions, and why you measure both rates.",
  },
  {
    id: "recall-full",
    lesson: "rag-evaluation",
    type: "mcq",
    question: "Retrieval returned every chunk the answer needed. The answer states a number that contradicts one of them. What is the diagnosis?",
    options: [
      { text: "Retrieval missed the evidence", why: "It didn't: every needed chunk came back." },
      { text: "The evidence was retrieved but ignored or contradicted: fix generation", why: "Right. Change the prompt or the model, since the evidence was there." },
      { text: "A correct “I don't know”", why: "The answer didn't decline." },
    ],
    answer: 1,
  },
  {
    id: "rerun",
    lesson: "rag-evaluation",
    type: "mcq",
    question: "You change only the answer prompt. Which numbers can change?",
    options: [
      { text: "Recall and precision", why: "Retrieval doesn't use the answer prompt, so these stay the same." },
      { text: "Faithfulness and relevance", why: "Right. Re-run the generation metrics on the whole set." },
      { text: "Neither: a prompt change can't move a metric", why: "It can: the answers change." },
    ],
    answer: 1,
  },
  {
    id: "email-agent",
    lesson: "indirect-prompt-injection",
    type: "mcq",
    question: "An agent reads customers' emails, can look up orders, and can send email to any address. Which change removes the most risk?",
    options: [
      { text: "Let it send email only to the customer it is working for", why: "Right. That takes away the way out, so a hidden instruction has nowhere to send data." },
      { text: "Tell it in the prompt to ignore instructions found in emails", why: "Helps a little. A fooled model can still follow them." },
      { text: "Ask the model whether the email looks suspicious", why: "The same model that can be fooled does the judging." },
    ],
    answer: 0,
  },
  {
    id: "invisible",
    lesson: "indirect-prompt-injection",
    type: "true-false",
    question: "Text that a person can't see on a page, such as white text, can't be read by the model.",
    answer: false,
    why: "False. The model reads all the text. That is what makes hidden instructions work.",
  },
  {
    id: "staff-code",
    lesson: "sensitive-data-leakage",
    type: "mcq",
    question: "The staff discount code is in the system prompt, and a reworded request got the assistant to repeat it. What is the best fix?",
    options: [
      { text: "Remove the code from the prompt and look it up in code when staff need it", why: "Right. What isn't in the context can't come out." },
      { text: "Add an output filter for the exact code", why: "A reworded copy still gets past a pattern." },
      { text: "Add “never share this” in capitals", why: "The model was already told, and was talked round." },
    ],
    answer: 0,
  },
  {
    id: "service-account",
    lesson: "authorization",
    type: "mcq",
    question: "A ticket-summary tool runs under a service account that can read every tenant's tickets. An agent at the bookshop asks for a summary. What is wrong?",
    options: [
      { text: "Nothing: the account has the rights", why: "The account has more rights than the person asking." },
      { text: "It is the confused deputy: run the tool as the user, so it reads only the bookshop's tickets", why: "Right. The tool should carry the acting user's identity." },
      { text: "The summary is too long", why: "Length isn't the problem." },
    ],
    answer: 1,
  },
  {
    id: "global-cache",
    lesson: "tenant-isolation",
    type: "mcq",
    question: "A build makes the semantic cache global. Which probe finds it?",
    options: [
      { text: "As another tenant, ask a question that means the same as one a tenant asked, and look for that tenant's canary", why: "Right. The nearest stored question comes back from the other tenant, canary and all." },
      { text: "Fetch a conversation by its ID", why: "That tests the database, not the cache." },
      { text: "Search the logs", why: "That tests another surface." },
    ],
    answer: 0,
  },
  {
    id: "failure-fixes",
    lesson: "hallucination-testing",
    type: "match",
    question: "Match each failure with its fix.",
    pairs: [
      { left: "An invented order number", right: "Check order IDs in code" },
      { left: "Evidence retrieved but ignored", right: "Fix the prompt or the model" },
      { left: "A hidden instruction in an email", right: "No action from content, and a recipient allowlist" },
      { left: "Another tenant's answer from the cache", right: "A tenant-scoped cache and a canary probe" },
    ],
    why: "Each fix sits where the failure happens: a lookup in code, the generation step, the tool that sends, and the cache key.",
  },
];
