import { countRight } from "../kit/sorting";
import { CARDS, type Owner } from "./config";

export { MAX_SCORE } from "./max";

export const sortScore = (placed: Readonly<Record<string, Owner>>) => countRight(CARDS, placed);
