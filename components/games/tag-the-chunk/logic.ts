/**
 * Which metadata each requirement needs, then what a contextual header does to a chunk's rank. The
 * ranks are computed with the toy embedding.
 */
import { CORPUS, docById, sentenceById } from "@/data/topics/rag/corpus";
import { SECTIONS } from "@/data/topics/rag/indexes";
import { chunkAll } from "@/lib/rag/chunk";
import { search } from "@/lib/rag/search";
import { embed, embedChunk, type Concepts } from "@/lib/rag/toyEmbed";

export { MAX_SCORE } from "./max";

export type Field = "doc_id" | "title" | "section" | "page" | "status" | "access" | "language" | "url";

export const FIELDS: { id: Field; label: string }[] = [
  { id: "doc_id", label: "doc_id" },
  { id: "title", label: "title" },
  { id: "section", label: "section" },
  { id: "page", label: "page" },
  { id: "status", label: "updated_at / status" },
  { id: "access", label: "access" },
  { id: "language", label: "language" },
  { id: "url", label: "url" },
];

export interface Requirement {
  id: string;
  text: string;
  needed: readonly Field[];
  why: string;
}

export const REQUIREMENTS: readonly Requirement[] = [
  {
    id: "cite",
    text: "Under each answer, show the document's name and the page number.",
    needed: ["title", "page"],
    why: "The title names the document and the page says where to look. A url or section would be a nice extra.",
  },
  {
    id: "private",
    text: "A customer must never get an answer from a staff document.",
    needed: ["access"],
    why: "The search filters on the access group, which your code sets from the logged-in user.",
  },
  {
    id: "current",
    text: "Answer from the current returns policy only, not last year's.",
    needed: ["status"],
    why: "A status of current or archived, or the date it was updated, tells the two apart. Their text can look almost the same.",
  },
  {
    id: "german",
    text: "German customers should be answered from the German policy.",
    needed: ["language"],
    why: "Translations mean the same, so their vectors are close. Only a language field separates them reliably.",
  },
  {
    id: "withdrawn",
    text: "A product manual is withdrawn. Delete every one of its chunks.",
    needed: ["doc_id"],
    why: "Every chunk carries the ID of the document it came from, so one delete by doc_id finds them all.",
  },
];

/** Every needed field, and at most one more. */
export const meets = (requirement: Requirement, chosen: ReadonlySet<Field>) =>
  requirement.needed.every((f) => chosen.has(f)) && chosen.size <= requirement.needed.length + 1;

export interface HeaderOption {
  docId: string;
  section: string;
}

export interface HeaderRound {
  id: string;
  /** The corpus sentence shown on its own. */
  sentenceId: string;
  /**
   * The weights of the words alone. The corpus weights know which document a sentence is in; a model
   * handed only these words does not.
   */
  bare: Concepts;
  question: string;
  concepts: Concepts;
  options: readonly HeaderOption[];
  right: number;
  why: string;
}

export const HEADER_ROUNDS: readonly HeaderRound[] = [
  {
    id: "dry",
    sentenceId: "bc-dry",
    bare: { care: 1, outdoors: 0.2 },
    question: "How do I dry my wet boots?",
    concepts: { boots: 1, care: 0.5 },
    options: [
      { docId: "trailhead-2-manual", section: "Setting up" },
      { docId: "ridgeline-boots-care", section: "Cleaning" },
      { docId: "expense-policy", section: "Equipment" },
    ],
    right: 1,
    why: "“Them” are Ridgeline boots. The header says so, and the chunk moves towards questions about boots.",
  },
  {
    id: "unused",
    sentenceId: "rp-unused",
    bare: { care: 0.8 },
    question: "Can I return a tent that I have already used?",
    concepts: { returns: 1, tents: 0.3, care: 0.3 },
    options: [
      { docId: "returns-policy", section: "Return window" },
      { docId: "ridgeline-boots-care", section: "Protecting" },
      { docId: "trailhead-2-manual", section: "Setting up" },
    ],
    right: 0,
    why: "“It” is whatever you are sending back. Only the returns header puts that into the chunk.",
  },
  {
    id: "wait",
    sentenceId: "rb-wait",
    bare: { time: 0.7, money: 0.5 },
    question: "A customer's payment timed out at checkout. What should they do?",
    concepts: { systems: 0.8, money: 0.7 },
    options: [
      { docId: "returns-policy", section: "Refunds" },
      { docId: "expense-policy", section: "Receipts and claims" },
      { docId: "checkout-runbook", section: "E-504: payment timeout" },
    ],
    right: 2,
    why: "The words never say that this is about a failed payment at checkout. The runbook header does.",
  },
];

export const headerText = ({ docId, section }: HeaderOption) => `${docById(docId).meta.title} · ${section}`;

/** The current English documents, one chunk per section. */
const PAGES = chunkAll(
  CORPUS.filter((d) => d.meta.status === "current" && d.meta.language === "en"),
  SECTIONS,
);

/** Where the sentence ranks for its question, on its own or with a header. The section it came from steps aside. */
export function headerRank(round: HeaderRound, option?: HeaderOption) {
  const others = PAGES.filter((c) => !c.sentenceIds.includes(round.sentenceId));
  const chunk = {
    id: "lone",
    vector: embedChunk([round.bare], undefined, option && docById(option.docId).titleConcepts),
  };
  const items: { id: string; vector: readonly number[] }[] = [...others, chunk];
  const hit = search(embed(round.concepts), items).find((h) => h.item.id === chunk.id)!;
  return { rank: hit.rank, score: hit.score, of: items.length };
}

export const chunkText = (round: HeaderRound) => sentenceById(round.sentenceId).text;
