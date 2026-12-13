"use client";

import { Check as Tick, Play, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { MISSIONS, type Mission } from "./config";
import { check, compose, MAX_SCORE, missionScore, passes, type Check, type Reply } from "./logic";

export default function BriefTheBot({ onComplete }: GameProps) {
  const [seed] = useState(freshSeed);
  const [scores, setScores] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const last = index === MISSIONS.length - 1;

  const next = (score: number) => {
    const all = [...scores, score];
    if (last) return onComplete({ score: all.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    setScores(all);
    setIndex(index + 1);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / 2)} total={MISSIONS.length} label="Mission" />
        <p className="text-right text-sm text-soft">
          Mission {index + 1} of {MISSIONS.length} · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      <Run key={MISSIONS[index].id} mission={MISSIONS[index]} seed={seed + index} last={last} onNext={next} />
    </div>
  );
}

function Run({ mission, seed, last, onNext }: { mission: Mission; seed: number; last: boolean; onNext: (score: number) => void }) {
  const [chips] = useState(() => shuffle([...mission.chips, ...mission.distractors], seededRandom(seed)));
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [result, setResult] = useState<{ reply: Reply; checks: Check[] } | null>(null);
  const [runs, setRuns] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const done = score !== null;

  const toggle = (id: string) => {
    if (done) return;
    const next = new Set(picked);
    if (!next.delete(id)) next.add(id);
    setPicked(next);
    setResult(null);
  };

  const run = () => {
    const reply = compose(mission, picked);
    const checks = check(mission, picked, reply);
    setResult({ reply, checks });
    setRuns(runs + 1);
    if (passes(checks)) setScore(missionScore(runs + 1));
  };

  // The prompt lists the chips in a fixed order, whatever order they were tapped in.
  const lines = [...mission.chips, ...mission.distractors].filter((c) => picked.has(c.id)).map((c) => c.line);

  return (
    <>
      <div>
        <p className="text-lg font-semibold">{mission.title}</p>
        <p>{mission.goal}</p>
        {mission.material && (
          <p className="mt-2 rounded-control border border-dashed border-line-strong px-3 py-2 text-[15px]">
            <span className="font-semibold">You have to hand: </span>
            {mission.material}
          </p>
        )}
      </div>

      <div>
        <p className="text-sm font-semibold text-soft">Your prompt</p>
        <div className="mt-1 rounded-control bg-ink p-3 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap text-white">
          {[mission.task, ...lines].join("\n")}
        </div>
      </div>

      <fieldset>
        <legend className="mb-1 font-semibold">Add to the prompt</legend>
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <GameButton
              key={chip.id}
              state={picked.has(chip.id) ? "selected" : "idle"}
              aria-pressed={picked.has(chip.id)}
              aria-disabled={done}
              onClick={() => toggle(chip.id)}
              className="text-left text-[15px]"
            >
              {chip.label}
            </GameButton>
          ))}
        </div>
      </fieldset>

      {!done && (
        <Button className="self-start" onClick={run}>
          <Play aria-hidden className="size-4" />
          Run
        </Button>
      )}

      {result && (
        <>
          <div>
            <p className="text-sm font-semibold text-soft">Reply</p>
            <ReplyView reply={result.reply} />
          </div>
          <Feedback
            key={runs}
            tone={passes(result.checks) ? "good" : "info"}
            title={
              passes(result.checks)
                ? `Every check passed. ${score} ${score === 1 ? "point" : "points"}.`
                : `${result.checks.filter((c) => c.met).length} of ${result.checks.length} checks passed`
            }
          >
            <ul className="flex flex-col gap-1">
              {result.checks.map((c) => (
                <li key={c.id} className="flex items-start gap-2">
                  {c.met ? (
                    <Tick aria-label="Met:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="Missed:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  <span>
                    <span className="font-semibold">{c.label}.</span> {c.reason}
                  </span>
                </li>
              ))}
            </ul>
          </Feedback>
        </>
      )}

      {done ? (
        <Button data-focus-next className="self-start" onClick={() => onNext(score)}>
          {last ? "See your result" : "Next mission"}
        </Button>
      ) : (
        <button type="button" className="min-h-11 self-start rounded text-sm font-semibold underline underline-offset-4" onClick={() => onNext(0)}>
          Skip this mission
        </button>
      )}
    </>
  );
}

function ReplyView({ reply }: { reply: Reply }) {
  return (
    <div className="mt-1 flex flex-col gap-2 rounded-control border border-line bg-white px-3 py-2">
      {reply.opener.length > 0 && <p>{reply.opener.join(" ")}</p>}
      {reply.bullets ? (
        <ul className="list-disc pl-5">
          {reply.body.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <p>{reply.body.join(" ")}</p>
      )}
      {reply.closer.length > 0 && <p>{reply.closer.join(" ")}</p>}
    </div>
  );
}
