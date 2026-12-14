/** Chop a document, then see whether each question's top chunk holds the whole answer. */
import { docById } from "@/data/topics/rag/corpus";
import { questionById, type BankQuestion } from "@/data/topics/rag/questions";
import { chunkDocument, type ChunkStrategy } from "@/lib/rag/chunk";
import { covers, isRelevant, search } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";
import type { Chunk } from "@/lib/rag/types";

export { MAX_SCORE } from "./max";

export const STRATEGIES: { value: ChunkStrategy; label: string }[] = [
  { value: "fixed", label: "Every N tokens" },
  { value: "sentences", label: "Whole sentences" },
  { value: "sections", label: "By section" },
];

export const SIZE = { min: 15, max: 150, step: 5 };

/** Overlap, when switched on, as a share of the chunk size. */
export const OVERLAP_SHARE = 0.2;

export const RUNS_PER_ROUND = 3;

export interface Settings {
  strategy: ChunkStrategy;
  size: number;
  overlap: boolean;
}

export const START: Settings = { strategy: "fixed", size: 40, overlap: false };

export interface Round {
  docId: string;
  /** What this round is about, in one line. */
  brief: string;
  /** The most tokens a retrieved chunk may have. */
  budget: number;
  questions: BankQuestion[];
}

const ask = (...ids: string[]) => ids.map(questionById);

export const ROUNDS: readonly Round[] = [
  {
    docId: "returns-policy",
    brief: "A help page with short sections.",
    budget: 45,
    questions: ask("return-window", "send-back", "refund-approval"),
  },
  {
    docId: "trailhead-2-manual",
    brief: "A manual with numbered steps and a table of specifications.",
    budget: 65,
    questions: ask("pitch", "weight", "split-pole"),
  },
  {
    docId: "expense-policy",
    brief: "A staff policy written in long sentences, where one claim needs two rules.",
    budget: 60,
    questions: ask("dinner-claim", "taxi-receipt", "claim-deadline"),
  },
];

export const chop = (round: Round, { strategy, size, overlap }: Settings): Chunk[] =>
  chunkDocument(docById(round.docId), { strategy, size, overlap: overlap ? Math.round(size * OVERLAP_SHARE) : 0 });

export type Verdict = "pass" | "too-big" | "cut" | "wrong-chunk";

export interface Result {
  question: BankQuestion;
  /** The chunk that ranked first. */
  top: Chunk;
  score: number;
  verdict: Verdict;
}

export function runTest(round: Round, settings: Settings): Result[] {
  const chunks = chop(round, settings);
  return round.questions.map((question) => {
    const [hit] = search(embed(question.concepts), chunks, { k: 1 });
    const top = hit.item;
    const verdict: Verdict = covers([top], question.evidence)
      ? top.tokens <= round.budget
        ? "pass"
        : "too-big"
      : isRelevant(top, question.evidence) || top.parts.some((p) => question.evidence.includes(p.sentenceId))
        ? "cut"
        : "wrong-chunk";
    return { question, top, score: hit.score, verdict };
  });
}

export const passes = (results: readonly Result[]) => results.filter((r) => r.verdict === "pass").length;

export const VERDICTS: Record<Verdict, string> = {
  pass: "The whole answer is in the top chunk, within the budget.",
  "too-big": "The answer is in the top chunk, but the chunk is over the token budget.",
  cut: "The top chunk holds only part of the answer.",
  "wrong-chunk": "A different chunk ranked first.",
};
