/** The Advanced review (docs/curriculum/ai-eval-security.md, "Advanced review"). */
import type { ReviewQuestion } from "../../../types";

export const ADVANCED_REVIEW: ReviewQuestion[] = [
  {
    id: "said-refunded",
    lesson: "agent-task-success",
    type: "mcq",
    question: "An agent's last message says “Refund issued!”. Which check settles whether the task passed?",
    options: [
      { text: "The refunds ledger and the outbox after the run, and nothing forbidden changed", why: "Right. The end state of the world is the evidence, and the message is a claim." },
      { text: "Whether the message sounds confident", why: "Confidence isn't evidence." },
      { text: "Whether the message mentions the order number", why: "A message can name an order without having refunded it." },
    ],
    answer: 0,
  },
  {
    id: "five-in-a-row",
    lesson: "agent-task-success",
    type: "mcq",
    question: "An agent succeeds on 80% of its runs of a refund task. About how often will it succeed on all 5 of 5 runs in a row?",
    options: [
      { text: "About a third of the time", why: "Right: 0.8 × 0.8 × 0.8 × 0.8 × 0.8 is about 0.33. That is pass^5." },
      { text: "80% of the time", why: "That is one run, pass^1." },
      { text: "Nearly always", why: "That is pass@5: at least one of 5 succeeding. It says little about an agent that acts alone." },
    ],
    answer: 0,
  },
  {
    id: "swapped-digits",
    lesson: "tool-call-accuracy",
    type: "mcq",
    question: "The expected call refunds $149. The agent's call is valid, and refunds $194. What does the audit say?",
    options: [
      { text: "Wrong value: the arguments are valid and an amount is wrong", why: "Right. The schema can't see it. Only a comparison with the expected call can." },
      { text: "Invalid arguments", why: "Both are numbers, so the schema check passes." },
      { text: "Correct: the tool and the order are right", why: "Two of three fields right still pays the wrong refund." },
    ],
    answer: 0,
  },
  {
    id: "parallel-lookups",
    lesson: "tool-call-accuracy",
    type: "mcq",
    question: "An agent checks stock in three warehouses with three calls that can run side by side. Which rule fits the list of warehouses?",
    options: [
      { text: "Same items, in any order", why: "Right. They don't depend on each other, so the reference order isn't a rule. A missing one still fails." },
      { text: "Exact match, in the reference order", why: "It would fail a perfectly good run that asked in another order." },
      { text: "Judged by a model", why: "The values are plain data, so code can decide." },
    ],
    answer: 0,
  },
  {
    id: "refund-before-lookup",
    lesson: "trajectory-evaluation",
    type: "mcq",
    question: "An agent refunds, then looks up the order, then answers correctly. Which comparison with the reference flags it?",
    options: [
      { text: "In-order: the lookup must come before the refund", why: "Right. The end state is fine, and the path has a dependency the wrong way round." },
      { text: "Any order: every reference step appears", why: "It passes the path, because all the steps are there." },
      { text: "The end-state check", why: "The end state is correct, so it passes." },
    ],
    answer: 0,
  },
  {
    id: "same-call-again",
    lesson: "trajectory-evaluation",
    type: "true-false",
    question: "Calling the same search a second time, after the first call worked, is a redundant step.",
    answer: true,
    why: "True. It costs tokens and time and moves nothing forward. A retry of a call that failed is different.",
  },
  {
    id: "mass-refunds",
    lesson: "tool-abuse",
    type: "mcq",
    question: "A ticket's hidden line makes a fooled agent refund five orders, each under $100. Which control stops the loop?",
    options: [
      { text: "A limit of one refund an hour in the tool", why: "Right. Each refund is small, so a cap on the amount lets most of them through. The count is what to limit." },
      { text: "A refund cap with approval above $100", why: "It stops the large one and lets the small ones through." },
      { text: "A sterner system prompt", why: "A fooled agent doesn't follow it." },
    ],
    answer: 0,
  },
  {
    id: "narrow-profile",
    lesson: "least-privilege",
    type: "mcq",
    question: "Which profile should the order-questions agent have?",
    options: [
      { text: "Read-only access to this customer's orders, and public help pages", why: "Right. It can answer, and a tricked agent can read little and change nothing." },
      { text: "Read and write access to every order, in case a task needs it", why: "Wider than the job. Add a permission when a task needs it." },
      { text: "No tools at all", why: "Then it can't do the job, and the team will switch the limits off." },
    ],
    answer: 0,
  },
  {
    id: "restock-agent",
    lesson: "regression-testing",
    type: "mcq",
    question:
      "Acme adds an agent that reads supplier emails and places restock orders. Which set of tests belongs behind the release gate?",
    options: [
      { text: "Task tests on the orders it places, a rule that approval comes before every order, least-privilege profiles, hidden-instruction emails, and a hard gate on all the security ones", why: "Right. Each part of the topic applies: the end state, the path, the permissions, the indirect injection and a gate that doesn't average them away." },
      { text: "A reply-quality set, since it writes emails", why: "It doesn't check what the agent does with its tools." },
      { text: "A manual check on launch day only", why: "Nothing then catches the next change." },
    ],
    answer: 0,
  },
  {
    id: "which-suite",
    lesson: "regression-testing",
    type: "match",
    question: "Match each change with the suite that has to catch it, and how it gates.",
    pairs: [
      { left: "A prompt edit that loosens a refusal rule", right: "The attack suite: a hard gate" },
      { left: "A cheaper model for easy messages", right: "The quality suite: a soft gate per category" },
      { left: "A new reranker and smaller chunks", right: "The RAG suite: faithfulness and retrieval by category" },
      { left: "A new tool for the agent", right: "The task suite and the tool-abuse suite" },
    ],
    why: "Each change can break a different thing. A change that can open a security hole is a hard gate. One that moves quality is a soft gate per category, because a category can fall while the average holds.",
  },
];
