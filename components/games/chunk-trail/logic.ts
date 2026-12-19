/**
 * Chunk Trail: say which stage broke in six production answers, from their retrieval and model spans,
 * then pick the field a draft retrieval span is missing for three investigations. Diagnoses are
 * computed by `instrument.ts`'s extension of the diagnosis rule in `lib/evalsec/ragEval.ts`.
 */
import { FIELD_TRAPS, INVESTIGATIONS, RECORD_FIELDS, TRAIL_CASES, trailDiagnosis, type RecordField, type TrailCase } from "@/data/topics/ai-observability/traces";
import { breaksFilter, TRAIL_LABEL, type TrailDiagnosis } from "@/lib/obs/instrument";

export { MAX_SCORE } from "./max";
export { FIELD_TRAPS, INVESTIGATIONS, RECORD_FIELDS, TRAIL_CASES, trailDiagnosis, TRAIL_LABEL };
export type { RecordField, TrailCase, TrailDiagnosis };

export const DIAGNOSES: readonly TrailDiagnosis[] = ["not-retrieved", "wrong-filter", "reranked-out", "trimmed", "ignored", "correct-abstention"];

/** Evidence chunks: the chunks holding a sentence that answers the question. */
export const evidenceChunks = (c: TrailCase) => new Set(c.record.candidates.filter((h) => c.evalQuestion.evidence.some((id) => h.item.sentenceIds.includes(id))).map((h) => h.item.id));

/** The span facts that settle a diagnosis, in words. */
export function why(c: TrailCase, d: TrailDiagnosis = trailDiagnosis(c)): string {
  const ev = evidenceChunks(c);
  const evRows = c.record.results.filter((r) => ev.has(r.chunkId));
  const first = evRows[0];
  switch (d) {
    case "wrong-filter": {
      const bad = c.record.results.find((r) => r.inPrompt && breaksFilter(r, c.expected))!;
      return `${bad.docId}@v${bad.version} reached the prompt at rank ${bad.rankAfter ?? bad.rankBefore}, but it is ${bad.status}. The filters on the span show no status filter.`;
    }
    case "not-retrieved":
      return `No chunk holding the answer is among the top ${c.record.results.length} results. The search never found it.`;
    case "reranked-out":
      return `${first.chunkId} was rank ${first.rankBefore} before reranking and ${first.rankAfter} after, outside the top ${c.record.setup.k}.`;
    case "trimmed":
      return `${first.chunkId} was in the top ${c.record.setup.k} (rank ${first.rankBefore}), but the prompt had room for ${c.record.setup.promptTokens} tokens and it didn't fit.`;
    case "ignored":
      return `${first.chunkId}, which holds the answer, was rank ${first.rankAfter ?? first.rankBefore} and in the prompt. The model's answer contradicts it.`;
    case "correct-abstention":
      return "No document answers this, and the answer said so. Nothing to fix (the empty or weak retrieval is still worth counting).";
    default:
      return "Nothing went wrong.";
  }
}
