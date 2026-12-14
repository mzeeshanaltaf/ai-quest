/**
 * Four questions: the top six from hybrid search, which the toy reranker then puts in a new order.
 * Both orders are computed (`lib/rag/pipeline.ts` and `rerank.ts`).
 */
import { bm25Search, buildBm25 } from "@/lib/rag/bm25";
import { rrf } from "@/lib/rag/fusion";
import { rerank } from "@/lib/rag/rerank";
import { search } from "@/lib/rag/search";
import { embed, type Concepts } from "@/lib/rag/toyEmbed";
import { STAFF_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";

export { MAX_SCORE } from "./max";

export const CANDIDATES = 6;

interface Race {
  id: string;
  text: string;
  concepts: Concepts;
  /** What the new order shows. */
  note: string;
}

const bank = (id: string) => {
  const { text, concepts } = questionById(id);
  return { text, concepts };
};

export const RACES: readonly Race[] = [
  {
    id: "late",
    ...bank("late-order"),
    note: "The tracking chunk was low in the first order because it shares few words with the question. Read beside the question, it is the clear answer.",
  },
  {
    id: "soaked",
    text: "The boots got soaked, what now?",
    concepts: { boots: 0.6, care: 0.6, outdoors: 0.6 },
    note: "The first order rewarded the chunk that happens to share words. The reranker looks for the sentence that fits what was asked.",
  },
  {
    id: "dinner",
    ...bank("dinner-claim"),
    note: "Two expense chunks are close. The reranker's best sentence and the exact words decide between them, and both should be sent.",
  },
  {
    id: "split",
    text: "How do I fix a split pole, TR-2P?",
    concepts: { tents: 0.7, care: 1 },
    note: "Here the first search already had it right, and reranking agrees. It can't improve on a correct first place.",
  },
];

const KEYWORD_INDEX = buildBm25(STAFF_INDEX);

export function race(item: Race) {
  const query = { text: item.text, vector: embed(item.concepts) };
  const candidates = rrf([bm25Search(KEYWORD_INDEX, query.text), search(query.vector, STAFF_INDEX)], { k: CANDIDATES });
  const after = rerank(query, candidates);
  return { candidates, after, winner: after[0].item.id };
}

export interface Failure {
  id: string;
  situation: string;
  options: readonly { text: string; why: string }[];
  answer: number;
}

export const FAILURES: readonly Failure[] = [
  {
    id: "seventh",
    situation: "The answer is chunk #7 of 10 candidates, and only the first 3 are sent to the model.",
    options: [
      { text: "Yes: rerank the candidates", why: "The right chunk was found, just ranked too low. This is exactly what a reranker fixes." },
      { text: "No: change how documents are parsed", why: "The chunk was parsed well enough to be among the candidates." },
      { text: "No: write a stricter prompt", why: "The model never saw the chunk, so no instruction can help." },
    ],
    answer: 0,
  },
  {
    id: "missing",
    situation: "The chunk with the answer isn't among the 50 candidates.",
    options: [
      { text: "Yes: rerank the candidates", why: "A reranker only reorders what it is given. It can't add a chunk." },
      { text: "No: improve the first search, or fetch more candidates", why: "Retrieval has to find it before anything can reorder it." },
      { text: "Yes: send all 50 to the model", why: "The answer isn't in the 50, and they would crowd the prompt." },
    ],
    answer: 1,
  },
  {
    id: "scan",
    situation: "The answer is only in a scanned page, and the scan was never OCR'd.",
    options: [
      { text: "Yes: use a better reranker", why: "There is no chunk for any reranker to find: the scan has no text." },
      { text: "Yes: rerank more candidates", why: "No number of candidates includes text that was never extracted." },
      { text: "No: fix ingestion, so the scan is read", why: "It is a parsing problem, several stages earlier." },
    ],
    answer: 2,
  },
];
