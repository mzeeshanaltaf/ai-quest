/** Hand-written rounds. The probabilities are made up, but follow what a real model would favour. */

export interface Candidate {
  word: string;
  p: number;
}

export interface Round {
  prompt: string;
  /** Most likely first. */
  candidates: Candidate[];
  note: string;
}

export const ROUNDS: Round[] = [
  {
    prompt: "Once upon a",
    candidates: [
      { word: "time", p: 0.95 },
      { word: "midnight", p: 0.02 },
      { word: "mattress", p: 0.008 },
      { word: "hill", p: 0.005 },
    ],
    note: "A stock phrase. The model has seen it so often that almost all the probability sits on one word.",
  },
  {
    prompt: "Peanut butter and",
    candidates: [
      { word: "jelly", p: 0.68 },
      { word: "chocolate", p: 0.11 },
      { word: "banana", p: 0.09 },
      { word: "gravel", p: 0.001 },
    ],
    note: "Likely is not the only option. Chocolate and banana are sensible, just less common.",
  },
  {
    prompt: "The capital of France is",
    candidates: [
      { word: "Paris", p: 0.92 },
      { word: "a", p: 0.03 },
      { word: "located", p: 0.015 },
      { word: "Lyon", p: 0.004 },
    ],
    note: "Facts that appear everywhere get high probability. The model isn't looking anything up; this is just very likely text.",
  },
  {
    prompt: "She poured herself a hot cup of",
    candidates: [
      { word: "coffee", p: 0.56 },
      { word: "tea", p: 0.37 },
      { word: "cocoa", p: 0.04 },
      { word: "soup", p: 0.01 },
    ],
    note: "Two strong candidates. Run this prompt many times and you would get both.",
  },
  {
    prompt: "def add(a, b):\n    return a",
    candidates: [
      { word: "+", p: 0.95 },
      { word: "-", p: 0.01 },
      { word: "*", p: 0.008 },
      { word: "and", p: 0.003 },
    ],
    note: "Code is text too. The function's name makes + by far the most likely next piece.",
  },
];

export interface Choice extends Candidate {
  next?: string;
}

const choices = (next: string | ((word: string) => string) | undefined, list: [string, number][]): Choice[] =>
  list.map(([word, p]) => ({ word, p, next: typeof next === "function" ? next(word) : next }));

/**
 * The last round: four picks build a sentence, and each pick changes the next list. Every path is
 * verb → article → describing word → thing.
 */
export const SENTENCE: { prompt: string; start: string; nodes: Record<string, Choice[]> } = {
  prompt: "The chef",
  start: "verb",
  nodes: {
    verb: choices((verb) => `article-${verb}`, [
      ["cooked", 0.41],
      ["tasted", 0.27],
      ["ordered", 0.14],
      ["burned", 0.09],
    ]),
    "article-cooked": choices("adjective-cooked", [["a", 0.62], ["the", 0.21], ["his", 0.08], ["another", 0.04]]),
    "article-tasted": choices("adjective-tasted", [["the", 0.66], ["his", 0.17], ["a", 0.11], ["another", 0.03]]),
    "article-ordered": choices("adjective-ordered", [["a", 0.48], ["the", 0.31], ["another", 0.12], ["his", 0.05]]),
    "article-burned": choices("adjective-burned", [["the", 0.71], ["his", 0.16], ["a", 0.09], ["another", 0.02]]),
    "adjective-cooked": [
      { word: "delicious", p: 0.39, next: "noun-delicious" },
      { word: "simple", p: 0.24, next: "noun-simple" },
      { word: "spicy", p: 0.18, next: "noun-spicy" },
      { word: "purple", p: 0.01, next: "noun-odd" },
    ],
    "adjective-tasted": [
      { word: "new", p: 0.33, next: "noun-simple" },
      { word: "spicy", p: 0.22, next: "noun-spicy" },
      { word: "sweet", p: 0.19, next: "noun-sweet" },
      { word: "purple", p: 0.02, next: "noun-odd" },
    ],
    "adjective-ordered": [
      { word: "large", p: 0.34, next: "noun-large" },
      { word: "special", p: 0.21, next: "noun-simple" },
      { word: "sweet", p: 0.12, next: "noun-sweet" },
      { word: "purple", p: 0.01, next: "noun-odd" },
    ],
    "adjective-burned": [
      { word: "whole", p: 0.44, next: "noun-large" },
      { word: "last", p: 0.19, next: "noun-simple" },
      { word: "sweet", p: 0.07, next: "noun-sweet" },
      { word: "purple", p: 0.01, next: "noun-odd" },
    ],
    "noun-delicious": choices(undefined, [["meal", 0.45], ["dinner", 0.29], ["stew", 0.11], ["cloud", 0.002]]),
    "noun-simple": choices(undefined, [["dish", 0.43], ["meal", 0.28], ["sauce", 0.12], ["ladder", 0.002]]),
    "noun-spicy": choices(undefined, [["curry", 0.48], ["sauce", 0.24], ["soup", 0.17], ["chair", 0.001]]),
    "noun-sweet": choices(undefined, [["dessert", 0.47], ["sauce", 0.22], ["pudding", 0.14], ["brick", 0.001]]),
    "noun-large": choices(undefined, [["pizza", 0.42], ["cake", 0.23], ["roast", 0.13], ["piano", 0.001]]),
    "noun-odd": choices(undefined, [["cabbage", 0.31], ["sauce", 0.22], ["potato", 0.19], ["sofa", 0.01]]),
  },
};
