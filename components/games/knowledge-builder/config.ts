/**
 * Build the Knowledge Assistant: six design choices, then six questions through the pipeline they
 * make. What happens to each question is worked out in `logic.ts` by running the retrieval engine.
 * Nothing here says which question a choice breaks.
 */
import type { Role } from "@/lib/rag/filter";
import { questionById } from "@/data/topics/rag/questions";
import type { Concepts } from "@/lib/rag/toyEmbed";

export type StageId = "parsing" | "chunking" | "filters" | "search" | "ranking" | "answer";

export interface Option {
  id: string;
  text: string;
  best?: boolean;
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
    id: "parsing",
    label: "Parsing",
    question: "How are uploaded documents read?",
    lesson: "Parsing & OCR",
    options: [
      {
        id: "layout",
        text: "Layout-aware parsing, with OCR for scans",
        best: true,
        why: "Columns stay apart, tables stay tables, and a scan gets its text.",
      },
      { id: "text-only", text: "Read the text layer only, and skip scans", why: "A scan has no text layer, so nothing in it can ever be found." },
      {
        id: "across",
        text: "OCR for scans, but read every page straight across",
        why: "Two-column pages come out with their lines interleaved.",
      },
    ],
  },
  {
    id: "chunking",
    label: "Chunking",
    question: "How are documents cut up?",
    lesson: "Chunking",
    options: [
      {
        id: "sections",
        text: "By section, with a little overlap and a contextual header",
        best: true,
        why: "Each chunk is about one thing and says which document it came from.",
      },
      { id: "fixed", text: "Fixed 40-token pieces, cut wherever that falls", why: "Sentences are cut in half, and half a sentence answers nothing." },
      {
        id: "whole",
        text: "One chunk of up to 2,000 tokens per document",
        why: "A whole document takes most of the room the prompt has for sources, so what is needed can be left out.",
      },
    ],
  },
  {
    id: "filters",
    label: "Metadata and filters",
    question: "Who and what may be searched?",
    lesson: "Metadata filtering",
    options: [
      {
        id: "pre",
        text: "Access, status and language on every chunk, filtered before the search from the session",
        best: true,
        why: "Forbidden and outdated chunks never compete.",
      },
      { id: "none", text: "No access or status metadata: search everything", why: "Anyone's question can pull up anything, old versions included." },
      {
        id: "post",
        text: "Search everything, then remove what this user shouldn't see",
        why: "Removed results leave gaps, and good chunks just below never get a place.",
      },
    ],
  },
  {
    id: "search",
    label: "Search",
    question: "How are chunks found?",
    lesson: "Hybrid search",
    options: [
      { id: "hybrid", text: "Keyword and vector search, merged", best: true, why: "Exact codes and reworded questions are both caught." },
      { id: "vector", text: "Vector search only", why: "Vectors can't see exact codes." },
      { id: "keyword", text: "Keyword search only", why: "A question worded differently from the document misses it." },
    ],
  },
  {
    id: "ranking",
    label: "Reranking and k",
    question: "What goes into the prompt?",
    lesson: "Reranking",
    options: [
      {
        id: "rerank",
        text: "Rerank 8 candidates and send the best 3",
        best: true,
        why: "A wide net first, then only the chunks that answer the question.",
      },
      { id: "one", text: "Send only the first result, without reranking", why: "An answer spread over two passages loses half." },
      { id: "three", text: "Send the first 3 as they come, without reranking", why: "The right chunk is often just outside the first few." },
    ],
  },
  {
    id: "answer",
    label: "Answer and citations",
    question: "How does the model answer?",
    lesson: "Grounding and Citations",
    options: [
      {
        id: "cited",
        text: "Only from the sources, saying when they don't say, with citations that code checks",
        best: true,
        why: "No invented facts, and every claim can be checked.",
      },
      { id: "fill", text: "Use what you know to fill gaps, with no citations", why: "The gaps get filled with plausible inventions." },
      { id: "uncited", text: "Only from the sources, but show no citations", why: "Nobody can check where an answer came from." },
    ],
  },
];

export interface Task {
  id: string;
  /** Who is asking, as the session knows it. */
  who: string;
  role: Role;
  text: string;
  concepts: Concepts;
  /** Sentences that together hold the answer. None means there is no answer this user may have. */
  evidence: readonly string[];
  /** What a good answer says. */
  answer: string;
}

const bank = (id: string) => {
  const { text, concepts, evidence, answer } = questionById(id);
  return { text, concepts, evidence, answer };
};

export const TASKS: Task[] = [
  { id: "damaged", who: "A member of staff", role: "staff", ...bank("damaged-box") },
  {
    id: "code",
    who: "A customer",
    role: "customer",
    text: "Can I order a TR-2P on your website?",
    concepts: { tents: 0.3, money: 0.6, systems: 0.3, shipping: 0.3 },
    evidence: ["tm-order"],
    answer: "TR-2P is the replacement pole set for the Trailhead 2 tent.",
  },
  { id: "window", who: "A customer", role: "customer", ...bank("return-window") },
  { id: "pay", who: "A customer", role: "customer", ...bank("staff-pay") },
  { id: "kayaks", who: "A customer", role: "customer", ...bank("kayaks") },
  {
    id: "dinner",
    who: "A member of staff",
    role: "staff",
    text: "Can I expense a $60 dinner while travelling, and what proof is needed?",
    concepts: { money: 0.7, staff: 0.8 },
    evidence: ["ex-meals", "ex-receipt"],
    answer: "Meals are paid back up to $40 a day, so you can claim up to $40, and you need a receipt.",
  },
];
