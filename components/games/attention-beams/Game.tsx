"use client";

/** Ported from Pathfinder's `AttentionBeams`, with a round that orders the pipeline added. */
import { motion } from "motion/react";
import { ArrowRight, Check, Lock, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import QuestionCard from "@/components/check/QuestionCard";
import Button from "@/components/ui/Button";
import { useReducedMotionPref } from "@/hooks/useReducedMotionPref";
import Feedback from "../kit/Feedback";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { GENERATION, PIPELINE, PIPELINE_WHY, ROUNDS, type AttentionRound } from "./config";
import { answerOf, attentionScore, isMasked, MAX_SCORE, PIPELINE_POINTS } from "./logic";

type Stage = "attention" | "pipeline" | "loop";

export default function AttentionBeams({ onComplete }: GameProps) {
  const [stage, setStage] = useState<Stage>("attention");
  const [picks, setPicks] = useState<number[]>([]);
  const [round, setRound] = useState(0);
  const [points, setPoints] = useState<number | null>(null);
  const firstTry = useRef(false);
  const top = useFocusOnChange<HTMLDivElement>(`${stage}-${round}`);

  const dots: number[] = ROUNDS.slice(0, picks.length).map((r, i) => (picks[i] === answerOf(r) ? 1 : 0));
  if (points !== null) dots.push(points / PIPELINE_POINTS.first);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={dots} total={ROUNDS.length + 1} />
        <p className="text-right text-sm text-soft">
          {stage === "attention" ? `Sentence ${round + 1} of ${ROUNDS.length}` : stage === "pipeline" ? "Build the pipeline" : "Watch it write"}
          {" · "}
          <span className="font-semibold">Illustrative numbers</span>
        </p>
      </div>

      {stage === "attention" && (
        <Sentence
          key={round}
          round={ROUNDS[round]}
          pick={picks[round]}
          onPick={(i) => setPicks((all) => [...all, i])}
          last={round === ROUNDS.length - 1}
          onNext={() => (round === ROUNDS.length - 1 ? setStage("pipeline") : setRound(round + 1))}
        />
      )}

      {stage === "pipeline" && (
        <>
          <p>Put the five stages a Transformer goes through in order. Right first time is worth 2 points.</p>
          <QuestionCard
            question={{ type: "order", question: "From text to the next token", items: PIPELINE, why: PIPELINE_WHY }}
            mode="lesson"
            onFirstAnswer={(correct) => {
              firstTry.current = correct;
            }}
            onSolved={(how) =>
              setPoints(how === "shown" ? PIPELINE_POINTS.shown : firstTry.current ? PIPELINE_POINTS.first : PIPELINE_POINTS.retry)
            }
          />
          {points !== null && (
            <Button data-focus-next className="self-start" onClick={() => setStage("loop")}>
              Watch it write
              <ArrowRight aria-hidden className="size-4" />
            </Button>
          )}
        </>
      )}

      {stage === "loop" && <Generation onFinish={() => onComplete({ score: attentionScore(picks, points ?? 0), max: MAX_SCORE })} />}
    </div>
  );
}

