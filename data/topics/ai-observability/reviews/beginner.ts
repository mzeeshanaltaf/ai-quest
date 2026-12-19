/** The Beginner review (docs/curriculum/ai-observability.md, "Beginner review"). */
import type { ReviewQuestion } from "../../../types";

export const BEGINNER_REVIEW: ReviewQuestion[] = [
  {
    id: "critical-path",
    lesson: "traces-and-spans",
    type: "mcq",
    question: "A request runs a 3-second stock check beside a branch that searches (1 s) and then calls the model (4 s). Which speed-up shortens the request?",
    options: [
      { text: "Making the model call faster", why: "Right. The search-then-model branch takes 5 s and finishes last, so it is the critical path, and the model call is its biggest span." },
      { text: "Making the stock check faster", why: "It finishes before the other branch. Speeding it up leaves the request waiting just as long." },
      { text: "Either: any span made faster helps", why: "Only spans on the critical path decide the total." },
    ],
    answer: 0,
  },
  {
    id: "self-time",
    lesson: "traces-and-spans",
    type: "true-false",
    question: "A handler span that lasts 6 seconds while its only child, the model call, lasts 2 seconds has 4 seconds of self time.",
    answer: true,
    why: "True. Self time is the span's time not covered by its children: here, four seconds the handler spent on its own work or waiting.",
  },
  {
    id: "propagation",
    lesson: "traces-and-spans",
    type: "mcq",
    question: "The agent service's spans show up as a trace of their own, not under the API's call to it. What's the likely cause?",
    options: [
      { text: "The HTTP call didn't forward the traceparent header", why: "Right. Without it, the agent service can't know the trace ID, so it starts a new trace." },
      { text: "The agent service's clock is wrong", why: "Clock skew moves timestamps; it doesn't split a trace in two." },
      { text: "The agent service is too slow", why: "A slow span is still part of the trace." },
    ],
    answer: 0,
  },
  {
    id: "capture",
    lesson: "llm-tool-call-tracing",
    type: "mcq",
    question: "What should a production LLM span keep of a customer's message?",
    options: [
      { text: "The message with personal data masked, or nothing", why: "Right. Capture on purpose: redacted or off by default, full only for approved, sampled debugging." },
      { text: "The full message, so every bug can be reproduced", why: "Then every trace holds personal data, for as long as traces are kept, readable by everyone who can read traces." },
      { text: "A hash of the message", why: "A hash can't help you debug and adds nothing that an ID wouldn't." },
    ],
    answer: 0,
  },
  {
    id: "tool-span",
    lesson: "llm-tool-call-tracing",
    type: "true-false",
    question: "If a tool call fails, the next LLM span shows what the model did with the error.",
    answer: true,
    why: "True. The failure is on the tool span's status, and the following model call shows whether the model noticed, retried, or answered as if it had worked.",
  },
  {
    id: "retrieval-diagnosis",
    lesson: "retrieval-tracing",
    type: "mcq",
    question: "A retrieval span shows the archived 2024 returns policy at rank 1, with only an access filter applied. The answer quotes its old window. What broke?",
    options: [
      { text: "The filter: there should have been a status filter for current documents", why: "Right. The archived document should never have been a candidate." },
      { text: "The model ignored the evidence", why: "The model used the evidence it was given. The wrong evidence was given to it." },
      { text: "The reranker", why: "The span shows the archived chunk was allowed into the search at all, which is the filter's job." },
    ],
    answer: 0,
  },
  {
    id: "ids-not-text",
    lesson: "retrieval-tracing",
    type: "mcq",
    question: "Why record document versions on a retrieval span?",
    options: [
      { text: "To know exactly what the model read, even after the document changes or the index is rebuilt", why: "Right. The version points to the edition that was searched." },
      { text: "To make the search faster", why: "Recording a version doesn't change the search." },
      { text: "Because the conventions require it", why: "It's a choice in your own namespace, made because investigations need it." },
    ],
    answer: 0,
  },
  {
    id: "structured",
    lesson: "error-request-logs",
    type: "mcq",
    question: "Which log line can you filter by tenant?",
    options: [
      { text: `{"level": "error", "tenant": "t-bikes", "request_id": "req_x7…", "error_type": "rate_limited"}`, why: "Right. Each fact is a field, so a query can match tenant = t-bikes." },
      { text: "ERROR the bike shop's request failed again (rate limit)", why: "The tenant is in a sentence. Only a person can read it out." },
      { text: "Both, with a clever enough search", why: "Searching sentences breaks on every new wording. Fields don't." },
    ],
    answer: 0,
  },
  {
    id: "fingerprint",
    lesson: "error-request-logs",
    type: "true-false",
    question: "Two errors, “timeout for req_a1” and “timeout for req_b2”, should get different fingerprints.",
    answer: false,
    why: "False. A fingerprint takes IDs and numbers out of the message, so the two are one problem with a count of 2.",
  },
  {
    id: "follow-ticket",
    lesson: "error-request-logs",
    type: "order",
    question: "Put the steps of following a support ticket in order.",
    items: ["Take the request ID from the error the customer saw", "Find its log line", "Open the trace from the line's trace ID", "Find the failing span", "Read the span's attributes"],
    why: "The request ID leads to the log, the log to the trace, the trace to the span, and the span's attributes say why.",
  },
];
