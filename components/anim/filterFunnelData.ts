/** A customer's returns question, searched over every document with the filter after and before. */
import { CORPUS } from "@/data/topics/rag/corpus";
import { SECTIONS } from "@/data/topics/rag/indexes";
import { chunkAll } from "@/lib/rag/chunk";
import { ACCESS, filteredSearch, type Filter } from "@/lib/rag/filter";
import { search } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";

export const QUESTION = "How soon after a return does your team pay me back?";
const VECTOR = embed({ returns: 1, money: 0.5, staff: 0.9, time: 0.9 });
export const K = 5;
export const FILTER: Filter = { access: ACCESS.customer, status: "current", language: "en" };

const INDEX = chunkAll(CORPUS, SECTIONS);

/** The top results before any filter: what post-filtering starts from. */
export const UNFILTERED = search(VECTOR, INDEX, { k: K });
export const POST = filteredSearch(VECTOR, INDEX, { k: K, filter: FILTER, mode: "post" });
export const PRE = filteredSearch(VECTOR, INDEX, { k: K, filter: FILTER, mode: "pre" });
