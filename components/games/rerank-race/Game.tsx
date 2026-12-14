"use client";

import { ArrowDown, ArrowUp, Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { TOY_RERANKER_LABEL } from "@/lib/rag/rerank";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import type { Chunk } from "@/lib/rag/types";
import Feedback from "../kit/Feedback";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { FAILURES, MAX_SCORE, race, RACES } from "./logic";

export default function RerankRace({ onComplete }: GameProps) {
  const [results, setResults] = useState<boolean[]>([]);
  const index = results.length;
  const racing = index < RACES.length;
  const top = useFocusOnChange<HTMLDivElement>(index);
  const rounds = RACES.length + FAILURES.length;

  const next = (right: boolean) => {
    const all = [...results, right];
    if (all.length === rounds) return onComplete({ score: all.filter(Boolean).length, max: MAX_SCORE });
    setResults(all);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results.map(Number)} total={rounds} label="Question" />
        <p className="text-sm text-soft">
          {racing ? `Round 1 of 2 · question ${index + 1} of ${RACES.length}` : `Round 2 of 2 · failure ${index - RACES.length + 1} of ${FAILURES.length}`}
        </p>
      </div>
      {racing ? (
        <Race key={index} index={index} onNext={next} />
      ) : (
        <Failure key={index} index={index - RACES.length} last={index === rounds - 1} onNext={next} />
      )}
      <p className="text-sm text-soft">
        {TOY_RERANKER_LABEL} {TOY_EMBEDDING_LABEL} The searches cover everything a member of staff may read.
      </p>
    </div>
  );
}

/** The chunk's text with the sentence the reranker liked best underlined. */
function Text({ chunk, best }: { chunk: Chunk; best?: string }) {
  return (
    <>
      {chunk.parts.map((part, i) => (
        <span key={`${part.sentenceId}-${i}`}>
          {i > 0 && " "}
          {part.sentenceId === best ? (
            <span className="font-semibold underline decoration-brand-dark decoration-2 underline-offset-4">
              <span className="sr-only">Best sentence: </span>
              {part.text}
            </span>
          ) : (
            part.text
          )}
        </span>
      ))}
    </>
  );
}

function Race({ index, onNext }: { index: number; onNext: (right: boolean) => void }) {
  const item = RACES[index];
  const [{ candidates, after, winner }] = useState(() => race(item));
  const [picked, setPicked] = useState<string | null>(null);
  const done = picked !== null;
  const right = picked === winner;

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{item.text}”</p>
      <p className="font-semibold">
        {done ? "The new order, after reranking:" : `The top ${candidates.length} from hybrid search. Which one will the reranker put first?`}
      </p>
      <ol className="flex flex-col gap-2">
        {(done ? after : candidates.map((c) => ({ item: c.item, rank: c.rank }))).map((entry) => {
          const chunk = entry.item;
          const reranked = done ? after.find((a) => a.item.id === chunk.id)! : null;
          const isWinner = done && chunk.id === winner;
          const isPicked = chunk.id === picked;
          const look = isWinner ? "border-brand-dark bg-brand-light/50" : isPicked ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line-strong";
          return (
            <li key={chunk.id} className={`min-w-0 rounded-control border-2 px-3 py-2 ${look}`}>
              <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
                <span className="min-w-0 font-semibold">
                  <span className="mr-1.5 font-mono">#{entry.rank}</span>
                  {chunk.meta.title} · {chunk.section}
                </span>
                {reranked && (
                  <span className="flex items-center gap-1 tabular-nums">
                    {reranked.before > reranked.rank && <ArrowUp aria-label="Moved up, was" className="size-3.5 text-brand-ink" />}
                    {reranked.before < reranked.rank && <ArrowDown aria-label="Moved down, was" className="size-3.5 text-[#a5262f]" />}
                    was #{reranked.before} · score {reranked.score.toFixed(2)}
                  </span>
                )}
              </p>
              <p className="mt-1 text-[15px] leading-relaxed wrap-anywhere">
                <Text chunk={chunk} best={reranked?.best.sentenceId} />
              </p>
              {done ? (
                (isWinner || isPicked) && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                    {isWinner ? <Check aria-hidden className="size-4 text-brand-ink" /> : <X aria-hidden className="size-4 text-[#a5262f]" />}
                    {isWinner ? (isPicked ? "First after reranking: your pick" : "First after reranking") : "Your pick"}
                  </p>
                )
              ) : (
                <button
                  type="button"
                  className="mt-1 inline-flex min-h-11 items-center rounded-control border-2 border-line px-4 text-[15px] font-semibold hover:border-line-strong hover:bg-mist"
                  onClick={() => setPicked(chunk.id)}
                >
                  Pick this one<span className="sr-only">: {chunk.section}</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {done && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : "Not this time."}>
            <p>{item.note}</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onNext(right)}>
            {index === RACES.length - 1 ? "Round 2: what reranking can fix" : "Next question"}
          </Button>
        </>
      )}
    </div>
  );
}

function Failure({ index, last, onNext }: { index: number; last: boolean; onNext: (right: boolean) => void }) {
  const failure = FAILURES[index];
  const [correct, setCorrect] = useState<boolean | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{failure.situation}</p>
      <PickOne label="Is reranking the fix?" options={failure.options} answer={failure.answer} onPick={setCorrect} />
      {correct !== null && (
        <Button data-focus-next className="self-start" onClick={() => onNext(correct)}>
          {last ? "See your result" : "Next failure"}
        </Button>
      )}
    </div>
  );
}
