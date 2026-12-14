/** Keeping a vector index in step with its documents, then picking a store. Store claims come from `data/facts.ts`. */
import { FACTS } from "@/data/facts";

export { MAX_SCORE } from "./max";

export interface Option {
  text: string;
  why: string;
}

export interface IndexEvent {
  id: string;
  text: string;
  options: readonly Option[];
  answer: number;
}

export const EVENTS: readonly IndexEvent[] = [
  {
    id: "new-page",
    text: "A new FAQ page about gift cards is published.",
    options: [
      { text: "Parse, chunk and embed the page, then insert its chunks", why: "New text needs new vectors, and nothing else changes." },
      { text: "Re-embed the whole knowledge base", why: "It works, but you pay to redo every chunk that hasn't changed." },
      { text: "Add the page to the system prompt", why: "That sends it with every request and leaves the index out of date." },
      { text: "Nothing: the model can read the website", why: "The model sees only what is in its prompt." },
    ],
    answer: 0,
  },
  {
    id: "edited",
    text: "The returns policy is edited: the window changes and a section is added.",
    options: [
      { text: "Insert the new chunks beside the old ones", why: "Then old and new rules compete, and either may be retrieved." },
      { text: "Delete that document's chunks, then insert the new ones", why: "One doc_id, replaced cleanly. No stale rule is left behind." },
      { text: "Tell the model to prefer newer information", why: "It can't reliably tell which retrieved text is newer." },
      { text: "Change the vectors of the old chunks by hand", why: "A vector comes from a model reading the text. Embed the new text." },
    ],
    answer: 1,
  },
  {
    id: "withdrawn",
    text: "The manual for the old Trailhead 1 tent is withdrawn.",
    options: [
      { text: "Leave it: no one will ask about an old tent", why: "Someone will, and the withdrawn text will be served as current." },
      { text: "Embed a note saying the manual is withdrawn", why: "The old chunks still match, and the note may not be retrieved with them." },
      { text: "Delete every chunk with that manual's doc_id", why: "Withdrawn text leaves the index, so it can't be retrieved." },
      { text: "Rebuild the index with a smaller search breadth", why: "Breadth changes how hard a search looks, not what is stored." },
    ],
    answer: 2,
  },
  {
    id: "new-model",
    text: "The team switches to a new embedding model.",
    options: [
      { text: "Embed new documents with the new model and leave the rest", why: "Vectors from two models can't be compared, so half the index would be noise." },
      { text: "Embed questions with the new model; the stored vectors can stay", why: "Questions and chunks must come from the same model." },
      { text: "Convert the old vectors to the new dimensions", why: "Padding or cutting numbers doesn't translate between two models." },
      { text: "Re-embed every chunk into a new index, then switch over when it is ready", why: "The old index keeps serving until the new one is complete." },
    ],
    answer: 3,
  },
  {
    id: "access",
    text: "The checkout runbook's access changes from public to staff.",
    options: [
      { text: "Update the access field on that document's chunks", why: "The text hasn't changed, so nothing needs embedding. The filter does the rest." },
      { text: "Re-embed the runbook so the model knows it is private", why: "A vector carries meaning, not permissions." },
      { text: "Add “do not show customers” to each chunk's text", why: "Asking the model is not a permission check. Filter in code." },
      { text: "Nothing until the runbook's text next changes", why: "Customers could be shown it in the meantime." },
    ],
    answer: 0,
  },
  {
    id: "typo",
    text: "A typo is fixed in one paragraph of the shipping page.",
    options: [
      { text: "Switch to a model that ignores typos", why: "A model change means re-embedding everything, for one letter." },
      { text: "Re-chunk and re-embed that page, and replace its chunks", why: "A small job for one document, and the stored text matches the source again." },
      { text: "Rebuild the whole index from scratch", why: "It works, but it redoes every document for one paragraph." },
      { text: "Edit the stored text only, never the vectors", why: "Then text and vector no longer match. For a typo little changes, but make it a habit and they drift." },
    ],
    answer: 1,
  },
];

export type Store = "pgvector" | "search-engine" | "qdrant";

const { pgvector, qdrant, elasticsearch, opensearch } = FACTS.vectorStores;

export const STORES: { id: Store; label: string }[] = [
  { id: "pgvector", label: pgvector.label },
  { id: "search-engine", label: `${elasticsearch.label} / ${opensearch.label}` },
  { id: "qdrant", label: qdrant.label },
];

export interface Situation {
  id: string;
  text: string;
  store: Store;
  reasons: readonly string[];
  reason: number;
  why: string;
}

export const SITUATIONS: readonly Situation[] = [
  {
    id: "postgres",
    text: "“We run everything on Postgres, and we want one database to operate.”",
    store: "pgvector",
    reasons: [
      "It is the only store that can filter by metadata",
      "Vectors sit beside the app's data, in a database the team already runs",
      "It is the only store with an HNSW index",
    ],
    reason: 1,
    why: `${pgvector.kind} All the stores here filter and use HNSW; the point is one less system to run.`,
  },
  {
    id: "elastic",
    text: "“We already run Elasticsearch for site search, and we want keyword and vector search together.”",
    store: "search-engine",
    reasons: [
      "It already holds the text and does keyword search, and it can store vectors too",
      "It is the only store that can do approximate search",
      "Its vectors never need re-embedding",
    ],
    reason: 0,
    why: `${elasticsearch.kind} Keyword and vector search in one place is what the team asked for.`,
  },
  {
    id: "service",
    text: "“We want a dedicated vector service, separate from the app database, with rich payload filtering.”",
    store: "qdrant",
    reasons: [
      "It needs no embedding model",
      "It is the only one that can delete by filter",
      "It is built as a vector database of its own, with filters applied during the search",
    ],
    reason: 2,
    why: `${qdrant.kind} ${qdrant.filtering}`,
  },
];

export const situationPoint = (situation: Situation, store: Store, reason: number) =>
  Number(store === situation.store && reason === situation.reason);
