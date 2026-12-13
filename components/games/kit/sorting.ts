/** Scoring for the bin sorter: cards sorted into bins, some with a second fair answer. */

export interface SortCard<B extends string = string> {
  id: string;
  text: string;
  bin: B;
  /** Another bin that is also a fair answer. */
  also?: B;
  why: string;
}

export interface SortBin<B extends string = string> {
  id: B;
  label: string;
  hint?: string;
}

export const isRight = <B extends string>(card: SortCard<B>, bin: B) => card.bin === bin || card.also === bin;

/** How many of the cards sit in a fitting bin. */
export const countRight = <B extends string>(cards: readonly SortCard<B>[], placed: Readonly<Record<string, B>>) =>
  cards.filter((card) => placed[card.id] !== undefined && isRight(card, placed[card.id])).length;
