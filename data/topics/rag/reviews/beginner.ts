/** The Beginner review: 10 questions across lessons B1–B5. */
import type { ReviewQuestion } from "@/data/types";

export const BEGINNER_REVIEW: ReviewQuestion[] = [
  {
    id: "not-fine-tuning",
    lesson: "rag-pipeline",
    type: "mcq",
    question: "Your product manual changes every week. Why is RAG a better fit than fine-tuning for answering from it?",
    options: [
      { text: "You update the documents and re-index them, with no new training, and can show sources", why: "Facts stay in documents you can edit and point to." },
      { text: "Fine-tuning is better at facts, but RAG is cheaper to write about", why: "Fine-tuning is unreliable for facts." },
      { text: "RAG teaches the model the manual permanently", why: "Passages are only in that request's prompt." },
    ],
    answer: 0,
  },
  {
    id: "query-steps",
    lesson: "rag-pipeline",
    type: "order",
    question: "Put the steps for one question in order.",
    items: ["Embed the question", "Retrieve the closest chunks", "Put them in the prompt", "The model writes the answer"],
    why: "The question becomes a vector, the closest chunks are found, and the model answers from them.",
  },
  {
    id: "which-stage",
    lesson: "rag-pipeline",
    type: "mcq",
    question:
      "A question about a signed delivery note gets “I couldn't find that”, although the note is in the upload folder as a photo. Which stage failed?",
    options: [
      { text: "Retrieval", why: "Retrieval can only find text that was indexed." },
      { text: "Parsing: the photo was never read, so its text was never chunked or embedded", why: "A scan needs OCR before anything else can happen." },
      { text: "The model", why: "It never saw the note." },
    ],
    answer: 1,
  },
  {
    id: "cut-fact",
    lesson: "chunking",
    type: "mcq",
    question: "A fact is often split across two chunks. Which change helps most?",
    options: [
      { text: "Add overlap, or cut along the document's structure", why: "Either keeps the whole fact inside one chunk." },
      { text: "Make every chunk as large as the whole document", why: "That blurs the embedding and wastes the prompt." },
      { text: "Raise the score threshold", why: "A threshold drops chunks; it doesn't repair a cut sentence." },
    ],
    answer: 0,
  },
  {
    id: "too-big",
    lesson: "chunking",
    type: "true-false",
    question: "A chunk that covers four unrelated topics tends to match a question about one of them less well than a focused chunk.",
    answer: true,
    why: "True. Its vector is a blur of all four, so a chunk about just that topic scores higher.",
  },
  {
    id: "two-models",
    lesson: "embeddings",
    type: "mcq",
    question: "Chunks were embedded with one model and questions with another. What would you expect?",
    options: [
      { text: "Results that look random", why: "The two models' vectors live in different spaces." },
      { text: "Slightly lower scores, but the right order", why: "The order means nothing across spaces." },
      { text: "No difference", why: "Even equal dimensions don't mean the same directions." },
    ],
    answer: 0,
  },
  {
    id: "storage",
    lesson: "embeddings",
    type: "estimate",
    question: "Each vector takes about 6 KB. Roughly how many megabytes do 50,000 chunks take, before any index?",
    answer: 300,
    tolerance: 30,
    min: 50,
    max: 1000,
    why: "6 KB × 50,000 is about 300,000 KB, or about 300 MB.",
  },
  {
    id: "k-and-threshold",
    lesson: "similarity-search",
    type: "mcq",
    question:
      "With k = 2 the scores for one question are 0.81 and 0.80, and for a question nothing answers they are 0.62 and 0.55. Which threshold keeps the first and returns nothing for the second?",
    options: [
      { text: "0.50", why: "Both of the second question's chunks would pass." },
      { text: "0.70", why: "0.81 and 0.80 pass, and 0.62 and 0.55 don't." },
      { text: "0.85", why: "The first question would lose its answer too." },
    ],
    answer: 1,
  },
  {
    id: "old-and-new",
    lesson: "grounding",
    type: "mcq",
    question: "The sources are a current policy saying 30 days and an archived 2024 one saying 14 days. What is the best grounded answer?",
    options: [
      { text: "14 days, because it was retrieved first", why: "Being ranked first doesn't make it current." },
      { text: "30 days, noting that an older page says 14 and is out of date", why: "It uses the current source and explains the difference." },
      { text: "About three weeks", why: "Blending sources invents a rule that exists nowhere." },
    ],
    answer: 1,
  },
  {
    id: "grounding-lines",
    lesson: "grounding",
    type: "mcq",
    question: "Which line does not belong in a grounding instruction?",
    options: [
      { text: "Answer only from the sources below", why: "That is the core of grounding." },
      { text: "Always give an answer, even if you are unsure", why: "It pushes the model to make something up." },
      { text: "Say so when the sources don't contain the answer", why: "This gives the model an honest way out." },
    ],
    answer: 1,
  },
];
