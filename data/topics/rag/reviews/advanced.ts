/** The Advanced review: 10 questions across lessons A11–A15, two of them spanning the whole topic. */
import type { ReviewQuestion } from "@/data/types";

export const ADVANCED_REVIEW: ReviewQuestion[] = [
  {
    id: "code-search",
    lesson: "hybrid-search",
    type: "mcq",
    question: "Users often paste error codes such as E-311, and vector search returns general pages. What is the most direct fix?",
    options: [
      { text: "Add keyword search and merge the two lists", why: "Keyword search matches the code exactly, and fusion keeps the meaning-based results too." },
      { text: "Raise k until the right page appears", why: "It might, at the cost of a prompt full of noise." },
      { text: "Lower the temperature", why: "That changes the answer's wording, not what is retrieved." },
    ],
    answer: 0,
  },
  {
    id: "rrf-ranks",
    lesson: "hybrid-search",
    type: "mcq",
    question: "Chunk X is ranked 1st by keyword search and not listed by vector search. Chunk Y is 3rd in both. Which does RRF (constant 60) put first?",
    options: [
      { text: "Y", why: "Right. 1/63 + 1/63 is about 0.032, more than 1/61, about 0.016." },
      { text: "X", why: "One first place is worth less than two third places." },
      { text: "They tie", why: "Their sums differ: 1/61 against 2/63." },
    ],
    answer: 0,
  },
  {
    id: "rerank-only",
    lesson: "reranking",
    type: "true-false",
    question: "If the right chunk isn't among the candidates, a better reranker will fix the answer.",
    answer: false,
    why: "False. A reranker only reorders what it is given. Fix retrieval or ingestion first.",
  },
  {
    id: "funnel",
    lesson: "reranking",
    type: "order",
    question: "Put the stages of a two-stage retrieval in order.",
    items: ["Retrieve a generous set of candidates", "Score each against the question", "Keep the best few", "Send them to the model"],
    why: "The first stage goes for recall, the reranker for precision.",
  },
  {
    id: "quote-check",
    lesson: "citations",
    type: "mcq",
    question: "An answer cites source 2 with a quote that only appears in source 3. What catches this without a model?",
    options: [
      { text: "Checking that the quote is in the cited source, word for word", why: "An exact string check finds it at once." },
      { text: "Checking that the ID was sent", why: "Source 2 was sent. The ID is fine, the quote isn't in it." },
      { text: "Nothing can", why: "A quote is exact text, so code can look for it." },
    ],
    answer: 0,
  },
  {
    id: "precision",
    lesson: "retrieval-evaluation",
    type: "estimate",
    question: "Your top 5 holds 2 right chunks. What is precision@5, in percent?",
    answer: 40,
    tolerance: 0,
    min: 0,
    max: 100,
    why: "2 of the 5 results are right: 40%.",
  },
  {
    id: "synthetic",
    lesson: "retrieval-evaluation",
    type: "mcq",
    question: "A model writes your test questions from your chunks, and recall looks excellent. What should worry you?",
    options: [
      { text: "The questions may reuse the chunks' own words, which real users won't", why: "That makes retrieval look easier than it is. Read them, and add real questions." },
      { text: "Recall can't be measured on written questions", why: "It can. The doubt is whether the questions are typical." },
      { text: "There are too many questions", why: "More questions help, if they are like real ones." },
    ],
    answer: 0,
  },
  {
    id: "new-embedding",
    lesson: "retrieval-evaluation",
    type: "true-false",
    question: "After switching embedding models, re-running only the questions that failed before is enough.",
    answer: false,
    why: "False. Every ranking can change, so run the whole set.",
  },
  {
    id: "supplier-contracts",
    lesson: "knowledge-assistant",
    type: "mcq",
    question:
      "Acme adds scanned supplier contracts, which only the buying team may see. Which plan is right?",
    options: [
      {
        text: "OCR them, tag each chunk with the buying team's access group, and filter before the search from the session",
        why: "They can be read, and only the right people's searches ever include them.",
      },
      {
        text: "Embed the scans as images and tell the model to keep them confidential",
        why: "Without text the chunks can't be searched this way, and an instruction is no permission check.",
      },
      {
        text: "Add them to the public index and remove them from results afterwards",
        why: "Removing afterwards starves searches, and one missed case leaks a contract.",
      },
    ],
    answer: 0,
  },
  {
    id: "wrong-answer",
    lesson: "knowledge-assistant",
    type: "mcq",
    question:
      "The assistant says returns take 14 days. The current policy says 30, and an archived 2024 policy says 14. Where is the fix?",
    options: [
      {
        text: "Filter to current documents before the search, using each chunk's status",
        why: "The old chunk then never competes with the current one.",
      },
      { text: "Ask the model to prefer larger numbers", why: "That would be wrong as often as right." },
      { text: "Add more chunks to the prompt", why: "That sends both versions, and the model still has to guess." },
    ],
    answer: 0,
  },
];
