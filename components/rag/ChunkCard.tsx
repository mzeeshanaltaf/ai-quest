/** A retrieved chunk, as the RAG games and animations draw it. */
import { KeyRound } from "lucide-react";
import type { ReactNode } from "react";
import type { Chunk } from "@/lib/rag/types";

/** A similarity score as a bar and a number. */
export function ScoreBar({ score }: { score: number }) {
  return (
    <span className="flex shrink-0 items-center gap-2 text-sm tabular-nums">
      <span aria-hidden className="h-2 w-16 overflow-hidden rounded-full bg-line">
        <span className="block h-full rounded-full bg-intermediate-dark" style={{ width: `${Math.max(0, score) * 100}%` }} />
      </span>
      <span>
        <span className="sr-only">Score </span>
        {score.toFixed(2)}
      </span>
    </span>
  );
}

/** A chunk's text, with the sentences that hold the answer marked. */
export function ChunkText({ chunk, evidence = [] }: { chunk: Chunk; evidence?: readonly string[] }) {
  return (
    <>
      {chunk.parts.map((part, i) => (
        <span key={`${part.sentenceId}-${i}`}>
          {i > 0 && " "}
          {evidence.includes(part.sentenceId) ? (
            <mark className="rounded bg-brand-light px-0.5 text-ink underline decoration-brand-ink decoration-2 underline-offset-4">
              <KeyRound aria-label="Holds the answer:" className="mr-1 inline size-3.5 text-brand-ink" />
              {part.text}
            </mark>
          ) : (
            part.text
          )}
        </span>
      ))}
    </>
  );
}

export default function ChunkCard({
  chunk,
  score,
  rank,
  evidence,
  dim = false,
  note,
  title,
}: {
  chunk: Chunk;
  score?: number;
  rank?: number;
  /** Sentence IDs to mark. */
  evidence?: readonly string[];
  /** Left out of the prompt: soft text, never faded. */
  dim?: boolean;
  note?: ReactNode;
  /** Instead of the document's title. */
  title?: string;
}) {
  return (
    <div className={`min-w-0 rounded-control border px-3 py-2 ${dim ? "border-dashed border-line-strong text-soft" : "border-line-strong"}`}>
      <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <span className="min-w-0 font-semibold">
          {rank !== undefined && <span className="mr-1.5 font-mono">#{rank}</span>}
          {title ?? `${chunk.meta.title} · ${chunk.section}`}
        </span>
        {score !== undefined && <ScoreBar score={score} />}
      </p>
      <p className="mt-1 text-[15px] leading-relaxed wrap-anywhere">
        <ChunkText chunk={chunk} evidence={evidence} />
      </p>
      {note && <p className="mt-1 text-sm">{note}</p>}
    </div>
  );
}
