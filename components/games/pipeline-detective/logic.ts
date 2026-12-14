/** Six traces of a RAG system going wrong. What was retrieved comes from the engine; the answers are canned. */
import { docById, pickDocs, readable } from "@/data/topics/rag/corpus";
import { HELP_INDEX, SECTIONS, STAFF_INDEX, STAFF_PAGES } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";
import type { Question } from "@/data/types";
import { chunkAll, chunkDocument } from "@/lib/rag/chunk";
import { search, type Hit } from "@/lib/rag/search";
import { asOtherModel, embed, type Concepts } from "@/lib/rag/toyEmbed";
import type { Chunk } from "@/lib/rag/types";

export { MAX_SCORE } from "./max";

export type Stage = "parsing" | "chunking" | "embeddings" | "retrieval" | "llm";

export const STAGE_LABELS: Record<Stage, string> = {
  parsing: "Parsing",
  chunking: "Chunking",
  embeddings: "Embeddings",
  retrieval: "Retrieval",
  llm: "LLM",
};

export const ORDER_QUESTION: Question = {
  type: "order",
  question: "Put the six stages between the documents and the answer in order.",
  items: ["Parsing", "Chunking", "Embeddings", "Vector database", "Retrieval", "LLM"],
  why: "The first four run ahead of time, or store what they made. Retrieval and the LLM run for each question.",
};

/** 2 points on the first try, 1 on a later one, none if the answer was shown. */
export const orderScore = (wrongTries: number, shown: boolean) => (shown ? 0 : wrongTries === 0 ? 2 : 1);

export interface Trace {
  id: string;
  question: string;
  /** How the system was set up, or what changed. */
  clue: string;
  /** What was retrieved and sent to the model. */
  hits: Hit<Chunk>[];
  /** The sentences that answer the question. */
  evidence: readonly string[];
  answer: string;
  broke: Stage;
  why: string;
}

const bank = (id: string) => questionById(id);
const top = (concepts: Concepts, chunks: readonly Chunk[], k: number) => search(embed(concepts), chunks, { k });

const scan = bank("damaged-box");
const window = bank("return-window");
const dinner = bank("dinner-claim");
const refundDays: Concepts = { returns: 1, money: 0.3, time: 0.6 };

export const TRACES: readonly Trace[] = [
  {
    id: "scan",
    question: scan.text,
    clue: "The delivery note was uploaded as a photo of the paper.",
    hits: top(scan.concepts, chunkAll(readable(STAFF_PAGES), SECTIONS), 2),
    evidence: scan.evidence,
    answer: "I couldn't find a delivery note about a damaged tent box.",
    broke: "parsing",
    why: "A scan has no text until OCR reads it, so it was never chunked or embedded. Nothing later in the pipeline can find it.",
  },
  {
    id: "cut",
    question: "How long do I have to return something for a refund?",
    clue: "The returns page is cut every 40 tokens, with no overlap.",
    hits: top(refundDays, chunkDocument(docById("returns-policy"), { strategy: "fixed", size: 40 }), 1),
    evidence: ["rp-window"],
    answer: "Returns are accepted, but what I have doesn't say how many days you get.",
    broke: "chunking",
    why: "The cut fell in the middle of the sentence. The number of days is at the start of the next chunk.",
  },
  {
    id: "models",
    question: window.text,
    clue: "Yesterday the team changed the embedding model the app uses for questions.",
    hits: search(asOtherModel(embed(window.concepts)), HELP_INDEX, { k: 2 }),
    evidence: window.evidence,
    answer: "The Trailhead 2 weighs 2.1 kg and sleeps 2 people.",
    broke: "embeddings",
    why: "Questions and chunks were embedded with different models, so their vectors can't be compared and the results look random. Use one model for both, and re-embed the chunks when you change it.",
  },
  {
    id: "one-chunk",
    question: dinner.text,
    clue: "Only the top chunk is sent to the model.",
    hits: top(dinner.concepts, STAFF_INDEX, 1),
    evidence: dinner.evidence,
    answer: "Meals are paid back up to $40 a day, so claim $40 of the $60.",
    broke: "retrieval",
    why: "The answer needs the meal limit and the receipt rule. The receipt rule is in another chunk, which ranked lower and was never sent.",
  },
  {
    id: "ignored",
    question: window.text,
    clue: "Nothing changed. The right passage was sent to the model.",
    hits: top(window.concepts, HELP_INDEX, 2),
    evidence: window.evidence,
    answer: "You have 60 days from delivery to return it.",
    broke: "llm",
    why: "The retrieved chunk says 30 days, and the answer says 60. Look at the model and the instructions it was given.",
  },
  {
    id: "archived",
    question: window.text,
    clue: "Both the current returns policy and the 2024 one are in the index.",
    hits: top(window.concepts, chunkAll(pickDocs("returns-policy", "returns-policy-2024"), SECTIONS), 2),
    evidence: window.evidence,
    answer: "You have 14 days from delivery to return it.",
    broke: "retrieval",
    why: "The archived 2024 page ranked above the current policy, and the model used it. Metadata filtering, in the Intermediate level, keeps archived documents out of the search.",
  },
];
