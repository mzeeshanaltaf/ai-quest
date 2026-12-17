"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import type { LeverId } from "@/lib/appeng/cost";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BASELINE, BUDGET_TARGETS, EVAL_LABEL, LEVER_IDS, LEVERS, MAX_LEVERS, MAX_SCORE, PROFILES, runLevers, TEST_RUNS, type LeverRun } from "./logic";

const money = (n: number) => `$${n.toFixed(2)}`;
const percent = (share: number) => `${Math.round(share * 100)}%`;

export default function BudgetCutter({ onComplete }: GameProps) {
  const [stage, setStage] = useState<{ n: 1 | 2; points: number }>({ n: 1, points: 0 });
  const top = useFocusOnChange<HTMLDivElement>(stage.n);
  const [rounds] = useState<PickRound[]>(() => {
    const rng = seededRandom(freshSeed());
    return PROFILES.map((p) => {
      const options = shuffle(p.options, rng);
      return {
        id: p.id,
        prompt: (
          <p className="rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3">
            <span className="block text-lg font-semibold">{p.title}</span>
            <span className="block text-[15px]">{p.about}</span>
          </p>
        ),
        question: "Which lever do you pull first?",
        options: options.map((o) => ({ text: o.text, why: o.why })),
        answer: options.findIndex((o) => o === p.options[0]),
      };
    });
  });

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {stage.n === 1 ? (
        <PickRounds heading="Round 1 of 2" label="Profile" doneLabel="Start round 2" rounds={rounds} onDone={(s) => setStage({ n: 2, points: s })} />
      ) : (
        <Cut onDone={(s) => onComplete({ score: stage.points + s, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function targets(run: LeverRun) {
  const { verdict, result } = run;
  return [
    { met: verdict.cost, text: `${money(result.per1000)} per 1,000 conversations, ${percent(verdict.cutShare)} less than ${money(BASELINE.per1000)}`, target: `cut by at least ${percent(BUDGET_TARGETS.cutShare)}` },
    { met: verdict.quality, text: `Quality ${result.qualityPercent.toFixed(1)}%, down ${verdict.qualityLost.toFixed(1)} points from ${BASELINE.qualityPercent.toFixed(1)}%`, target: `down at most ${BUDGET_TARGETS.qualityPoints} points` },
    { met: verdict.latency, text: `95th percentile ${result.p95.toFixed(1)} s, against ${BASELINE.p95.toFixed(1)} s before`, target: "no slower than before" },
  ];
}

function Cut({ onDone }: { onDone: (score: number) => void }) {
  const [picked, setPicked] = useState<LeverId[]>([]);
  const [run, setRun] = useState<LeverRun | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;

  const toggle = (id: LeverId) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_LEVERS ? [...p, id] : p));
    setRun(null);
  };
  const go = () => {
    const next = runLevers(picked);
    setRun(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · Acme Assist costs {money(BASELINE.per1000)} per 1,000 conversations, all on the large model</p>
      <p>
        Choose up to {MAX_LEVERS} of the 8 levers. They are tried on the 40-request evaluation set, and they interact. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <div role="group" aria-label="Levers" className="flex flex-col gap-2">
          {LEVER_IDS.map((id) => {
            const on = picked.includes(id);
            return (
              <GameButton
                key={id}
                state={on ? "selected" : "idle"}
                aria-pressed={on}
                aria-disabled={!on && picked.length >= MAX_LEVERS}
                className="w-full justify-start text-left font-medium"
                onClick={() => toggle(id)}
              >
                <span className="block">{LEVERS[id].label}</span>
                <span className="block text-sm font-normal text-soft">{LEVERS[id].does}</span>
              </GameButton>
            );
          })}
        </div>
        <p className="text-sm text-soft">
          {picked.length} of {MAX_LEVERS} chosen
        </p>
        {!spent && !finished && (
          <Button className="self-start" disabled={picked.length === 0} onClick={go}>
            Run the evaluation set
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {run && (
        <>
          <TargetList items={targets(run)} />
          <div className="text-sm">
            <p className="font-semibold">What each lever brought, per 1,000 conversations</p>
            <ul className="mt-1 flex flex-col gap-1">
              {run.contributions.map((c) => (
                <li key={c.lever} className="flex flex-wrap gap-x-2 rounded-control border border-line px-3 py-1.5">
                  <span className="min-w-0 flex-1 basis-56 font-semibold">{LEVERS[c.lever].label}</span>
                  <span className="tabular-nums">
                    saves {money(c.alone)} alone, {money(c.inSet)} in this set
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-soft">Levers overlap: a cache and routing shrink the same requests, and prompt caching saves less once the prompt is trimmed.</p>
          </div>
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{EVAL_LABEL} Prices are Illustrative.</p>
    </div>
  );
}
