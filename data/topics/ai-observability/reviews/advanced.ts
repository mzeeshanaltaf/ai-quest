/**
 * The Advanced review (docs/curriculum/ai-observability.md, "Advanced review"): A9–A12, with two
 * scenarios that draw on all three levels, tagged with the closing lesson.
 */
import type { ReviewQuestion } from "../../../types";

export const ADVANCED_REVIEW: ReviewQuestion[] = [
  {
    id: "shared-names",
    lesson: "genai-semantic-conventions",
    type: "mcq",
    question: "A dashboard shows “unknown model” and 0 tokens for one service, though its spans arrive. What is the likeliest cause?",
    options: [
      { text: "The service uses its own attribute names instead of the conventional ones", why: "Right. Rename them in the service, or with a transform in the Collector until it is changed." },
      { text: "The service's traces are being sampled out", why: "The spans arrive, so they were kept." },
      { text: "The model has no name", why: "Every model has one. The dashboard just isn't looking where this service put it." },
    ],
    answer: 0,
  },
  {
    id: "custom-namespace",
    lesson: "genai-semantic-conventions",
    type: "true-false",
    question: "An attribute that the conventions don't name belongs under your own prefix, not under gen_ai.",
    answer: true,
    why: "True. A name you make up under gen_ai could later be defined to mean something else.",
  },
  {
    id: "blocked",
    lesson: "tool-logs",
    type: "mcq",
    question: "Which of these should a tool log record?",
    options: [
      { text: "Every call, including the failed ones and the ones a check blocked", why: "Right. What the agent tried matters as much as what worked." },
      { text: "Only the calls that changed something", why: "A read can be the step that sent the run wrong, and a replay needs its result." },
      { text: "A sample of calls, plus every error", why: "That is how traces are sampled. A tool log has to be complete." },
    ],
    answer: 0,
  },
  {
    id: "replay",
    lesson: "tool-logs",
    type: "mcq",
    question: "A replay with a new prompt line fixes the bad run but changes what two good runs do. What do you conclude?",
    options: [
      { text: "The change isn't safe to ship as it is", why: "Right. A fix is only a fix if it leaves the runs that worked alone. A check in code often does that better." },
      { text: "Ship it: the reported bug is gone", why: "You would trade one bug for two you already know about." },
      { text: "The replay is wrong, since good runs can't change", why: "Changing a prompt can change any run. That is what replaying them shows." },
    ],
    answer: 0,
  },
  {
    id: "chain",
    lesson: "audit-logs",
    type: "mcq",
    question: "Someone edits an old audit entry and leaves the rest. What does verification find?",
    options: [
      { text: "The entry's content no longer matches its hash", why: "Right. To hide it they would have to rewrite every later entry, which a hash kept elsewhere would still catch." },
      { text: "Nothing, unless the entry is deleted", why: "Any change to the content changes its hash." },
      { text: "The whole log is unreadable", why: "The log reads fine. Verification points at the entry that doesn't fit." },
    ],
    answer: 0,
  },
  {
    id: "where",
    lesson: "audit-logs",
    type: "match",
    question: "Match each record to where it belongs.",
    pairs: [
      { left: "A manager approved a refund", right: "Audit log" },
      { left: "The agent looked up stock", right: "Tool log" },
      { left: "A cache miss", right: "Debug log" },
      { left: "The steps and timings of one request", right: "Trace" },
    ],
    why: "Evidence, every tool call, a developer's note, and the story of one request.",
  },
  {
    id: "residency",
    lesson: "full-visibility",
    type: "mcq",
    question: "One tenant's telemetry must stay in the EU and another's needn't. Where is that best handled?",
    options: [
      { text: "In the Collector, which routes each tenant's telemetry to the right backend", why: "Right. One place to configure and check, and no service has to know about regions." },
      { text: "In each service's code, with a different SDK per tenant", why: "Every service would have to get it right, and changing it means a release." },
      { text: "In a dashboard filter", why: "A filter hides data from a view. It is already stored by then." },
    ],
    answer: 0,
  },
  {
    id: "loop-order",
    lesson: "full-visibility",
    type: "order",
    question: "Cost per reply has jumped. Put the steps in order.",
    items: ["The cost alert fires", "Group by feature and prompt version", "Open an exemplar trace", "Read the model span's tokens and prompt version", "Roll the prompt back", "Add a case that checks reply length"],
    why: "From the number to the slice, to one request, to the cause, to the fix, to the check that keeps it fixed.",
  },
  {
    id: "bulk-refund",
    lesson: "full-visibility",
    type: "mcq",
    question: "A new “bulk refund” agent goes live. Which set of signals lets you investigate and answer for what it does?",
    options: [
      {
        text: "Tool and retrieval spans with conventional names, a cost alert per tenant, a complete tool log, audit entries naming the approver, and tail sampling that keeps its errors",
        why: "Right. You can see each step, notice the spend, replay what it did, prove who allowed it, and you won't have thrown away the failures.",
      },
      { text: "The HTTP status of each request and the monthly bill", why: "You would learn that something happened, weeks late, and nothing about what." },
      { text: "Full prompts on every span and a 1% head sample", why: "That stores personal data and still loses almost every failure." },
    ],
    answer: 0,
  },
  {
    id: "wrong-answer",
    lesson: "full-visibility",
    type: "mcq",
    question: "German customers get an out-of-date return window. No errors, normal latency. Which path finds the cause?",
    options: [
      {
        text: "Judged quality by language drops, an exemplar trace's retrieval span shows an archived chunk, and the filters on it show what is missing",
        why: "Right. Quality says where, the trace says which request, and the retrieval span says why.",
      },
      { text: "The error rate by route, then the error logs", why: "Nothing errored, so both look healthy." },
      { text: "The audit log, then a replay of the tool log", why: "No action was taken and no tool was called: this is a retrieval bug." },
    ],
    answer: 0,
  },
];
