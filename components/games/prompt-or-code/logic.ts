import { countRight } from "../kit/sorting";
import { CARDS, type Owner } from "./config";

/** 1 point for each card. */
export const MAX_SCORE = CARDS.length;

export const sortScore = (placed: Readonly<Record<string, Owner>>) => countRight(CARDS, placed);