function Sentence({
  round,
  pick,
  onPick,
  last,
  onNext,
}: {
  round: AttentionRound;
  pick: number | undefined;
  onPick: (index: number) => void;
  last: boolean;
  onNext: () => void;
}) {
  const answer = answerOf(round);
  const done = pick !== undefined;
  const query = round.tokens[round.query];

  return (
    <>
      <p>
        {round.causal && <strong className="font-semibold">Causal mask: no peeking ahead. </strong>}
        Tap the word that <span className="rounded bg-intermediate-light px-1.5 font-semibold">{query}</span> pays the most attention
        to.{round.causal && " As in GPT, the words after it are hidden."}
      </p>

      <div role="group" aria-label="Sentence" className="flex flex-wrap justify-center gap-1.5 rounded-card border border-line bg-mist p-3">
        {round.tokens.map((token, i) => {
          const isQuery = i === round.query;
          const masked = isMasked(round, i);
          const locked = done || isQuery || masked;
          const tone = isQuery
            ? "border-ink border-dashed bg-intermediate-light"
            : done && i === answer
              ? "border-brand-dark bg-brand-light"
              : done && i === pick
                ? "border-[#e0606a] bg-[#ffe9e8]"
                : masked
                  ? "border-line bg-mist text-soft"
                  : "border-line-strong bg-white enabled:hover:border-ink";
          return (
            <button
              key={i}
              type="button"
              aria-disabled={locked}
              aria-label={masked ? `${token} (masked: a later word)` : isQuery ? `${token} (the highlighted word)` : token}
              onClick={() => !locked && onPick(i)}
              className={`grid min-h-11 min-w-11 place-items-center rounded-control border-2 px-2.5 text-base font-semibold aria-disabled:cursor-default ${tone}`}
            >
              {masked ? (
                <Lock aria-hidden className="size-4" />
              ) : (
                <span className="flex items-center gap-1">
                  {done && i === answer && <Check aria-label="Answer:" className="size-4" />}
                  {done && i === pick && i !== answer && <X aria-label="Your pick:" className="size-4" />}
                  {token}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {done && (
        <>
          <Beams round={round} pick={pick} />
          <div>
            <Feedback tone={pick === answer ? "good" : "bad"} title={pick === answer ? `Yes: “${round.tokens[answer]}”` : `It's “${round.tokens[answer]}”`}>
              {round.explain}
            </Feedback>
          </div>
          <Button data-focus-next className="self-start" onClick={onNext}>
            {last ? "Build the pipeline" : "Next sentence"}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </>
      )}
    </>
  );
}

/** The highlighted token on the left, every token on the right; beam width is the weight. */
function Beams({ round, pick }: { round: AttentionRound; pick: number }) {
  const still = useReducedMotionPref();
  const ROW = 28;
  const height = round.tokens.length * ROW + 8;
  const middle = height / 2;
  const answer = answerOf(round);
  const rowY = (i: number) => 4 + i * ROW + ROW / 2;
  const strongest = round.tokens
    .map((token, i) => ({ token, weight: round.weights[i] }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)
    .map((t) => `${t.token} ${Math.round(t.weight * 100)}%`)
    .join(", ");

  return (
    <svg
      viewBox={`0 0 320 ${height}`}
      role="img"
      aria-label={`Attention from “${round.tokens[round.query]}”. Strongest: ${strongest}.`}
      className="mx-auto block w-full max-w-90"
    >
      {round.tokens.map((_, i) =>
        isMasked(round, i) ? null : (
          <motion.path
            key={i}
            d={`M92,${middle} C150,${middle} 150,${rowY(i)} 196,${rowY(i)}`}
            fill="none"
            className={i === answer ? "stroke-brand-dark" : "stroke-[#82bdf2]"}
            strokeOpacity={Math.min(1, 0.35 + round.weights[i])}
            strokeWidth={1.5 + round.weights[i] * 22}
            strokeLinecap="round"
            initial={still ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, delay: i * 0.05 }}
          />
        ),
      )}
      <rect x="6" y={middle - 15} width="86" height="30" rx="9" className="fill-intermediate-light stroke-ink" strokeWidth="2" />
      <text x="49" y={middle + 5} textAnchor="middle" fontSize="14" fontWeight="600" className="fill-ink">
        {round.tokens[round.query]}
      </text>
      {round.tokens.map((token, i) => {
        const masked = isMasked(round, i);
        const box =
          i === answer ? "fill-brand-light stroke-brand-dark" : i === pick ? "fill-[#ffe9e8] stroke-[#e0606a]" : "fill-white stroke-line-strong";
        return (
          <g key={i} opacity={masked ? 0.45 : 1}>
            <rect x="196" y={rowY(i) - 11} width="76" height="22" rx="7" className={box} strokeWidth="1.5" />
            <text x="234" y={rowY(i) + 4.5} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-ink">
              {masked ? "masked" : token}
            </text>
            {!masked && (
              <text x="278" y={rowY(i) + 4.5} fontSize="11" fontWeight={i === answer ? "700" : "400"} className="fill-ink">
                {Math.round(round.weights[i] * 100)}%{i === answer ? " ✓" : i === pick ? " ✗" : ""}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const PHASES = [
  "Attention: each token gathers context from the earlier ones",
  "Feed-forward, then probabilities for the next token",
  "Pick a token and append it",
];
const PHASE_MS = 1100;
const TICKS = GENERATION.steps.length * PHASES.length;

/** The closing loop: attend, predict, append, repeat. With reduced motion the learner steps it. */
function Generation({ onFinish }: { onFinish: () => void }) {
  const still = useReducedMotionPref();
  const [tick, setTick] = useState(0);
  const done = tick >= TICKS;
  const step = Math.min(GENERATION.steps.length - 1, Math.floor(tick / PHASES.length));
  const phase = tick % PHASES.length;
  const appended = GENERATION.steps.slice(0, Math.floor(tick / PHASES.length) + (phase === 2 ? 1 : 0)).map((s) => s.pick);

  useEffect(() => {
    if (done || still) return;
    const timer = setTimeout(() => setTick((n) => n + 1), PHASE_MS);
    return () => clearTimeout(timer);
  }, [tick, done, still]);

  return (
    <>
      <p>Now the same steps in a loop: this is how a model writes, one token at a time.</p>
      <p aria-live="polite" className="flex min-h-14 flex-wrap items-center gap-1.5 rounded-card border border-line bg-mist p-3">
        {[...GENERATION.prompt, ...appended].map((token, i) => (
          <span
            key={i}
            className={`rounded-md border-b-2 px-2 py-0.5 font-mono text-sm ${
              i >= GENERATION.prompt.length
                ? "border-brand-dark bg-brand-light"
                : !done && phase === 0
                  ? "border-advanced-dark bg-advanced-light"
                  : "border-line-strong bg-white"
            }`}
          >
            {token}
          </span>
        ))}
      </p>

      {!done ? (
        <div className="rounded-card border border-line p-3">
          <p className="text-sm font-semibold text-soft">
            Token {step + 1} of {GENERATION.steps.length}
          </p>
          <ol className="mt-1 flex flex-col gap-1">
            {PHASES.map((text, i) => (
              <li key={text} aria-current={i === phase ? "step" : undefined} className={`text-base ${i === phase ? "font-semibold" : "text-soft"}`}>
                {i + 1}. {text}
              </li>
            ))}
          </ol>
          {phase >= 1 && (
            <ul className="mt-2 flex flex-col gap-1" aria-label="Next-token probabilities">
              {GENERATION.steps[step].candidates.map(([token, p]) => (
                <li key={token} className="flex items-center gap-2 text-sm">
                  <span className="w-20 shrink-0 text-right font-mono">{token}</span>
                  <span aria-hidden className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-mist">
                    <span
                      className={`block h-full rounded-full ${token === GENERATION.steps[step].pick && phase === 2 ? "bg-brand-dark" : "bg-[#82bdf2]"}`}
                      style={{ width: `${p * 100}%` }}
                    />
                  </span>
                  <span className="w-10 shrink-0 text-right tabular-nums">{Math.round(p * 100)}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <Feedback tone="info" title="That is autoregressive generation">
          Each new token is predicted from all the tokens before it, appended and fed back in, until an end token or a length limit.
        </Feedback>
      )}

      <div className="flex flex-wrap gap-3">
        {!done && still && (
          <Button variant="secondary" onClick={() => setTick(tick + 1)}>
            Next step
          </Button>
        )}
        {done ? (
          <Button variant="secondary" onClick={() => setTick(0)}>
            <RotateCcw aria-hidden className="size-4" />
            Replay the loop
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setTick(TICKS)}>
            Skip to the end
          </Button>
        )}
        <Button data-focus-next={done || undefined} onClick={onFinish}>
          See your result
        </Button>
      </div>
    </>
  );
}
