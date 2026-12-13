/**
 * The Advanced review: 10 questions across lessons A12–A15. The two capstone scenarios pull from
 * all three levels and are tagged with the capstone lesson.
 */
import type { ReviewQuestion } from "@/data/types";

export const ADVANCED_REVIEW: ReviewQuestion[] = [
  {
    id: "causal-mask",
    lesson: "transformer",
    type: "true-false",
    question: "In a model like GPT, a token can attend to words that come later in the text.",
    answer: false,
    why: "A causal mask hides later tokens, which is why text is generated left to right.",
  },
  {
    id: "pronoun",
    lesson: "transformer",
    type: "mcq",
    question: "How does a Transformer work out what “it” refers to in a sentence?",
    options: [
      { text: "Self-attention gives more weight to the relevant earlier words", why: "The weights mix in information from the words that matter." },
      { text: "It always picks the nearest noun", why: "Attention can reach any distance, and context decides." },
      { text: "A grammar rulebook inside the model", why: "Nothing is hand-written: the behaviour is learned." },
    ],
    answer: 0,
  },
  {
    id: "open-weights",
    lesson: "open-models",
    type: "mcq",
    question: "What does “open weights” mean?",
    options: [
      { text: "The API is free to call", why: "Price is a separate matter." },
      { text: "You can download the model and run it yourself", why: "The learned numbers are available, under a licence." },
      { text: "The training data is public", why: "Often it isn't." },
    ],
    answer: 1,
  },
  {
    id: "quantise",
    lesson: "open-models",
    type: "true-false",
    question: "Quantisation lets a model run on smaller hardware, usually with some loss of quality.",
    answer: true,
    why: "The weights are stored with less precision, so they take less memory.",
  },
  {
    id: "image-tokens",
    lesson: "multimodal",
    type: "true-false",
    question: "Images you send use up context and cost tokens.",
    answer: true,
    why: "The image is turned into tokens or embeddings that the model attends to with your text.",
  },
  {
    id: "call-summary",
    lesson: "multimodal",
    type: "mcq",
    question: "You want a written summary of a recorded phone call. Which input and output do you need?",
    options: [
      { text: "Audio in, text out", why: "Speech goes in; the summary comes back as words." },
      { text: "Text in, audio out", why: "That is the reverse: reading text aloud." },
      { text: "Image in, text out", why: "There is no picture in a phone call." },
    ],
    answer: 0,
  },
  {
    id: "try-smaller",
    lesson: "model-selection",
    type: "mcq",
    question: "A capable model does your task well. What is the sensible next step to cut cost?",
    options: [
      { text: "Switch to the cheapest model straight away", why: "Without a test you won't know what quality you lost." },
      { text: "Test smaller models on an evaluation set", why: "Measure, then switch only if it still passes." },
      { text: "Raise the temperature", why: "That changes variety, not price." },
    ],
    answer: 1,
  },
  {
    id: "match-needs",
    lesson: "model-selection",
    type: "match",
    question: "Match each need to the choice that serves it.",
    pairs: [
      { left: "Data must not leave your servers", right: "A self-hosted open model" },
      { left: "Mostly easy requests, a few hard", right: "Routing between two models" },
      { left: "Read photos of receipts", right: "A model with vision" },
    ],
    why: "Privacy decides where the model runs, mixed difficulty calls for routing, and images need a model that can take them.",
  },
  {
    id: "support-bot",
    lesson: "model-selection",
    type: "mcq",
    question:
      "Capstone: a support bot must answer from 2,000 pages of your product PDFs, and answers must not be invented. Which design fits?",
    options: [
      { text: "Paste all the PDFs into every request and use a high temperature", why: "Slow, costly, possibly over the context window, and a high temperature adds variety you don't want." },
      { text: "Retrieve the relevant pages with embeddings, use a low temperature, and ask for answers only from those pages", why: "This grounds the answer, keeps requests small and limits invention." },
      { text: "Rely on the model's training, since it has probably seen similar products", why: "It doesn't know your documents, so it would guess." },
    ],
    answer: 1,
  },
  {
    id: "build-order",
    lesson: "model-selection",
    type: "order",
    question: "Capstone: a user asks your document bot a question. Order what happens.",
    items: [
      "Your server receives the question",
      "Find the passages whose embeddings are closest to it",
      "Send the question and those passages to the model",
      "Check the finish reason and return the answer",
    ],
    why: "Retrieval comes before the model call, and checking comes before the user sees anything.",
  },
];
