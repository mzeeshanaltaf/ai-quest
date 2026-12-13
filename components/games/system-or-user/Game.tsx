"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BINS, CARDS, CASES, type FixCase } from "./config";
import { MAX_SCORE, sortScore } from "./logic";

export default function SystemOrUser({ onComplete }: GameProps) {
  const [order] = useState(() => shuffle(CARDS, seededRandom(freshSeed())));
  /** The sorting score, once round 1 is done. */
  const [sorted, setSorted] = useState<number | null>(null);
  const [fixes, setFixes] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(sorted === null ? -1 : index);
  const last = index === CASES.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      {sorted === null ? (
        <>
          <p className="text-sm text-soft">Round 1 of 2 · Sort each sentence from Acme Outdoor&apos;s support app.</p>
          <BinSorter
            bins={BINS}
            cards={order}
            doneLabel="Go to round 2"
            onDone={(placed) => setSorted(sortScore(placed))}
          />
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <ProgressDots results={fixes} total={CASES.length} label="Conversation" />
            <p className="text-right text-sm text-soft">
              Round 2 of 2 · Conversation {index + 1} of {CASES.length} · <span className="font-semibold">Simulated responses</span>
            </p>
          </div>
          <Conversation
            key={CASES[index].id}
            item={CASES[index]}
            last={last}
            onNext={(point) => {
              const all = [...fixes, point];
              if (last) return onComplete({ score: sorted + all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
              setFixes(all);
              setIndex(index + 1);
            }}
          />
        </>
      )}
    </div>
  );
}

function Conversation({ item, last, onNext }: { item: FixCase; last: boolean; onNext: (point: number) => void }) {
  const [point, setPoint] = useState<number | null>(null);
  return (
    <>
      <p className="text-lg font-semibold">{item.title}: something went wrong</p>
      <dl className="flex flex-col gap-2 text-[15px]">
        <Line term="System instruction" tone="border-advanced-dark bg-advanced-light/40">
          {item.system}
        </Line>
        <Line term="User" tone="border-line bg-white">
          {item.user}
        </Line>
        <Line term="Reply" tone="border-[#e0606a] bg-[#ffe9e8]">
          {item.reply}
        </Line>
      </dl>
      <PickOne label="What is the best fix?" options={item.options} answer={item.answer} onPick={(right) => setPoint(right ? 1 : 0)} />
      {point !== null && (
        <Button data-focus-next className="self-start" onClick={() => onNext(point)}>
          {last ? "See your result" : "Next conversation"}
        </Button>
      )}
    </>
  );
}

function Line({ term, tone, children }: { term: string; tone: string; children: string }) {
  return (
    <div className={`rounded-control border px-3 py-2 ${tone}`}>
      <dt className="text-sm font-semibold">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}
