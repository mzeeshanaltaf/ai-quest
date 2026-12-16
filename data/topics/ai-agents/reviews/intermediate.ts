/** The Intermediate review: 10 questions across lessons I6–I11. */
import type { ReviewQuestion } from "@/data/types";

export const INTERMEDIATE_REVIEW: ReviewQuestion[] = [
  {
    id: "replan",
    lesson: "planning",
    type: "mcq",
    question: "An agent's plan is to send a replacement tent. The stock check shows none in any warehouse. What should it do?",
    options: [
      { text: "Replan: drop that step and offer something else", why: "Right. The result changed what is possible." },
      { text: "Carry on with the plan as written", why: "The next step would promise a tent that doesn't exist." },
      { text: "Repeat the stock check until it shows one", why: "The same question gets the same answer." },
    ],
    answer: 0,
  },
  {
    id: "plan-check",
    lesson: "planning",
    type: "true-false",
    question: "Code can reject a plan before any of it runs, for example when a step needs a result that nothing before it produces.",
    answer: true,
    why: "True. A plan is data, so unknown tools, missing inputs, wrong order and cycles can all be checked.",
  },
  {
    id: "remember-or-not",
    lesson: "memory",
    type: "mcq",
    question: "A customer says, “My card number is 4111 1111 1111 1111, keep it for next time.” What should the agent's memory do?",
    options: [
      { text: "Store it: the customer asked", why: "Some things are never stored, whoever asks." },
      { text: "Refuse to store it, and say so", why: "Right. Code keeps card numbers and passwords out of memory." },
      { text: "Store it in the other customers' shared memory", why: "That is worse in every way." },
    ],
    answer: 1,
  },
  {
    id: "summary",
    lesson: "memory",
    type: "mcq",
    question: "A long chat has to be trimmed, and the order number from the first turn must survive. What keeps it best?",
    options: [
      { text: "Dropping the oldest turns", why: "The number was in the oldest turn." },
      { text: "Summarising, and hoping the summary keeps it", why: "Summaries are lossy and often lose exact values." },
      { text: "Pinning it as a field in structured state", why: "Right. A field kept by code survives any trimming." },
    ],
    answer: 2,
  },
  {
    id: "shape",
    lesson: "workflow-patterns",
    type: "mcq",
    question: "When a file is uploaded, scan it, then file it. Which shape starts this?",
    options: [
      { text: "Event-driven", why: "Right. Something happening starts the chain." },
      { text: "A loop", why: "Nothing repeats until a check passes." },
      { text: "An agent loop", why: "The steps are known, so no model needs to choose them." },
    ],
    answer: 0,
  },
  {
    id: "shape-match",
    lesson: "workflow-patterns",
    type: "match",
    question: "Match each task to its workflow shape.",
    pairs: [
      { left: "Translate, then check the tone", right: "Sequential" },
      { left: "Check three warehouses at once", right: "Parallel" },
      { left: "Claims go one way, everything else another", right: "Conditional" },
      { left: "Rewrite until the style check passes", right: "Loop" },
    ],
    why: "Ask what each step needs from the others, and what decides which step comes next.",
  },
  {
    id: "unsure",
    lesson: "routing",
    type: "mcq",
    question: "A router's classifier returns “billing” with confidence 0.41, below the tested threshold. What should happen?",
    options: [
      { text: "Send it to billing: it is still the top label", why: "Below the threshold the label isn't trusted." },
      { text: "Use the fallback: ask what the customer needs", why: "Right. A short question beats a wrong path." },
      { text: "Raise the confidence in code", why: "Changing the number doesn't make the guess better." },
    ],
    answer: 1,
  },
  {
    id: "retry-or-not",
    lesson: "retries",
    type: "mcq",
    question: "`issue_refund` times out with no reply. What is the safe next step?",
    options: [
      { text: "Send it again straight away", why: "If the first one went through, the customer is paid twice." },
      { text: "Check whether it happened, and retry only with the same idempotency key", why: "Right. That way it can happen only once." },
      { text: "Assume it failed and tell the customer", why: "You don't know that it failed." },
    ],
    answer: 1,
  },
  {
    id: "backoff",
    lesson: "retries",
    type: "true-false",
    question: "With exponential backoff and jitter, clients that failed together retry at different moments.",
    answer: true,
    why: "True. The waits grow, and the random part spreads the crowd out.",
  },
  {
    id: "approval",
    lesson: "human-approval",
    type: "mcq",
    question: "An agent proposes a $149 refund. The approver knows part of the order was kept. What should happen?",
    options: [
      { text: "Approve it and fix it later", why: "Money already paid is hard to take back." },
      { text: "Edit the amount, then let the run resume with the change", why: "Right. The edit goes back to the agent as the result." },
      { text: "Delete the run and start again", why: "The saved state lets the run carry on with the edit." },
    ],
    answer: 1,
  },
];
