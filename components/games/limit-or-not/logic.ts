import { CARDS, type Bin, type TaskCard } from "./config";

export const isRight = (card: TaskCard, bin: Bin) => card.bin === bin || card.also === bin;

export const MAX_SCORE = CARDS.length;

/** 1 point per card sorted into a fitting bin. */
export const sortScore = (placed: Readonly<Record<string, Bin>>) =>
  CARDS.filter((card) => placed[card.id] !== undefined && isRight(card, placed[card.id])).length;
