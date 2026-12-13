"use client";

import { motion } from "motion/react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";
import { tint } from "@/lib/palette";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import { formatScore, type GameProps } from "../kit/types";
import { corpusScore, merge, pairCounts, totalTokens, type Corpus, type Pair } from "./bpe";
import { LEVELS, MAX_SCORE, type Level } from "./config";

export default function MergeMaster({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [level, setLevel] = useState(0);

  const solved = (points: number) => setScores((s) => [...s, points]);
  const next = () => {
    if (level === LEVELS.length - 1) onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    else setLevel((l) => l + 1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / 3)} total={LEVELS.length} label="Corpus" />
        <p className="text-sm text-soft">{LEVELS[level].title}</p>
      </div>
      <Board key={level} level={LEVELS[level]} last={level === LEVELS.length - 1} onSolved={solved} onNext={next} />
    </div>
  );
}

function Board({
  level,
  last,
  onSolved,
  onNext,
}: {
  level: Level;
  last: boolean;
  onSolved: (points: number) => void;
  onNext: () => void;
}) {
  const still = useReducedMotionPref();
  const [corpus, setCorpus] = useState<Corpus>(level.corpus);
  const [merges, setMerges] = useState(0);
  const [move, setMove] = useState<{ pair: Pair; best: number } | null>(null);

  const tokens = totalTokens(corpus);
  const done = tokens <= level.target;
  const points = corpusScore(merges, level.par);
  // Alphabetical, so the learner has to read the counts to find the biggest.
  const pairs = pairCounts(corpus).sort((a, b) => `${a.left} ${a.right}`.localeCompare(`${b.left} ${b.right}`));

  const choose = (pair: Pair) => {
    const best = Math.max(...pairs.map((p) => p.count));
    const next = merge(corpus, pair.left, pair.right);
    setCorpus(next);
    setMerges(merges + 1);
    setMove({ pair, best });
    if (totalTokens(next) <= level.target) onSolved(corpusScore(merges + 1, level.par));
  };

  return (
    <>
      <p className="font-semibold">
        Merge pairs until the corpus costs {level.target} tokens or fewer, in as few merges as you can.
      </p>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Tokens", tokens],
          ["Target", level.target],
          ["Merges (par " + level.par + ")", merges],
        ].map(([label, value]) => (
          <div key={label} className="rounded-control border border-line px-2 py-1.5">
            <dt className="text-xs text-soft">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="flex flex-col gap-2 rounded-card bg-mist p-3" aria-label="Corpus: each word and how often it appears">
        {corpus.map((word, w) => (
          <li key={w} className="flex items-center gap-3">
            <span className="w-9 shrink-0 text-sm text-soft tabular-nums">×{word.count}</span>
            <span className="flex flex-wrap gap-1 font-mono text-lg">
              {word.pieces.map((piece, i) => {
                const colors = tint(piece.length - 1);
                return (
                  <motion.span
                    key={`${i}-${piece}`}
                    layout={!still}
                    initial={still ? false : { scale: 0.7 }}
                    animate={{ scale: 1 }}
                    className="min-w-8 rounded-md border-b-2 px-2 py-0.5 text-center"
                    style={{ background: colors.light, borderColor: colors.dark }}
                  >
                    {piece}
                  </motion.span>
                );
              })}
            </span>
          </li>
        ))}
      </ul>

      {move && (
        <div>
          <Feedback
            tone={move.pair.count === move.best ? "good" : "info"}
            title={`Merged ${move.pair.left} + ${move.pair.right}, seen ${move.pair.count} times.`}
          >
            {move.pair.count === move.best
              ? "That was a most frequent pair, which is what BPE picks: it saves the most tokens."
              : `There was a pair seen ${move.best} times. BPE takes the most frequent one, because it saves the most tokens.`}
          </Feedback>
        </div>
      )}

      {!done ? (
        <div>
          <p className="mb-2 text-sm font-semibold text-soft">Neighbouring pairs and how often each appears</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {pairs.map((pair) => (
              <GameButton key={`${pair.left} ${pair.right}`} className="justify-between font-mono" onClick={() => choose(pair)}>
                <span>
                  {pair.left} + {pair.right}
                </span>
                <span className="text-soft tabular-nums">{pair.count}</span>
              </GameButton>
            ))}
          </div>
        </div>
      ) : (
        <>
          <Feedback tone={points === 3 ? "good" : "info"} title={`Target reached in ${merges} merges. ${formatScore(points)} of 3 points.`}>
            {points === 3
              ? "That is par. A real tokenizer learns tens of thousands of merges this way, from far more text."
              : `Par is ${level.par}. Always taking the most frequent pair gets there.`}
          </Feedback>
          <Button data-focus-next className="self-start" onClick={onNext}>
            {last ? "See your result" : "Next corpus"}
          </Button>
        </>
      )}
    </>
  );
}
