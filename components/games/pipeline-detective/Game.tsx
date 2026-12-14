"use client";

import { useRef, useState } from "react";
import QuestionCard from "@/components/check/QuestionCard";
import ChunkCard from "@/components/rag/ChunkCard";
import Button from "@/components/ui/Button";
import { sentenceById } from "@/data/topics/rag/corpus";
import { covers } from "@/lib/rag/search";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton, { type ChoiceState } from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { MAX_SCORE, ORDER_QUESTION, orderScore, STAGE_LABELS, TRACES, type Stage, type Trace } from "./logic";

const STAGES = Object.keys(STAGE_LABELS) as Stage[];

export default function PipelineDetective({ onComplete }: GameProps) {
  const [traces] = useState(() => shuffle(TRACES, seededRandom(freshSeed())));
  /** The ordering round's points, once it is over. */
  const [ordered, setOrdered] = useState<number | null>(null);
  const [index, setIndex] = useState(-1);
  const [scores, setScores] = useState<number[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const wrong = useRef(0);
  const last = index === traces.length - 1;

  if (index < 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-soft">Round 1 of 2 · the pipeline</p>
        <p className="font-mono text-sm">Documents → … → Answer</p>
        <QuestionCard
          question={ORDER_QUESTION}
          mode="lesson"
          onFirstAnswer={(correct) => (wrong.current = correct ? 0 : 1)}
          onSolved={(how) => setOrdered(orderScore(wrong.current, how === "shown"))}
        />
        {ordered !== null && (
          <>
            <p className="font-semibold">{ordered} of 2 points for the order.</p>
            <Button data-focus-next className="self-start" onClick={() => setIndex(0)}>
              Start round 2
            </Button>
          </>
        )}
      </div>
    );
  }

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={traces.length} label="Trace" />
        <p className="text-sm text-soft">
          Round 2 · trace {index + 1} of {traces.length} · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      <Case
        key={traces[index].id}
        trace={traces[index]}
        last={last}
        onNext={(score) => {
          const all = [...scores, score];
          if (last) return onComplete({ score: (ordered ?? 0) + all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
          setScores(all);
          setIndex(index + 1);
        }}
      />
      <p className="text-sm text-soft">{TOY_EMBEDDING_LABEL}</p>
    </div>
  );
}

function Case({ trace, last, onNext }: { trace: Trace; last: boolean; onNext: (score: number) => void }) {
  const [picked, setPicked] = useState<Stage | null>(null);
  const done = picked !== null;
  const right = picked === trace.broke;
  const found = covers(
    trace.hits.map((h) => h.item),
    trace.evidence,
  );

  const state = (stage: Stage): ChoiceState => {
    if (!done) return "idle";
    return stage === trace.broke ? "correct" : stage === picked ? "wrong" : "dim";
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{trace.question}”</p>
      <p className="text-[15px] text-soft">{trace.clue}</p>
      <div>
        <p className="font-semibold">Retrieved and sent to the model</p>
        <ul className="mt-1 flex flex-col gap-2">
          {trace.hits.map((hit) => (
            <li key={hit.item.id}>
              <ChunkCard chunk={hit.item} score={hit.score} rank={hit.rank} evidence={done ? trace.evidence : []} />
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-control bg-mist px-3 py-2">
        <p className="text-sm font-semibold text-soft">Answer</p>
        <p className="text-[15px]">“{trace.answer}”</p>
      </div>
      <p className="font-semibold">Which stage broke?</p>
      <div role="group" aria-label="Which stage broke?" className="grid gap-2 sm:grid-cols-3">
        {STAGES.map((stage) => (
          <GameButton key={stage} state={state(stage)} aria-disabled={done} onClick={() => !done && setPicked(stage)}>
            {STAGE_LABELS[stage]}
          </GameButton>
        ))}
      </div>
      {done && (
        <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `It was ${STAGE_LABELS[trace.broke]}.`}>
          <p>{trace.why}</p>
          {!found && (
            <p className="mt-1">
              The answer is in: “{trace.evidence.map((id) => sentenceById(id).text).join(" ")}”
            </p>
          )}
        </Feedback>
      )}
      {done && (
        <Button data-focus-next className="self-start" onClick={() => onNext(Number(right))}>
          {last ? "See your result" : "Next trace"}
        </Button>
      )}
    </div>
  );
}
