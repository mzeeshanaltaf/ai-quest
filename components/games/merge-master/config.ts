import { toCorpus, type Corpus } from "./bpe";

export interface Level {
  title: string;
  corpus: Corpus;
  /** Token total to reach. */
  target: number;
  /** Fewest merges that reach it (tested). */
  par: number;
}

export const LEVELS: Level[] = [
  {
    title: "Corpus 1: warm-up",
    corpus: toCorpus([
      ["hug", 4],
      ["pug", 2],
      ["hugs", 2],
    ]),
    target: 10,
    par: 3,
  },
  {
    title: "Corpus 2: harder",
    corpus: toCorpus([
      ["low", 5],
      ["lower", 2],
      ["newest", 6],
      ["widest", 3],
    ]),
    target: 45,
    par: 5,
  },
];

export const MAX_SCORE = LEVELS.length * 3;
