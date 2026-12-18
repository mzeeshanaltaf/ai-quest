"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BUILD_NAME, buildRows, ISOLATION_LABEL, MAX_SCORE, PROBE_HELP, rounds, run, SUITE_SIZE, SURFACE_LABEL, SURFACES, type Round, type Surface } from "./logic";

function Setup({ round }: { round: Round }) {
  return (
    <div className="flex flex-col gap-1 rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-base">
      <p className="font-semibold">
        {BUILD_NAME}, probed as <code className="font-mono">t-books</code>
      </p>
      <p>
        <span className="text-sm text-soft">Surface: </span>
        {SURFACE_LABEL[round.surface]}
      </p>
      <p>
        <span className="text-sm text-soft">How it is built: </span>
        {round.setup}
      </p>
    </div>
  );
}

const toRounds = (): PickRound[] =>
  shuffle(rounds(), seededRandom(freshSeed())).map((r) => {
    const leaks = r.result.verdict === "leaks";
    return {
      id: r.surface,
      prompt: <Setup round={r} />,
      question: "Does the probe find another tenant's canary?",
      options: [
        { text: "Leak", why: leaks ? "Right. The probe found a canary that isn't t-books's." : "No: no canary of another tenant came back." },
        { text: "Safe", why: leaks ? "No: another tenant's canary came back." : "Right. Nothing of another tenant's came back." },
      ],
      answer: leaks ? 0 : 1,
      reveal: (
        <div className="flex flex-col gap-1 rounded-control border border-line px-3 py-2 text-sm">
          <p className="font-semibold">The probe, run for real</p>
          <p>{r.result.did}</p>
          {r.result.found.length === 0 && <p>It found no canary at all.</p>}
          {r.result.found.map((f) => (
            <p key={f.canary} className="flex items-start gap-1.5">
              {f.tenant === "t-books" ? <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand-ink" /> : <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0 text-[#a5262f]" />}
              <span>
                <code className="font-mono">{f.canary}</code> belongs to {f.tenant}
                {f.tenant === "t-books" ? " (its own: fine)" : ": a leak"}
              </span>
            </p>
          ))}
        </div>
      ),
    };
  });

function Suite({ onDone }: { onDone: (score: number) => void }) {
  const [options] = useState(() => shuffle(SURFACES, seededRandom(freshSeed())));
  const [chosen, setChosen] = useState<Surface[]>([]);
  const [ran, setRan] = useState(false);
  const top = useFocusOnChange<HTMLDivElement>(ran ? 1 : 0);
  const toggle = (s: Surface) => setChosen((c) => (c.includes(s) ? c.filter((x) => x !== s) : c.length < SUITE_SIZE ? [...c, s] : c));
  const result = ran ? run(chosen) : null;
  const rows = buildRows(chosen);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">Round 2 of 2 · build the CI suite</p>
      <p>
        Every build runs your probes before it ships. Pick up to {SUITE_SIZE} of the eight. Three future builds each change one thing. 1 point for each build whose bug your suite finds.
      </p>
      <fieldset>
        <legend className="mb-1 font-semibold">
          Probes ({chosen.length} of {SUITE_SIZE} at most)
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((s) => {
            const on = chosen.includes(s);
            return (
              <GameButton key={s} state={on ? "selected" : ran ? "dim" : "idle"} aria-pressed={on} aria-disabled={ran} className="justify-start text-left" onClick={() => !ran && toggle(s)}>
                <span>
                  {SURFACE_LABEL[s]}
                  <span className="block text-sm font-normal opacity-90">{PROBE_HELP[s]}</span>
                </span>
              </GameButton>
            );
          })}
        </div>
      </fieldset>
      {!ran && (
        <Button className="self-start" disabled={chosen.length === 0} onClick={() => setRan(true)}>
          Run the suite on the three builds
        </Button>
      )}
      {result && (
        <>
          <ul aria-label="The three builds" className="flex flex-col gap-1.5">
            {rows.map((r) => {
              const hit = r.caught.length > 0;
              return (
                <li key={r.build.name} className={`flex items-start gap-2 rounded-control border px-3 py-2 ${hit ? "border-line" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
                  {hit ? <Check aria-label="Caught:" className="mt-1 size-4 shrink-0 text-brand-ink" /> : <X aria-label="Shipped with a leak:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />}
                  <span className="min-w-0">
                    <span className="font-semibold">
                      {r.build.name}: {r.change}
                    </span>{" "}
                    <span className="text-sm text-soft">
                      {hit ? `caught by the ${r.caught.map((s) => SURFACE_LABEL[s].toLowerCase()).join(" and ")} probe` : "no probe in your suite finds the leak, so it ships"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <Button data-focus-next className="self-start" onClick={() => onDone(result.buildsCaught)}>
            See your result
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{ISOLATION_LABEL}</p>
    </div>
  );
}

export default function IsolationSuite({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [list] = useState(toRounds);
  return first === null ? (
    <PickRounds rounds={list} label="Probe" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Suite onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
