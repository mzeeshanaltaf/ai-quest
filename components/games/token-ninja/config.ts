/** The phrases to guess. The counts come from the real tokenizer; the notes are tested against it. */
export interface Phrase {
  text: string;
  kind: string;
  note: string;
}

export const PHRASES: Phrase[] = [
  {
    text: "The weather is nice today, so we went for a walk.",
    kind: "Plain English",
    note: "Every common word is one token, and so are the comma and the full stop.",
  },
  {
    text: "Antidisestablishmentarianism is rarely used.",
    kind: "A rare word",
    note: "The long word alone breaks into 6 pieces. The common words around it stay whole.",
  },
  {
    text: "The invoice total is 1234567.89 dollars.",
    kind: "A number",
    note: "Long numbers are cut into groups of up to three digits, and the space before them is a token of its own.",
  },
  {
    text: "for (let i = 0; i < 10; i++) {}",
    kind: "Code",
    note: "Brackets, operators and digits each cost tokens, so code is dearer than it looks.",
  },
  {
    text: "Great job! 🎉🚀",
    kind: "Emoji",
    note: "Each of these emoji takes 2 tokens, more than the words next to it.",
  },
  {
    text: "東京は今日もいい天気です。",
    kind: "Japanese",
    note: "13 characters, 9 tokens. An English sentence of 41 characters can cost the same.",
  },
  {
    text: "https://www.example.com/docs/getting-started?lang=en",
    kind: "A URL",
    note: "A URL has no spaces, but it still splits into many pieces around its punctuation.",
  },
  {
    text: "very very very very very very very very",
    kind: "Repeated words",
    note: "Repeating a word gives no discount. Each one is read and paid for.",
  },
];

export const GUESS_MIN = 1;
export const GUESS_MAX = 30;
