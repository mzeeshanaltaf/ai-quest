"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import ChunkCard from "@/components/rag/ChunkCard";
import Button from "@/components/ui/Button";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import Feedback from "../kit/Feedback";
import ProgressDots from "../kit/ProgressDots";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { holds, K, K_ROUND, kResult, MAX_SCORE, passing, THRESHOLD, THRESHOLD_ROUND, thresholdResult, type Ranked } from "./logic";

export default function TopKTuner({ onComplete }: GameProps) {
  const [index, setIndex] = useState(0);
  const [points, setPoints] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const rounds = K_ROUND.length + 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={points.map((p) => p / 2)} total={rounds} />
        <p className="text-sm text-soft">
          {index < K_ROUND.length ? `Round 1 of 2 · question ${index + 1} of ${K_ROUND.length}` : "Round 2 of 2 · one threshold"}
        </p>
      </div>
      {index < K_ROUND.length ? (
        <ChooseK
          key={index}
          ranked={K_ROUND[index]}
          onNext={(p) => {
            setPoints([...points, p]);
            setIndex(index + 1);
          }}
        />
      ) : (
        <ChooseThreshold onNext={(p) => onComplete({ score: points.reduce((a, b) => a + b, 0) + p, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{TOY_EMBEDDING_LABEL}</p>
    </div>
  );
}

function ChooseK({ ranked, onNext }: { ranked: Ranked; onNext: (points: number) => void }) {
  const [k, setK] = useState(K.start);
  const [done, setDone] = useState(false);
  const { question, hits, searched } = ranked;
  const result = kResult(ranked, k);

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{question.text}”</p>
      <p className="text-[15px] text-soft">
        Searching {searched}. Send every chunk that holds the answer, with at most one that doesn&apos;t.
      </p>
      <Slider label="Top k" value={k} min={K.min} max={K.max} step={1} onChange={setK} display={`k = ${k}`} disabled={done} />
      <ol tabIndex={0} aria-label="Ranked chunks" className="flex max-h-96 flex-col gap-2 overflow-y-auto rounded-control bg-mist p-2">
        {hits.slice(0, K.max).map((hit) => (
          <li key={hit.item.id} className="rounded-control bg-white">
            <ChunkCard
              chunk={hit.item}
              score={hit.score}
              rank={hit.rank}
              dim={hit.rank > k}
              evidence={done ? question.evidence : []}
              note={<span className="font-semibold">{hit.rank <= k ? "Sent to the model" : "Left out"}</span>}
            />
          </li>
        ))}
      </ol>
      {done && (
        <Feedback
          tone={result.points === 2 ? "good" : result.points === 1 ? "info" : "bad"}
          title={result.points === 2 ? "2 points: everything needed, little else." : result.points === 1 ? "1 point: the answer is in, with extra noise." : "0 points: part of the answer is missing."}
        >
          <p>
            {result.complete
              ? `${result.noise} of the ${k} chunks sent hold nothing you need.`
              : "A chunk that holds the answer was left out, so the model can't give it in full."}{" "}
            The marked sentences hold the answer.
          </p>
        </Feedback>
      )}
      {done ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(result.points)}>
          Next
        </Button>
      ) : (
        <Button data-focus-next className="self-start" onClick={() => setDone(true)}>
          Lock in k
        </Button>
      )}
    </div>
  );
}

function ChooseThreshold({ onNext }: { onNext: (points: number) => void }) {
  const [threshold, setThreshold] = useState(THRESHOLD.start);
  const [done, setDone] = useState(false);
  const result = thresholdResult(threshold);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px]">
        One minimum score serves all five questions. Keep every answer, and let a question with no answer in the help pages
        return nothing.
      </p>
      <Slider
        label="Minimum score"
        value={threshold}
        min={THRESHOLD.min}
        max={THRESHOLD.max}
        step={THRESHOLD.step}
        onChange={(v) => setThreshold(Math.round(v * 100) / 100)}
        display={threshold.toFixed(2)}
        disabled={done}
      />
      <ul className="flex flex-col gap-3">
        {THRESHOLD_ROUND.map((ranked) => {
          const sent = passing(ranked.hits, threshold);
          const ok = holds(ranked, threshold);
          return (
            <li key={ranked.question.id} className="rounded-card border border-line p-3">
              <p className="flex items-start gap-2 font-semibold">
                {done &&
                  (ok ? (
                    <Check aria-label="Handled:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="Not handled:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  ))}
                <span className="min-w-0">{ranked.question.text}</span>
              </p>
              <p className="text-sm text-soft">
                {sent.length === 0 ? "Nothing passes." : `${sent.length} ${sent.length === 1 ? "chunk passes" : "chunks pass"}.`}
              </p>
              <ol className="mt-1 flex flex-col gap-1.5">
                {ranked.hits.slice(0, 3).map((hit) => (
                  <li key={hit.item.id}>
                    <ChunkCard
                      chunk={hit.item}
                      score={hit.score}
                      dim={!sent.includes(hit)}
                      evidence={done ? ranked.question.evidence : []}
                      note={!sent.includes(hit) && <span className="font-semibold">Below the threshold</span>}
                    />
                  </li>
                ))}
              </ol>
            </li>
          );
        })}
      </ul>
      {done && (
        <Feedback
          tone={result.points === 2 ? "good" : result.points === 1 ? "info" : "bad"}
          title={`${result.points} of 2 points.`}
        >
          <p>
            {result.nothingForOutOfScope ? "The kayak question returns nothing." : "The kayak question still returns chunks, so the model may try to answer from them."}{" "}
            {result.evidenceKept ? "Every other question keeps its answer." : "At least one question lost a chunk that holds its answer."}
          </p>
          <p className="mt-1">A threshold that works here may not on other questions or another embedding model. Test it.</p>
        </Feedback>
      )}
      {done ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(result.points)}>
          See your result
        </Button>
      ) : (
        <Button data-focus-next className="self-start" onClick={() => setDone(true)}>
          Lock in the threshold
        </Button>
      )}
    </div>
  );
}
