import { countRight, isRight } from "../kit/sorting";
import { CARDS, type Bin } from "./config";

export { isRight };

export const MAX_SCORE = CARDS.length;

/** 1 point per card sorted into a fitting bin. */
export const sortScore = (placed: Readonly<Record<string, Bin>>) => countRight(CARDS, placed);
