"use client";

import { motion } from "motion/react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { FACTS, formatAsOf } from "@/data/facts";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { MATCHES, QUESTIONS, RATES, type Match, type Request } from "./config";
import { cost, formatCost, formatSeconds, MAX_SCORE, timing, winner, type Side } from "./model";

const fmt = (n: number) => n.toLocaleString("en-US");
/** The slower request of a match-up takes this long to draw, whatever its real time. */
const RACE_SECONDS = 2.5;
const NAMES: Record<Side, string> = { a: "Request A", b: "Request B" };

export default function LatencyRace({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const [picked, setPicked] = useState<Side | null>(null);

  const index = picked === null ? scores.length : scores.length - 1;
  const match = MATCHES[index];
  const last = index === MATCHES.length - 1;
  const right = picked !== null && picked === winner(match);

  const next = () => {
    if (last) onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    else setPicked(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores} total={MATCHES.length} label="Match-up" />
        <p className="text-sm text-soft">
          {index + 1} of {MATCHES.length} · <span className="font-semibold">Illustrative numbers</span>
        </p>
      </div>

      <p className="text-lg font-semibold">{QUESTIONS[match.metric]}</p>

      <div role="group" aria-label="Pick a request" className="grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((side) => (
          <GameButton
            key={side}
            state={picked === null ? "idle" : side === winner(match) ? "correct" : picked === side ? "wrong" : "dim"}
            aria-disabled={picked !== null}
            className="flex-col gap-1 py-3"
            onClick={() => {
              if (picked !== null) return;
              setPicked(side);
              setScores((s) => [...s, side === winner(match) ? 1 : 0]);
            }}
          >
            <span>{NAMES[side]}</span>
            <span className="text-sm font-normal tabular-nums">{fmt(match[side].input)} tokens in</span>
            <span className="text-sm font-normal tabular-nums">{fmt(match[side].output)} tokens out</span>
          </GameButton>
        ))}
      </div>

      {picked !== null && (
        <>
          <Race key={index} match={match} />
          <div>
            <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `Not this time: it is ${NAMES[winner(match)]}.`}>
              {match.note}
            </Feedback>
          </div>
          <Button data-focus-next className="self-start" onClick={next}>
            {last ? "See your result" : "Next match-up"}
          </Button>
        </>
      )}

      <p className="text-sm text-soft">
        Speeds are made up: about {fmt(RATES.prefill)} input and {RATES.decode} output tokens a second. Example price as of{" "}
        {formatAsOf(FACTS.examplePrice.asOf)}: ${FACTS.examplePrice.inputPerMillion} per million input tokens, $
        {FACTS.examplePrice.outputPerMillion} per million output.
      </p>
    </div>
  );
}

/** Both requests run side by side: reading the prompt (light), then writing the answer (dark). */
function Race({ match }: { match: Match }) {
  const still = useReducedMotionPref();
  const longest = Math.max(timing(match.a).total, timing(match.b).total);

  const lane = (side: Side) => {
    const request: Request = match[side];
    const { firstToken, total } = timing(request);
    const reading = firstToken / longest;
    const writing = (total - firstToken) / longest;
    return (
      <li key={side}>
        <p className="flex flex-wrap justify-between gap-x-3 text-sm">
          <span className="font-semibold">{NAMES[side]}</span>
          <span className="tabular-nums">
            first token {formatSeconds(firstToken)} · done {formatSeconds(total)} · {formatCost(cost(request))}
          </span>
        </p>
        <div aria-hidden className="mt-1 flex h-4 overflow-hidden rounded-full bg-mist">
          <motion.span
            className="h-full bg-advanced"
            initial={still ? false : { width: 0 }}
            animate={{ width: `${reading * 100}%` }}
            transition={{ duration: still ? 0 : reading * RACE_SECONDS, ease: "linear" }}
          />
          <motion.span
            className="h-full bg-intermediate-dark"
            initial={still ? false : { width: 0 }}
            animate={{ width: `${writing * 100}%` }}
            transition={{ duration: still ? 0 : writing * RACE_SECONDS, delay: still ? 0 : reading * RACE_SECONDS, ease: "linear" }}
          />
        </div>
      </li>
    );
  };

  return (
    <div>
      <ul className="flex flex-col gap-3">
        {lane("a")}
        {lane("b")}
      </ul>
      <p className="mt-2 flex gap-4 text-sm text-soft">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-sm bg-advanced" /> Reading the prompt
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-sm bg-intermediate-dark" /> Writing the answer
        </span>
      </p>
    </div>
  );
}
