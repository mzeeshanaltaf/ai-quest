"use client";

import { useEffect, useState } from "react";
import { TOKENIZER_LABEL, tokenize, type Tokenized } from "@/lib/tokenizer";
import TokenChip from "./TokenChip";

export const SAMPLES = [
  { label: "Plain English", text: "Unbelievably, tokenizers split words!" },
  { label: "Long word + emoji", text: "I love 🍕 and antidisestablishmentarianism." },
  { label: "Code", text: "const total = price * 1.175;" },
  { label: "Japanese", text: "こんにちは、世界！" },
];

/** Keeps the chip list short enough to read, and each keystroke cheap. */
const MAX_LENGTH = 300;

/** Live tokenization demo. Loaded with `ssr: false` (see TokenChipperLazy), so state may be anything. */
export default function TokenChipper() {
  const [text, setText] = useState(SAMPLES[0].text);
  const [result, setResult] = useState<Tokenized | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [showIds, setShowIds] = useState(false);

  useEffect(() => {
    // Only the latest keystroke may set the result.
    let stale = false;
    tokenize(text).then(
      (next) => {
        if (stale) return;
        setResult(next);
        setFailed(false);
      },
      () => {
        if (!stale) setFailed(true);
      },
    );
    return () => {
      stale = true;
    };
  }, [text, attempt]);

  const characters = [...text].length;

  return (
    <div className="flex h-full flex-col gap-3.5 rounded-card border border-line bg-white p-4 shadow-lift sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="token-input" className="font-semibold">
          Type something. See what the model reads.
        </label>
        <button
          type="button"
          aria-pressed={showIds}
          onClick={() => setShowIds((v) => !v)}
          className="-my-2 min-h-11 shrink-0 rounded-control px-2 text-sm font-medium text-soft underline underline-offset-4 aria-pressed:text-ink"
        >
          {showIds ? "Hide IDs" : "Show IDs"}
        </button>
      </div>

      <textarea
        id="token-input"
        value={text}
        maxLength={MAX_LENGTH}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        spellCheck={false}
        className="w-full resize-none rounded-control border border-line bg-mist px-3 py-2.5 text-base leading-relaxed focus:bg-white"
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Sample texts">
        {SAMPLES.map((s) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={text === s.text}
            onClick={() => setText(s.text)}
            className="min-h-11 rounded-full border border-line px-3.5 text-sm font-medium transition-colors hover:border-line-strong aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {s.label}
          </button>
        ))}
      </div>

      {failed ? (
        <p role="alert" className="text-sm">
          The tokenizer didn&apos;t load.{" "}
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="min-h-11 font-semibold underline">
            Try again
          </button>
        </p>
      ) : (
        <div className="max-h-56 min-h-24 overflow-y-auto" tabIndex={0} role="region" aria-label="Tokens">
          {!result ? (
            <p className="text-sm text-soft">Loading the tokenizer…</p>
          ) : result.count === 0 ? (
            <p className="text-sm text-soft">Start typing to see tokens.</p>
          ) : (
            <ol className="flex flex-wrap items-start gap-1.5">
              {result.tokens.map((t, i) => (
                // The key changes when the token does, so only new chips animate.
                <li key={`${i}-${t.id}`} className="motion-safe:animate-chip">
                  <TokenChip text={t.text} index={i} part={t.part} id={showIds ? t.id : undefined} />
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-t border-line pt-3">
        <p aria-live="polite" className="tabular-nums">
          <span className="text-2xl font-semibold">{result?.count ?? "–"}</span>{" "}
          <span className="text-soft">
            {result?.count === 1 ? "token" : "tokens"} from {characters} {characters === 1 ? "character" : "characters"}
          </span>
        </p>
        <p className="font-mono text-[11px] leading-snug text-soft">{TOKENIZER_LABEL}</p>
      </div>
    </div>
  );
}
