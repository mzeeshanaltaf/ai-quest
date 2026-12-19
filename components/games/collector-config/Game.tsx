"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import type { SamplingSettings } from "@/data/topics/ai-observability/collector";
import { announce } from "@/lib/announce";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import Choice from "../kit/Choice";
import GameButton from "../kit/GameButton";
import { countRight } from "../kit/sorting";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BINS, CARDS, headOptions, percentOptions, runSampling, SLOW_NOTE, slowOptions, START, tenantOptions } from "./logic";
import { MAX_SCORE } from "./max";

const RUNS = 3;

function Budget({ onDone }: { onDone: (score: number) => void }) {
  const [s, setS] = useState<SamplingSettings>(START);
  const [outcome, setOutcome] = useState<ReturnType<typeof runSampling> | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= RUNS;
  const finished = best === 3;

  const change = (patch: Partial<SamplingSettings>) => {
    setS((c) => ({ ...c, ...patch }));
    setOutcome(null);
  };
  const replay = () => {
    const next = runSampling(s);
    setOutcome(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(next.targets.map((t) => `${t.met ? "Met" : "Missed"}: ${String(t.text)}.`).join(" "));
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · the sampling budget</p>
      <p>
        Choose what is kept, then replay the day. Head sampling decides when a request starts; the tail policies decide in the Collector once it has finished, and a trace is kept if any of them says so. {SLOW_NOTE} 1 point for
        each target met.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Choice legend="Head sampling in the SDK" options={headOptions} value={s.head} onChange={(v) => change({ head: v })} />
        <fieldset className="flex flex-col gap-3 rounded-control border border-dashed border-line-strong p-3">
          <legend className="px-1 font-semibold">Tail policies in the Collector</legend>
          <GameButton className="self-start" state={s.keepErrors ? "selected" : "idle"} aria-pressed={s.keepErrors} onClick={() => change({ keepErrors: !s.keepErrors })}>
            Keep every trace with an error
          </GameButton>
          <Choice legend="Keep traces with a slow first token" options={slowOptions} value={s.slowMs ?? 0} onChange={(v) => change({ slowMs: v || null })} />
          <Choice legend="Keep a share of everything" options={percentOptions} value={s.percent} onChange={(v) => change({ percent: v })} />
          <Choice legend="Keep everything for a tenant under investigation" options={tenantOptions} value={s.tenant ?? ""} onChange={(v) => change({ tenant: v || null })} />
        </fieldset>
        {!spent && !finished && (
          <Button className="self-start" onClick={replay}>
            <Play aria-hidden className="size-4" /> Replay the day
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {RUNS} · best: {best} of 3 targets
        </p>
      </div>
      {outcome && (
        <>
          <TargetList items={outcome.targets} />
          <p className="text-sm text-soft">{outcome.stored}</p>
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{SIMULATED_TRAFFIC_LABEL}</p>
    </div>
  );
}

export default function CollectorConfig({ onComplete }: GameProps) {
  const [sorted, setSorted] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(sorted === null ? 0 : 1);
  const [cards] = useState(() => shuffle(CARDS, seededRandom(freshSeed())));
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {sorted === null ? (
        <>
          <p className="text-sm text-soft">Round 1 of 2 · app or Collector</p>
          <BinSorter bins={BINS} cards={cards} question="Where is this done?" doneLabel="Start round 2" onDone={(placed) => setSorted(countRight(CARDS, placed))} />
        </>
      ) : (
        <Budget onDone={(s) => onComplete({ score: sorted + s, max: MAX_SCORE })} />
      )}
    </div>
  );
}
