"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import TokenChip from "@/components/landing/TokenChip";
import Button from "@/components/ui/Button";
import { TOKENIZER_LABEL, preloadTokenizer, tokenize, type Tokenized } from "@/lib/tokenizer";
import Feedback from "../kit/Feedback";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { GUESS_MAX, GUESS_MIN, PHRASES } from "./config";
import { guessScore } from "./logic";

const START_GUESS = 8;

export default function TokenNinja({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [guess, setGuess] = useState(START_GUESS);
  const [result, setResult] = useState<Tokenized | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const index = result ? scores.length - 1 : scores.length;
  const phrase = PHRASES[index];

  useEffect(() => {
    preloadTokenizer().catch(() => setFailed(true));
  }, []);

  const change = (value: number) => setGuess(Math.max(GUESS_MIN, Math.min(GUESS_MAX, value)));

  const lockIn = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const next = await tokenize(phrase.text);
      setScores((s) => [...s, guessScore(guess, next.count)]);
      setResult(next);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    if (scores.length === PHRASES.length) {
      onComplete({ score: scores.reduce((a, b) => a + b, 0), max: PHRASES.length });
      return;
    }
    setResult(null);
    setGuess(START_GUESS);
  };

  const points = result ? guessScore(guess, result.count) : 0;
  const stepper = "grid size-12 shrink-0 place-items-center rounded-control border-2 border-line hover:bg-mist";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores} total={PHRASES.length} label="Phrase" />
        <p className="text-sm text-soft">
          {index + 1} of {PHRASES.length} · {phrase.kind}
        </p>
      </div>
      <p className="font-semibold">How many tokens is this?</p>
      <p className="rounded-control bg-mist px-4 py-3 text-lg break-words">{phrase.text}</p>

      {!result ? (
        <>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="One token fewer" className={stepper} onClick={() => change(guess - 1)}>
              <Minus aria-hidden className="size-5" />
            </button>
            <p className="w-14 text-center text-4xl font-semibold tabular-nums" aria-live="polite">
              {guess}
            </p>
            <button type="button" aria-label="One token more" className={stepper} onClick={() => change(guess + 1)}>
              <Plus aria-hidden className="size-5" />
            </button>
            <input
              type="range"
              aria-label="Your guess"
              min={GUESS_MIN}
              max={GUESS_MAX}
              value={guess}
              onChange={(e) => change(Number(e.target.value))}
              className="h-11 min-w-0 flex-1 accent-intermediate-dark"
            />
          </div>
          <Button className="self-start" onClick={lockIn} disabled={busy}>
            {busy ? "Counting…" : "Lock in my guess"}
          </Button>
          {failed && (
            <p role="alert" className="text-base">
              The tokenizer didn&apos;t load. Check your connection and try again.
            </p>
          )}
        </>
      ) : (
        <>
          <ol className="flex flex-wrap items-start gap-1.5" aria-label="Tokens">
            {result.tokens.map((t, i) => (
              <li key={i} className="motion-safe:animate-chip" style={{ animationDelay: `${i * 30}ms` }}>
                <TokenChip text={t.text} index={i} part={t.part} />
              </li>
            ))}
          </ol>
          <Feedback
            tone={points === 1 ? "good" : points > 0 ? "info" : "bad"}
            title={`${result.count} tokens. You said ${guess}. ${points === 1 ? "Exactly right: 1 point." : points > 0 ? "Close: ½ point." : "No points this time."}`}
          >
            {phrase.note}
          </Feedback>
          <Button data-focus-next className="self-start" onClick={next}>
            {scores.length === PHRASES.length ? "See your result" : "Next phrase"}
          </Button>
        </>
      )}
      <p className="font-mono text-[11px] text-soft">{TOKENIZER_LABEL}</p>
    </div>
  );
}
