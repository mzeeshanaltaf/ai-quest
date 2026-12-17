"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { answered, type Outcome } from "@/lib/appeng/gateway";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import Choice from "../kit/Choice";
import GameButton from "../kit/GameButton";
import Slider from "../kit/Slider";
import { countRight } from "../kit/sorting";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BINS, CARDS, clock, FALLBACK, highlights, INCIDENT_LABEL, LOOP, MAX_SCORE, OUTAGE, PRIMARY, runDay, TARGET_ANSWERED, TEST_RUNS, type DayOutcome, type Settings } from "./logic";

const WHY: Record<Outcome, string> = {
  ok: "answered",
  cache: "answered from the cache",
  outage: "failed: the provider was down and nothing else was tried",
  quota: "refused: the shared provider quota was used up",
  budget: "stopped: over the tenant's budget",
  policy: "no model this tenant may use was configured",
};

const money = (n: number) => `$${n.toFixed(2)}`;

export default function GatewayConfig({ onComplete }: GameProps) {
  const [sorted, setSorted] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(sorted === null ? 0 : 1);
  const [cards] = useState(() => shuffle(CARDS, seededRandom(freshSeed())));
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {sorted === null ? (
        <>
          <p className="text-sm text-soft">Round 1 of 2 · gateway or app</p>
          <BinSorter bins={BINS} cards={cards} question="Where does this belong?" doneLabel="Start round 2" onDone={(placed) => setSorted(countRight(CARDS, placed))} />
        </>
      ) : (
        <Day onDone={(s) => onComplete({ score: sorted + s, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function targets(o: DayOutcome) {
  const { verdict } = o;
  return [
    { met: verdict.replies, text: `${(verdict.answeredShare * 100).toFixed(1)}% of ordinary requests answered`, target: `at least ${TARGET_ANSWERED * 100}%` },
    { met: verdict.loopStopped, text: `t-bikes spent ${money(o.run.spent["t-bikes"])} this month, against a $5.00 cap`, target: "stopped at its budget" },
    {
      met: verdict.neighboursOk,
      text: verdict.neighboursOk ? "No other tenant was refused by the shared quota" : `${verdict.neighbours.length} requests from other tenants were refused by the shared quota`,
      target: "no other tenant affected",
    },
  ];
}

function Day({ onDone }: { onDone: (score: number) => void }) {
  const [s, setS] = useState<Settings>({ primary: "a-large", fallback: "none", retries: 0, budgets: false, cache: false });
  const [outcome, setOutcome] = useState<DayOutcome | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;

  const change = (patch: Partial<Settings>) => {
    setS((c) => ({ ...c, ...patch }));
    setOutcome(null);
  };
  const replay = () => {
    const next = runDay(s);
    setOutcome(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  const rows = outcome ? Array.from(new Set(highlights(outcome))) : [];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · the incident day</p>
      <p>
        Provider A goes down from {clock(OUTAGE.from)} to {clock(OUTAGE.to)}. At {clock(LOOP.from)} the bike shop (t-bikes, Free plan, $3.90 of its $5 month already spent) deploys a bug that calls the API ten times a
        second for six minutes. The EU retailer t-gear may only use EU-hosted models. Each provider takes 100 calls a minute for everyone. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Choice legend="Primary model" options={PRIMARY.map((o) => ({ value: o.value, label: o.label }))} value={s.primary} onChange={(v) => change({ primary: v as Settings["primary"] })} />
        <Choice legend="Fallback model" options={FALLBACK.map((o) => ({ value: o.value, label: o.label }))} value={s.fallback} onChange={(v) => change({ fallback: v as Settings["fallback"] })} />
        <Slider label="Retries on each model" value={s.retries} min={0} max={3} step={1} display={String(s.retries)} onChange={(v) => change({ retries: v })} />
        <div className="flex flex-wrap gap-2">
          <GameButton state={s.budgets ? "selected" : "idle"} aria-pressed={s.budgets} onClick={() => change({ budgets: !s.budgets })}>
            Per-tenant monthly budgets
          </GameButton>
          <GameButton state={s.cache ? "selected" : "idle"} aria-pressed={s.cache} onClick={() => change({ cache: !s.cache })}>
            Cache repeated questions
          </GameButton>
        </div>
        {!spent && !finished && (
          <Button className="self-start" onClick={replay}>
            Replay the day
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {outcome && (
        <>
          <TargetList items={targets(outcome)} />
          <div role="group" aria-label="Moments from the usage log" className="flex flex-col gap-1.5 text-sm">
            <p className="font-semibold">From the usage log</p>
            <ul className="flex flex-col gap-1">
              {rows.map((r) => (
                <li key={r.request.id} className="flex flex-wrap gap-x-2 rounded-control border border-line px-3 py-1.5">
                  <span className="font-mono">{clock(r.request.at)}</span>
                  <span className="font-mono font-semibold">{r.request.tenant}</span>
                  <span className="min-w-0 flex-1 basis-56">
                    {answered(r) ? `${r.model ?? "cache"}${r.fellBack ? " (the fallback)" : ""}, ${money(r.usd)}` : WHY[r.outcome]}
                    {!r.request.ordinary ? " · from the loop" : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{INCIDENT_LABEL}</p>
    </div>
  );
}
