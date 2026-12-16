import { countRight } from "../kit/sorting";
import { CARDS, type Role } from "./config";

export { MAX_SCORE } from "./max";

export const sortScore = (placed: Readonly<Record<string, Role>>) => countRight(CARDS, placed);
