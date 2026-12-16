"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { CHAT_BUDGET, LONG_CHAT, SNIPPETS } from "@/data/topics/ai-agents/chats";
import { trim, type Strategy } from "@/lib/agents/memory";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BINS, MAX_SCORE, sortScore, STRATEGIES, tryStrategy } from "./logic";

/** How big the whole conversation is, untrimmed. */
const FULL = trim({ turns: LONG_CHAT, budget: Infinity, summary: "", pinned: [] }, "drop-oldest").tokens;

export default function RememberThis({ onComplete }: GameProps) {
  const [cards] = useState(() => shuffle(SNIPPETS, seededRandom(freshSeed())));
  const [sorted, setSorted] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(sorted);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">{sorted === null ? "Round 1 of 2 · what should Acme's agent keep?" : "Round 2 of 2 · a chat that no longer fits"}</p>
      {sorted === null ? (
        <BinSorter
          bins={BINS}
          cards={cards}
          question="A customer says this. What should happen to it?"
          doneLabel="Start round 2"
          onDone={(placed) => setSorted(sortScore(placed))}
        />
      ) : (
        <Trim onDone={(score) => onComplete({ score: sorted + score, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function Trim({ onDone }: { onDone: (score: number) => void }) {
  const [picked, setPicked] = useState<Strategy | null>(null);
  const result = picked ? tryStrategy(picked) : null;

  const pick = (strategy: Strategy) => {
    if (picked) return;
    setPicked(strategy);
    const tried = tryStrategy(strategy);
    announce(tried.questions.map((q) => `${q.question} ${q.kept ? "Still answerable." : "The fact was lost."}`).join(" "));
  };

  return (
    <div className="flex flex-col gap-3">
      <p>
        This history is about {FULL} tokens and only {CHAT_BUDGET} fit. Pick one way to trim it. Then three follow-up questions
        check what survived: 1 point for each.
      </p>
      <ol aria-label="The conversation" className="flex flex-col gap-1">
        {LONG_CHAT.map((turn) => (
          <li key={turn.id} className="rounded border border-line px-2 py-1 text-sm">
            <span className="font-semibold capitalize">{turn.who}: </span>
            {turn.text}
          </li>
        ))}
      </ol>
      <div role="group" aria-label="How to trim it" className="flex flex-col gap-2">
        {STRATEGIES.map((s) => (
          <GameButton key={s.id} state={picked === s.id ? "selected" : picked ? "dim" : "idle"} aria-disabled={picked !== null} onClick={() => pick(s.id)}>
            {s.label}
          </GameButton>
        ))}
      </div>

      {result && (
        <>
          <div className="rounded-card border-2 border-ink p-3">
            <p className="font-semibold">What the model now reads (about {result.context.tokens} tokens)</p>
            <div className="mt-1 flex flex-col gap-1 text-sm">
              {result.context.pinned.map((pin) => (
                <p key={pin} className="rounded bg-intermediate-light/50 px-2 py-0.5 font-mono text-xs">
                  {pin}
                </p>
              ))}
              {result.context.summary && <p className="rounded bg-advanced-light/50 px-2 py-1">{result.context.summary}</p>}
              {result.context.kept.map((turn) => (
                <p key={turn.id} className="rounded border border-line px-2 py-1">
                  <span className="font-semibold capitalize">{turn.who}: </span>
                  {turn.text}
                </p>
              ))}
            </div>
          </div>
          <ul aria-label="Follow-up questions" className="flex flex-col gap-1.5">
            {result.questions.map((q) => (
              <li key={q.id} className="flex items-start gap-2 rounded-control border border-line px-3 py-2">
                {q.kept ? (
                  <Check aria-label="Answerable:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                ) : (
                  <X aria-label="Lost:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                )}
                <span>
                  {q.question} <span className="text-sm text-soft">{q.kept ? `“${q.value}” is still there` : `“${q.value}” is gone`}</span>
                </span>
              </li>
            ))}
          </ul>
          <Feedback tone={result.score === 3 ? "good" : "info"} title={`${result.score} of 3 points.`}>
            <p>
              {picked === "pin"
                ? "Fields kept by code survive any trimming. The summary carries the gist, and the pins carry the exact facts."
                : picked === "summarise"
                  ? "A summary keeps the gist and drops details such as the order number. Pinning those in state would have kept them."
                  : "Dropping old turns is cheap, and whatever was said early is simply gone."}
            </p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(result.score)}>
            See your result
          </Button>
        </>
      )}
    </div>
  );
}
