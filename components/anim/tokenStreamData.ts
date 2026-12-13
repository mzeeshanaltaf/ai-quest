/** Real o200k_base splits, written out so the animation needn't download the tokenizer. Tested. */
export interface Piece {
  text: string;
  part?: { index: number; of: number };
}

const plain = (...texts: string[]): Piece[] => texts.map((text) => ({ text }));

export const SENTENCES: { text: string; pieces: Piece[] }[] = [
  {
    text: "Tokens are the pieces a model reads.",
    pieces: plain("Tokens", " are", " the", " pieces", " a", " model", " reads", "."),
  },
  {
    text: "I love 🍕 and antidisestablishmentarianism.",
    pieces: [
      ...plain("I", " love"),
      { text: " 🍕", part: { index: 1, of: 2 } },
      { text: " 🍕", part: { index: 2, of: 2 } },
      ...plain(" and", " ant", "idis", "est", "ablishment", "arian", "ism", "."),
    ],
  },
];
