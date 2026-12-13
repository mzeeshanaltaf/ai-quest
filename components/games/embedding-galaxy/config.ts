/**
 * Hand-made 2D positions (0–100 on both axes, y downwards). Real embeddings have hundreds or
 * thousands of dimensions; these only illustrate that similar meanings sit close together.
 */
export interface Point {
  x: number;
  y: number;
}

export interface Item extends Point {
  text: string;
}

// Round 1: place words next to the cluster they belong to.
export const CLUSTERS: { name: string; x: number; y: number; words: Item[] }[] = [
  {
    name: "Animals",
    x: 24,
    y: 8,
    words: [
      { text: "dog", x: 12, y: 18 },
      { text: "cat", x: 36, y: 18 },
      { text: "horse", x: 24, y: 37 },
    ],
  },
  {
    name: "Fruit",
    x: 76,
    y: 8,
    words: [
      { text: "apple", x: 64, y: 18 },
      { text: "banana", x: 88, y: 18 },
      { text: "grape", x: 76, y: 37 },
    ],
  },
  {
    name: "Vehicles",
    x: 24,
    y: 96,
    words: [
      { text: "car", x: 12, y: 68 },
      { text: "bus", x: 36, y: 68 },
      { text: "train", x: 24, y: 87 },
    ],
  },
  {
    name: "Programming languages",
    x: 74,
    y: 96,
    words: [
      { text: "Python", x: 64, y: 68 },
      { text: "Java", x: 88, y: 68 },
      { text: "Go", x: 76, y: 87 },
    ],
  },
];

export const PLACEMENTS: Item[] = [
  { text: "puppy", x: 12, y: 28 },
  { text: "mango", x: 76, y: 26 },
  { text: "truck", x: 13, y: 78 },
  { text: "TypeScript", x: 76, y: 77 },
  { text: "lion", x: 36, y: 28 },
  { text: "bicycle", x: 35, y: 78 },
];

// Round 2: semantic search. The three nearest to the query are the ones that mean the same.
// `short` is the label on the small map, where full titles would collide.
export const QUERY: Item = { text: "How do I reset my password?", x: 45, y: 40 };

export const ARTICLES: (Item & { short: string })[] = [
  { text: "I forgot my login", x: 59, y: 30, short: "forgot login" },
  { text: "Recover a locked account", x: 30, y: 30, short: "locked account" },
  { text: "Change your sign-in details", x: 49, y: 55, short: "sign-in details" },
  { text: "Reset your step counter", x: 14, y: 72, short: "step counter" },
  { text: "Update your billing address", x: 74, y: 66, short: "billing" },
  { text: "Factory-reset your router", x: 20, y: 56, short: "router reset" },
  { text: "Export your data", x: 82, y: 40, short: "data export" },
  { text: "Turn on dark mode", x: 58, y: 86, short: "dark mode" },
];

export const PICKS = 3;

// Round 3: vector arithmetic. Take the step from `from` to `to`, and apply it to `start`.
export interface Analogy {
  from: Item;
  to: Item;
  start: Item;
  answer: Item;
  options: string[];
  note: string;
}

export const ANALOGIES: Analogy[] = [
  {
    from: { text: "France", x: 22, y: 74 },
    to: { text: "Paris", x: 30, y: 30 },
    start: { text: "Japan", x: 66, y: 74 },
    answer: { text: "Tokyo", x: 74, y: 30 },
    options: ["Sushi", "Tokyo", "Kyoto", "London"],
    note: "Paris − France is roughly “the step from a country to its capital”. Add it to Japan and you land near Tokyo.",
  },
  {
    from: { text: "man", x: 22, y: 74 },
    to: { text: "king", x: 30, y: 30 },
    start: { text: "woman", x: 66, y: 74 },
    answer: { text: "queen", x: 74, y: 30 },
    options: ["prince", "crown", "queen", "castle"],
    note: "King − man is roughly “the step to royalty”. Add it to woman and you land near queen.",
  },
  {
    from: { text: "walk", x: 22, y: 70 },
    to: { text: "walked", x: 34, y: 34 },
    start: { text: "swim", x: 64, y: 70 },
    answer: { text: "swam", x: 76, y: 34 },
    options: ["swimming", "pool", "swimmer", "swam"],
    note: "Walked − walk is roughly “the step into the past tense”. Grammar has directions too.",
  },
];
