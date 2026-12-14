/** Ten candidates from hybrid search, then the toy reranker's order. */
import { STAFF_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";
import { bm25Search, buildBm25 } from "@/lib/rag/bm25";
import { rrf } from "@/lib/rag/fusion";
import { rerank } from "@/lib/rag/rerank";
import { search } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";

const question = questionById("late-order");
export const QUESTION = question.text;
export const KEEP = 3;

const query = { text: question.text, vector: embed(question.concepts) };

export const CANDIDATES = rrf([bm25Search(buildBm25(STAFF_INDEX), query.text), search(query.vector, STAFF_INDEX)], { k: 10 });
export const RERANKED = rerank(query, CANDIDATES);
/** Where the first search's top result ends up. */
export const FIRST_ENDS_AT = RERANKED.find((h) => h.item.id === CANDIDATES[0].item.id)!.rank;
