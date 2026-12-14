/**
 * Six questions searched three ways over the staff index. The ranked lists come from real BM25, the
 * toy embedding and real fusion, so which search finds the answer is computed, not chosen.
 */
import { bm25Search, buildBm25 } from "@/lib/rag/bm25";
import { rrf, weighted } from "@/lib/rag/fusion";
import { search, type Hit } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";
import type { Chunk } from "@/lib/rag/types";
import { STAFF_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";

export { MAX_SCORE } from "./max";

export const TOP = 3;

export const MODES = ["keyword", "vector", "hybrid"] as const;
export type Mode = (typeof MODES)[number];

export const MODE_LABELS: Record<Mode, string> = { keyword: "Keyword", vector: "Vector", hybrid: "Hybrid" };

export const QUERIES = [
  {
    id: "tr2p-delivery",
    kind: "A part code",
    // Either chunk that names the code says what TR-2P is.
    evidence: ["tm-order", "tm-code"],
    note: "Codes carry no weight in the vector, so vector search only sees a question about delivery. Keyword search matches TR-2P exactly.",
  },
  {
    id: "e504-refund",
    kind: "An error code",
    note: "To the vector this is a question about refunds. Only the exact code leads to the runbook.",
  },
  {
    id: "send-back",
    kind: "A paraphrase",
    note: "The answer says “start a return” and “drop the parcel”: none of the question's main words. Keyword search finds others that do, and they drag the merged list down.",
  },
  {
    id: "late-order",
    kind: "A paraphrase",
    note: "“Hasn't shown up” shares no useful word with “has not arrived”. Meaning finds it; words don't.",
  },
  {
    id: "waterproof",
    kind: "A negation",
    note: "Every search finds the care guide. Read it, though: the answer is “not waterproof”, which similarity alone can't tell from “waterproof”.",
  },
  {
    id: "gift-card",
    kind: "Words and meaning agree",
    note: "The words and the meaning point to the same chunk, so all three work.",
  },
].map((q) => {
  const { text, concepts, evidence } = questionById(q.id);
  return { ...q, text, concepts, evidence: q.evidence ?? evidence };
});

export type Query = (typeof QUERIES)[number];

const KEYWORD_INDEX = buildBm25(STAFF_INDEX);

export function lists(query: Query): Record<Mode, Hit<Chunk>[]> {
  const keyword = bm25Search(KEYWORD_INDEX, query.text);
  const vector = search(embed(query.concepts), STAFF_INDEX);
  return { keyword, vector, hybrid: rrf([keyword, vector]) };
}

/** Where the first chunk holding some of the answer sits, or null if it isn't listed. */
export function rankOf(hits: readonly Hit<Chunk>[], evidence: readonly string[]): number | null {
  const hit = hits.find((h) => evidence.some((id) => h.item.sentenceIds.includes(id)));
  return hit ? hit.rank : null;
}

const inTop = (rank: number | null) => rank !== null && rank <= TOP;

/** The searches that put the answer in the top three. */
export function winners(query: Query): Mode[] {
  const found = lists(query);
  return MODES.filter((mode) => inTop(rankOf(found[mode], query.evidence)));
}

/** A round 1 pick is right when it names exactly the winners. */
export const isRight = (query: Query, picked: readonly Mode[]) => {
  const right = winners(query);
  return picked.length === right.length && right.every((mode) => picked.includes(mode));
};

/** Round 2: every query's rank with weighted fusion, `weight` being the vector side's share. */
export function blend(weight: number) {
  return QUERIES.map((query) => {
    const { keyword, vector } = lists(query);
    const rank = rankOf(weighted(keyword, vector, weight), query.evidence);
    return { query, rank, ok: inTop(rank) };
  });
}

export const allPass = (weight: number) => blend(weight).every((r) => r.ok);

export const STEP = 0.05;
/** How many weights a learner may try. Enough to close in on the answer from both sides. */
export const RUNS = 4;
export const BLEND_POINTS = 2;
