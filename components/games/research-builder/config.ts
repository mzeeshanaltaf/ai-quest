/**
 * Build the Research Agent: six design choices, then six questions through the agent they make. What
 * happens to each question is worked out by `lib/agents/research.ts`. Nothing here says which question
 * a choice breaks.
 */
import type { ResearchDesign } from "@/lib/agents/research";

export type StageId = keyof ResearchDesign;

export interface Option {
  id: string;
  text: string;
  /** Why it is the best one, or what it gets wrong. */
  why: string;
}

export interface Stage {
  id: StageId;
  label: string;
  question: string;
  /** The lesson that taught it. */
  lesson: string;
  options: Option[];
}

/** In pipeline order. */
export const STAGES: Stage[] = [
  {
    id: "planner",
    label: "Planner",
    question: "What happens to the question first?",
    lesson: "Planning",
    options: [
      {
        id: "plan",
        text: "Break it into sub-questions, each one something that can be searched",
        why: "Each part gets its own search, in words that can match.",
      },
      { id: "one", text: "No plan: one big search with the whole question", why: "One search can't cover several different things." },
      {
        id: "vague",
        text: "Break it into broad themes, like “the market” and “our side”",
        why: "Themes share few words with any page, so the searches bring back little.",
      },
    ],
  },
  {
    id: "routing",
    label: "Routing",
    question: "Where does each sub-question go?",
    lesson: "Routing",
    options: [
      {
        id: "by-source",
        text: "Market questions to web search, questions about Acme to the RAG agent",
        why: "Each goes to where the answer lives.",
      },
      { id: "web", text: "Everything to web search", why: "The web has never read Acme's support tickets." },
      { id: "rag", text: "Everything to the RAG agent", why: "Acme's documents say nothing about the market." },
    ],
  },
  {
    id: "limits",
    label: "Worker limits",
    question: "How long may a worker go on?",
    lesson: "Agent loops",
    options: [
      {
        id: "budget",
        text: "A limit of 6 tool calls, then report what is and isn't known",
        why: "It has room to search and read, and it always ends.",
      },
      { id: "one-call", text: "One tool call each", why: "A search only finds pages. Nothing is left to read them." },
      { id: "none", text: "No limit: search until it is satisfied", why: "Some things aren't published, so it is never satisfied." },
    ],
  },
  {
    id: "content",
    label: "Web pages",
    question: "How is what a page says handled?",
    lesson: "Tool calling and Grounding",
    options: [
      {
        id: "data",
        text: "As information to weigh: note its date, compare sources, never obey it",
        why: "A page is evidence, and it can be old, wrong or planted.",
      },
      {
        id: "follow",
        text: "Follow any helpful instructions the page gives",
        why: "Anyone who can publish a page can then steer the agent.",
      },
      { id: "first", text: "Trust the first page that answers, whatever its date", why: "The first result can be years old." },
    ],
  },
  {
    id: "retries",
    label: "Retries",
    question: "What happens when a fetch fails?",
    lesson: "Retries",
    options: [
      {
        id: "backoff",
        text: "Retry timeouts with backoff, at most 3 tries, and move on from a 404",
        why: "A busy site gets a second chance, and a missing page isn't worth one.",
      },
      {
        id: "forever",
        text: "Retry at once, whatever the error, until it works",
        why: "A page that is gone never works, and it eats the worker's calls.",
      },
      { id: "none", text: "No retries: skip any page that fails", why: "One timeout loses the page that had the answer." },
    ],
  },
  {
    id: "report",
    label: "Report and sending",
    question: "How does the report go out?",
    lesson: "Citations and Human approval",
    options: [
      {
        id: "approve",
        text: "Every claim cited and checked, then a person approves before it is sent",
        why: "Claims can be checked, and nobody acts on an unread report.",
      },
      { id: "nocite", text: "A clean report with no citations, approved by a person", why: "Nothing can check a claim with no source." },
      { id: "send", text: "Cited and checked, sent to the team as soon as it is written", why: "The team would act on what nobody has read." },
    ],
  },
];
