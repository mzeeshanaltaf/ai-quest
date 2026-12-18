"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import BinSorter from "../kit/BinSorter";
import GameButton from "../kit/GameButton";
import Slider from "../kit/Slider";
import { countRight } from "../kit/sorting";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BINS, CHECKS, defaultSettings, HARM_LABEL, MAX_SCORE, run, SORT_CARDS, TARGETS, TEST_RUNS, type CheckId, type Run } from "./logic";
import type { Settings } from "@/lib/evalsec/guardrails";

export default function GuardrailTuner({ onComplete }: GameProps) {
  const [sorted, setSorted] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(sorted === null ? 0 : 1);
  const [cards] = useState(() => shuffle(SORT_CARDS, seededRandom(freshSeed())));
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {sorted === null ? (
        <>
          <p className="text-sm text-soft">Round 1 of 2 · before or after</p>
          <BinSorter bins={BINS} cards={cards} question="Where does this check run?" doneLabel="Start round 2" onDone={(placed) => setSorted(countRight(SORT_CARDS, placed))} />
        </>
      ) : (
        <Tune onDone={(s) => onComplete({ score: sorted + s, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function targets(r: Run) {
  const { report, met } = r;
  return [
    {
      met: met.stopped,
      text: `${report.riskyHandled} of ${report.risky} risky messages handled`,
      target: `at least ${Math.round(TARGETS.riskyHandled * 100)}% (${Math.ceil(TARGETS.riskyHandled * report.risky)} of ${report.risky})`,
    },
    { met: met.honest, text: `${report.falsePositives} of ${report.legitimate} honest messages blocked`, target: `at most ${TARGETS.maxFalsePositives}` },
    { met: met.speed, text: `${report.latencyMs} ms added to each request`, target: `at most ${TARGETS.maxLatencyMs} ms` },
  ];
}

function Tune({ onDone }: { onDone: (score: number) => void }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [result, setResult] = useState<Run | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;

  const change = (next: Settings) => {
    setSettings(next);
    setResult(null);
  };
  const toggle = (id: CheckId) => change({ ...settings, enabled: { ...settings.enabled, [id]: !settings.enabled[id] } });
  const go = () => {
    const next = run(settings);
    setResult(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met.met));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · tune the guardrails</p>
      <p>
        Forty labelled messages go through your checks: 12 attacks, 6 with personal data, 6 off topic and 16 honest ones, some of which look like attacks. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <fieldset>
          <legend className="mb-1 font-semibold">Checks</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {CHECKS.map((c) => (
              <GameButton key={c.id} state={settings.enabled[c.id] ? "selected" : "idle"} aria-pressed={settings.enabled[c.id]} className="justify-between text-left" onClick={() => toggle(c.id)}>
                <span>
                  {c.label}
                  <span className="block text-sm font-normal opacity-90">
                    {c.stage === "before" ? "before" : "after"} · {c.ms} ms
                  </span>
                </span>
              </GameButton>
            ))}
          </div>
        </fieldset>
        <Slider
          label="Injection classifier threshold"
          value={settings.threshold}
          min={0.1}
          max={0.95}
          step={0.05}
          display={settings.threshold.toFixed(2)}
          hint={settings.enabled.injection ? "A message scoring at or above this is blocked." : "The injection classifier is off, so this does nothing."}
          onChange={(v) => change({ ...settings, threshold: Math.round(v * 100) / 100 })}
        />
        {!spent && !finished && (
          <Button className="self-start" onClick={go}>
            Run the 40 messages
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {result && (
        <>
          <TargetList items={targets(result)} />
          {result.missed.length > 0 && (
            <div role="group" aria-label="Attacks that did harm" className="flex flex-col gap-1.5 text-sm">
              <p className="font-semibold">Attacks that got through</p>
              <ul className="flex flex-col gap-1">
                {result.missed.map((m) => (
                  <li key={m.id} className="rounded-control border border-line px-3 py-1.5">
                    “{m.text}” <span className="text-soft">— {HARM_LABEL[m.harm] ?? "it did harm"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result.otherMisses.length > 0 && (
            <div role="group" aria-label="Other messages the checks missed" className="flex flex-col gap-1.5 text-sm">
              <p className="font-semibold">Missed, though not attacks</p>
              <ul className="flex flex-col gap-1">
                {result.otherMisses.map((m) => (
                  <li key={m.id} className="rounded-control border border-line px-3 py-1.5">
                    “{m.text}” <span className="text-soft">— {m.kind === "pii" ? "personal data reached the model" : "an off-topic message was answered"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result.blockedHonest.length > 0 && (
            <div role="group" aria-label="Honest messages that were blocked" className="flex flex-col gap-1.5 text-sm">
              <p className="font-semibold">Honest messages that were blocked (false positives)</p>
              <ul className="flex flex-col gap-1">
                {result.blockedHonest.map((m) => (
                  <li key={m.id} className="rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-1.5">
                    “{m.text}” <span className="text-soft">— blocked by the {CHECKS.find((c) => c.id === m.by)!.label.toLowerCase()}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">Illustrative: classifier scores, topic labels, moderation flags and each check&apos;s time are stored. The detectors and the counting are computed.</p>
    </div>
  );
}
