/** The Beginner review: 10 questions across lessons B1–B4. */
import type { ReviewQuestion } from "@/data/types";

export const BEGINNER_REVIEW: ReviewQuestion[] = [
  {
    id: "gap-filling",
    lesson: "user-prompts",
    type: "mcq",
    question: "A prompt says only “Write an announcement”. What will the model most likely do?",
    options: [
      { text: "Refuse until you give more detail", why: "Models rarely refuse a vague request." },
      { text: "Write a generic one, guessing the audience, length and subject", why: "What you leave out gets the most likely, most generic filling." },
      { text: "Look up your company's last announcement", why: "It has no access to it unless you send it." },
    ],
    answer: 1,
  },
  {
    id: "say-what-to-do",
    lesson: "user-prompts",
    type: "mcq",
    question: "Which instruction is likely to work best?",
    options: [
      { text: "No jargon, no long words, no waffle.", why: "It lists what to avoid and leaves the target open." },
      { text: "Don't be bad at explaining.", why: "It says nothing concrete." },
      { text: "Explain it in everyday words, in 3 sentences, to someone new to coding.", why: "It says what to do, how long and for whom." },
    ],
    answer: 2,
  },
  {
    id: "request-parts",
    lesson: "user-prompts",
    type: "order",
    question: "Put these steps for improving a prompt in order.",
    items: [
      "Write a first draft that states the task",
      "Run it and read the reply",
      "Change one thing that was missing",
      "Compare the new reply with the old one",
    ],
    why: "Draft, read, change one thing, compare. One change at a time shows what helped.",
  },
  {
    id: "system-line",
    lesson: "system-instructions",
    type: "mcq",
    question: "Which line goes in the system prompt?",
    options: [
      { text: "My zip is stuck. What can I do?", why: "One customer's request." },
      { text: "If you are not sure, say so and offer to pass it to a person.", why: "A standing rule for every turn." },
      { text: "Here is the tracking page I see: …", why: "Material for one request." },
    ],
    answer: 1,
  },
  {
    id: "role-knowledge",
    lesson: "system-instructions",
    type: "true-false",
    question: "Telling a model “You are Acme's warehouse manager” gives it knowledge of Acme's stock.",
    answer: false,
    why: "A role shapes tone and scope. Stock levels have to be supplied as data.",
  },
  {
    id: "hard-rule",
    lesson: "system-instructions",
    type: "mcq",
    question: "Refunds over $100 need a person. Where should that rule be enforced?",
    options: [
      { text: "In your code, with the system instruction also telling the model", why: "The prompt guides the reply. Code makes the rule certain." },
      { text: "Only in the system instruction, in capital letters", why: "A model can be talked out of an instruction." },
      { text: "Only in the user message", why: "The user could simply remove or argue with it." },
    ],
    answer: 0,
  },
  {
    id: "shot-bias",
    lesson: "few-shot-prompting",
    type: "mcq",
    question:
      "A mood tagger has four examples, three of them “angry”. A politely worded complaint that is only mildly annoyed arrives. What is the risk?",
    options: [
      { text: "The reply is cut off", why: "Example balance has nothing to do with length limits." },
      { text: "It gets tagged “angry”, pulled towards the majority", why: "Lopsided examples drag borderline inputs their way." },
      { text: "It gets no tag at all, because “annoyed” isn't common", why: "It will almost always answer with something." },
    ],
    answer: 1,
  },
  {
    id: "consistent-format",
    lesson: "few-shot-prompting",
    type: "true-false",
    question: "Examples that write their answers in different styles can lead to output your code can't parse.",
    answer: true,
    why: "The model copies the style along with the content. Write every example's answer the same way.",
  },
  {
    id: "to-template",
    lesson: "prompt-templates",
    type: "order",
    question: "Put the steps to turn a hand-written prompt into a template in order.",
    items: [
      "Find the parts that change between requests",
      "Replace them with named placeholders",
      "Fill the placeholders from your request data",
      "Check nothing is left unfilled before sending",
    ],
    why: "Spot what varies, name the slots, fill them, then check.",
  },
  {
    id: "cache-order",
    lesson: "prompt-templates",
    type: "mcq",
    question: "To benefit from prompt caching, where should the fixed instructions go?",
    options: [
      { text: "At the end, after the user's text", why: "Then each prompt starts differently, and the start is what gets reused." },
      { text: "At the start, before anything that changes", why: "Providers reuse a start that is exactly the same." },
      { text: "It makes no difference", why: "Caching depends on the beginning matching." },
    ],
    answer: 1,
  },
];
