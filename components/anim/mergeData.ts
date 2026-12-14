/** A question with an error code, searched by keyword and by vector, then merged with RRF. */
import { STAFF_INDEX } from "@/data/topics/rag/indexes";
import { bm25Search, buildBm25 } from "@/lib/rag/bm25";
import { reciprocal, rrf } from "@/lib/rag/fusion";
import { search } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";

export const QUESTION = "E-504 error when paying";
/** The sentence that answers it: the one the lists should put first. */
export const ANSWER_ID = "rb-504";
export const SHOWN = 3;

const keyword = bm25Search(buildBm25(STAFF_INDEX), QUESTION);
const vector = search(embed({ systems: 1, money: 0.2 }), STAFF_INDEX);
const merged = rrf([keyword, vector]);

export const KEYWORD = keyword.slice(0, SHOWN);
export const VECTOR = vector.slice(0, SHOWN);
export const MERGED = merged.slice(0, SHOWN);

/** The winner's two shares of its score. */
export const PARTS = (MERGED[0].ranks as (number | undefined)[]).map((rank) => ({ rank, adds: rank ? reciprocal(rank) : 0 }));
