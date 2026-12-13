import { countRight } from "../kit/sorting";
import { CARDS, CASES, type Role } from "./config";

/** 1 point per card, 1 per conversation. */
export const MAX_SCORE = CARDS.length + CASES.length;

export const sortScore = (placed: Readonly<Record<string, Role>>) => countRight(CARDS, placed);
