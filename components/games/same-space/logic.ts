/** Guess which chunk lands closest to a question, then spot three pipeline mistakes. */
import { sentenceById } from "@/data/topics/rag/corpus";
import { cosine, embed, type Concepts } from "@/lib/rag/toyEmbed";
import type { Option } from "../kit/PickOne";

export { MAX_SCORE } from "./max";

export type Kind = "paraphrase" | "trap" | "unrelated";

export const KIND_LABELS: Record<Kind, string> = {
  paraphrase: "Answers it",
  trap: "Shares words, means something else",
  unrelated: "Unrelated",
};

export interface Candidate {
  kind: Kind;
  text: string;
  concepts: Concepts;
}

export interface SpaceCase {
  id: string;
  question: string;
  concepts: Concepts;
  candidates: Candidate[];
}

/** A chunk from the knowledge base. */
const own = (kind: Kind, id: string): Candidate => {
  const { text, concepts } = sentenceById(id);
  return { kind, text, concepts };
};

export const CASES: readonly SpaceCase[] = [
  {
    id: "send-back",
    question: "Can I return my tent?",
    concepts: { returns: 1, tents: 0.3, outdoors: 0.3 },
    candidates: [
      { kind: "paraphrase", text: "Unwanted gear can be sent back within 30 days of delivery.", concepts: { returns: 1, time: 0.5, shipping: 0.2 } },
      own("trap", "bc-route"),
      own("unrelated", "sh-free"),
    ],
  },
  {
    id: "parcel",
    question: "How long does shipping take?",
    concepts: { shipping: 1, time: 0.9 },
    candidates: [own("paraphrase", "sh-uk"), own("trap", "bc-walkin"), own("unrelated", "rp-giftcard")],
  },
  {
    id: "rain",
    question: "Will my boots cope with rain?",
    concepts: { boots: 1, outdoors: 0.8 },
    candidates: [
      own("paraphrase", "bc-water"),
      { kind: "trap", text: "Trade-show boots must come back to the office clean.", concepts: { staff: 1, boots: 0.4, returns: 0.3, care: 0.3 } },
      own("unrelated", "rp-giftcard"),
    ],
  },
  {
    id: "charged",
    question: "I was charged twice. What happened?",
    concepts: { money: 1, systems: 0.6 },
    candidates: [
      { kind: "paraphrase", text: "A payment that times out can go through a second time.", concepts: { money: 0.9, systems: 0.8, time: 0.4 } },
      { kind: "trap", text: "Charge your head torch twice before a night hike.", concepts: { outdoors: 1, care: 0.5, systems: 0.3 } },
      own("unrelated", "sh-where"),
    ],
  },
  {
    id: "order",
    question: "Where is my order?",
    concepts: { shipping: 1, systems: 0.4 },
    candidates: [
      own("paraphrase", "sh-track"),
      { kind: "trap", text: "Lay the tent poles out in order before you pitch.", concepts: { tents: 1, care: 0.6 } },
      own("unrelated", "bc-dry"),
    ],
  },
];

export const scores = ({ concepts, candidates }: SpaceCase) => candidates.map((c) => cosine(embed(concepts), embed(c.concepts)));

/** The candidate that scores highest. */
export function closest(spaceCase: SpaceCase): number {
  const all = scores(spaceCase);
  return all.indexOf(Math.max(...all));
}

export interface Mistake {
  id: string;
  question: string;
  options: Option[];
  answer: number;
}

export const MISTAKES: readonly Mistake[] = [
  {
    id: "newer-questions",
    question: "The chunks were embedded with model A. A developer starts embedding questions with a newer model B. What happens?",
    options: [
      { text: "Search improves, because questions are now embedded more precisely", why: "A better model is no help when the chunks don't live in its space." },
      { text: "Results look random, because vectors from two models can't be compared", why: "Both sides need the same model and version." },
      { text: "Nothing changes, as long as both models have the same number of dimensions", why: "Same length, different meaning: dimension 7 in one model is not dimension 7 in the other." },
    ],
    answer: 1,
  },
  {
    id: "upgrade",
    question: "The team upgraded the embedding model, but kept the vectors of older pages. Now only pages added since are ever found. What fixes it?",
    options: [
      { text: "Embed every old chunk again with the new model", why: "The old vectors belong to the old model's space, so the whole collection is re-embedded." },
      { text: "Lower the score threshold until the old pages show up", why: "Their scores mean nothing against the new model's vectors." },
      { text: "Send more chunks to the model", why: "That sends more noise, not the right old pages." },
    ],
    answer: 0,
  },
  {
    id: "boilerplate",
    question: "Every web page was embedded with its navigation menu and cookie banner. What is the fix?",
    options: [
      { text: "Nothing: embedding models ignore menus", why: "They embed whatever text they get, menu included." },
      { text: "Send more chunks to the model to make up for it", why: "That adds noise and cost and leaves the vectors blurred." },
      { text: "Strip the boilerplate, then embed the pages again", why: "Shared menu text makes every page look alike. Parsing, in the Intermediate level, covers cleaning." },
    ],
    answer: 2,
  },
];
