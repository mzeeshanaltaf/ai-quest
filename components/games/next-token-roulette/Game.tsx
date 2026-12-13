"use client";

import { motion } from "motion/react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";
import { freshSeed, hashSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { ROUNDS, SENTENCE, type Candidate, type Choice } from "./config";
import { MAX_SCORE, pickScore, SENTENCE_PICKS, sentenceScore } from "./logic";

const percent = (p: number) => (p < 0.01 ? "<1%" : `${Math.round(p * 100)}%`);

function Bars({ candidates, picked }: { candidates: readonly Candidate[]; picked: string }) {
  const still = useReducedMotionPref();
  return (
    <ul className="flex flex-col gap-1.5" aria-label="Probability of each word">
      {[...candidates]
        .sort((a, b) => b.p - a.p)
        .map((c) => (
          <li key={c.word} className="flex items-center gap-2 text-sm">
            <span className={`w-20 shrink-0 truncate text-right font-mono ${c.word === picked ? "font-bold" : ""}`}>{c.word}</span>
            <span className="h-5 flex-1 overflow-hidden rounded bg-mist">
              <motion.span
                className={`block h-full rounded ${c.word === picked ? "bg-intermediate-dark" : "bg-line-strong"}`}
                initial={still ? false : { width: 0 }}
                animate={{ width: `${Math.max(1, c.p * 100)}%` }}
                transition={{ duration: still ? 0 : 0.6 }}
              />
            </span>
            <span className="w-10 shrink-0 tabular-nums">{percent(c.p)}</span>
          </li>
        ))}
    </ul>
  );
}

function Prompt({ text, added }: { text: string; added: string[] }) {
  return (
    <p className="rounded-control bg-mist px-4 py-3 font-mono text-base leading-relaxed whitespace-pre-wrap">
      {text}
      {added.map((word, i) => (
        <span key={i}>
          {" "}
          <mark className="rounded bg-intermediate-light px-1">{word}</mark>
        </span>
      ))}
      {" …"}
    </p>
  );
}

function Chips({ words, seed, onPick }: { words: readonly string[]; seed: number; onPick: (word: string) => void }) {
  return (
    <div role="group" aria-label="Pick the next word" className="grid grid-cols-2 gap-2">
      {shuffle(words, seededRandom(seed)).map((word) => (
        <GameButton key={word} className="font-mono" onClick={() => onPick(word)}>
          {word}
        </GameButton>
      ))}
    </div>
  );
}

export default function NextTokenRoulette({ onComplete }: GameProps) {
  const [seed] = useState(freshSeed);
  const [scores, setScores] = useState<number[]>([]);
  const [picked, setPicked] = useState<string | null>(null);

  const index = picked === null ? scores.length : scores.length - 1;
  const round = ROUNDS[index];
  const finish = (all: number[]) => onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });

  const header = (
    <div className="flex items-center justify-between gap-3">
      <ProgressDots results={scores} total={MAX_SCORE} />
      <p className="text-sm text-soft">
        Round {Math.min(index + 1, MAX_SCORE)} of {MAX_SCORE} · <span className="font-semibold">Illustrative numbers</span>
      </p>
    </div>
  );

  if (!round) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <Sentence seed={seed} onDone={(points) => finish([...scores, points])} />
      </div>
    );
  }

  const points = picked === null ? 0 : pickScore(round.candidates, picked);

  return (
    <div className="flex flex-col gap-4">
      {header}
      <p className="font-semibold">Which word is the model most likely to write next?</p>
      <Prompt text={round.prompt} added={picked === null ? [] : [picked]} />
      {picked === null ? (
        <Chips
          words={round.candidates.map((c) => c.word)}
          seed={seed ^ hashSeed(round.prompt)}
          onPick={(word) => {
            setPicked(word);
            setScores((s) => [...s, pickScore(round.candidates, word)]);
          }}
        />
      ) : (
        <>
          <Bars candidates={round.candidates} picked={picked} />
          <Feedback
            tone={points === 1 ? "good" : points > 0 ? "info" : "bad"}
            title={points === 1 ? "Top word. 1 point." : points > 0 ? "Second most likely. ½ point." : "Not one of the top two."}
          >
            {round.note}
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => setPicked(null)}>
            Next round
          </Button>
        </>
      )}
    </div>
  );
}

function Sentence({ seed, onDone }: { seed: number; onDone: (points: number) => void }) {
  const [picks, setPicks] = useState<{ node: string; choice: Choice }[]>([]);
  const done = picks.length === SENTENCE_PICKS;
  const node = picks.length === 0 ? SENTENCE.start : picks[picks.length - 1].choice.next;
  const options = node && !done ? SENTENCE.nodes[node] : null;
  const previous = picks[picks.length - 1];
  const points = picks.map((p) => pickScore(SENTENCE.nodes[p.node], p.choice.word));

  return (
    <>
      <p className="font-semibold">
        Now build a sentence, one word at a time. Watch how each pick changes the next list. ({picks.length} of {SENTENCE_PICKS})
      </p>
      <Prompt text={SENTENCE.prompt} added={picks.map((p) => p.choice.word)} />
      {previous && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-soft">
            The odds when you picked “{previous.choice.word}”
            {points[points.length - 1] === 1 ? " (top word)" : points[points.length - 1] > 0 ? " (second)" : ""}
          </p>
          <Bars candidates={SENTENCE.nodes[previous.node]} picked={previous.choice.word} />
        </div>
      )}
      {options && node ? (
        <>
          <p className="text-sm font-semibold text-soft">Pick the next word</p>
          <Chips
            key={node}
            words={options.map((o) => o.word)}
            seed={seed ^ hashSeed(node)}
            onPick={(word) => setPicks((p) => [...p, { node, choice: options.find((o) => o.word === word)! }])}
          />
        </>
      ) : (
        <>
          <Feedback tone="info" title={`Sentence built. ${sentenceScore(points)} of 1 point.`}>
            There was never one plan for the whole sentence. Each word was chosen from the odds left by the words before it.
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(sentenceScore(points))}>
            See your result
          </Button>
        </>
      )}
    </>
  );
}
