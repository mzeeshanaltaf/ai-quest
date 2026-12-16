"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { COURIER_LOAD, SETTING_RANGES, START_SETTINGS } from "@/data/topics/ai-agents/failures";
import type { LoadResult, LoadSettings } from "@/lib/agents/retry";
import { announce } from "@/lib/announce";
import GameButton from "../kit/GameButton";
import PickRounds from "../kit/PickRounds";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { failureRounds, MAX_SCORE, runLoad, targetsMet, TEST_RUNS } from "./logic";

export default function RetryTuner({ onComplete }: GameProps) {
  const [rounds] = useState(failureRounds);
  const [judged, setJudged] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(judged);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {judged === null ? (
        <PickRounds
          heading="Round 1 of 2"
          label="Failure"
          doneLabel="Start round 2"
          rounds={rounds.map(({ item, call, options, answer }) => ({
            id: item.id,
            options,
            answer,
            question: "What should your code do?",
            prompt: (
              <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
                <p className="font-mono text-xs leading-relaxed wrap-anywhere">{call}</p>
                <p className="mt-1 text-lg">{item.error}</p>
              </div>
            ),
          }))}
          onDone={setJudged}
        />
      ) : (
        <Tune onDone={(score) => onComplete({ score: judged + score, max: MAX_SCORE })} />
      )}
    </div>
  );
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

function targets(result: LoadResult) {
  return [
    {
      met: result.met.success,
      text: `${percent(result.successRate)} succeeded within ${COURIER_LOAD.deadlineSeconds} s`,
      target: `at least ${percent(COURIER_LOAD.successTarget)}`,
    },
    {
      met: result.met.peak,
      text: `${result.peakRetries} retries in the busiest second`,
      target: `at most ${COURIER_LOAD.retryLimit}`,
    },
    {
      met: result.met.duplicates,
      text: result.duplicates === 1 ? "1 refund paid twice" : `${result.duplicates} refunds paid again`,
      target: "none",
    },
  ];
}

/** Retries arriving each second, so a crowd that moves together shows as a spike. */
function Arrivals({ result }: { result: LoadResult }) {
  const last = result.perSecond.reduce((end, count, i) => (count ? i : end), 0);
  const shown = result.perSecond.slice(0, last + 1);
  const scale = Math.max(result.peakRetries, COURIER_LOAD.retryLimit);
  return (
    <figure>
      <div
        role="img"
        aria-label={`Retries per second. The busiest second had ${result.peakRetries}; the service takes ${COURIER_LOAD.retryLimit}.`}
        className="relative flex h-24 items-end gap-px border-b border-line-strong"
      >
        {shown.map((count, i) => (
          <span
            key={i}
            className={`min-w-0 flex-1 ${count > COURIER_LOAD.retryLimit ? "bg-[#e0606a]" : "bg-intermediate-dark"}`}
            style={{ height: `${(count / scale) * 100}%` }}
          />
        ))}
        <span
          className="absolute inset-x-0 border-t border-dashed border-ink"
          style={{ bottom: `${(COURIER_LOAD.retryLimit / scale) * 100}%` }}
        />
      </div>
      <figcaption className="text-xs text-soft">
        Retries per second over {shown.length} s. The dashed line is what the service can take.
      </figcaption>
    </figure>
  );
}

function Tune({ onDone }: { onDone: (score: number) => void }) {
  const [settings, setSettings] = useState<LoadSettings>(START_SETTINGS);
  const [result, setResult] = useState<LoadResult | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;

  const change = (patch: Partial<LoadSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    setResult(null);
  };

  const test = () => {
    const next = runLoad(settings);
    setResult(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, targetsMet(next)));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · simulated service</p>
      <p>
        The courier&apos;s returns service books a collection and pays the refund. It has been down, and {COURIER_LOAD.clients}{" "}
        requests are waiting. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Slider
          label="Maximum attempts"
          value={settings.maxAttempts}
          min={SETTING_RANGES.maxAttempts.min}
          max={SETTING_RANGES.maxAttempts.max}
          step={1}
          onChange={(maxAttempts) => change({ maxAttempts })}
        />
        <Slider
          label="Base delay"
          value={settings.baseSeconds}
          min={SETTING_RANGES.baseSeconds.min}
          max={SETTING_RANGES.baseSeconds.max}
          step={SETTING_RANGES.baseSeconds.step}
          display={`${settings.baseSeconds} s`}
          onChange={(baseSeconds) => change({ baseSeconds })}
        />
        <div className="flex flex-wrap gap-2">
          <GameButton state={settings.jitter ? "selected" : "idle"} aria-pressed={settings.jitter} onClick={() => change({ jitter: !settings.jitter })}>
            Jitter: {settings.jitter ? "on" : "off"}
          </GameButton>
          <GameButton
            state={settings.idempotencyKey ? "selected" : "idle"}
            aria-pressed={settings.idempotencyKey}
            onClick={() => change({ idempotencyKey: !settings.idempotencyKey })}
          >
            Idempotency key: {settings.idempotencyKey ? "on" : "off"}
          </GameButton>
        </div>
        {/* Removed, not disabled, when there is nothing left to try: focus then moves to the result button. */}
        {!spent && !finished && (
          <Button className="self-start" onClick={test}>
            Run {COURIER_LOAD.clients} clients
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {result && (
        <>
          <ul aria-label="Targets" className="flex flex-col gap-1.5">
            {targets(result).map((t) => (
              <li key={t.target + t.text} className="flex items-start gap-2 rounded-control border border-line px-3 py-2">
                {t.met ? (
                  <Check aria-label="Met:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                ) : (
                  <X aria-label="Missed:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                )}
                <span className="min-w-0">
                  <span className="font-semibold">{t.text}</span> <span className="text-sm text-soft">target: {t.target}</span>
                </span>
              </li>
            ))}
          </ul>
          <Arrivals result={result} />
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
    </div>
  );
}
