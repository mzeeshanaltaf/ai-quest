"use client";

import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import { buildKey, CHIP_LABELS, KEY_CHIPS, type KeyChip, type ReplayRow } from "@/lib/appeng/cache";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import Slider from "../kit/Slider";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ENDPOINTS, firstStale, FRESH_HIT_TARGET, judgeKey, MAX_SCORE, runWeek, TEST_RUNS, TTL_HOURS, WRONG_LABELS, type FreshResult, type KeyVerdict } from "./logic";

const percent = (share: number) => `${Math.round(share * 100)}%`;
const money = (usd: number) => `$${usd.toFixed(usd < 1 ? 3 : 2)}`;

export default function CacheKey({ onComplete }: GameProps) {
  const [keyed, setKeyed] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(keyed);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {keyed === null ? <Keys onDone={setKeyed} /> : <Fresh onDone={(score) => onComplete({ score: keyed + score, max: MAX_SCORE })} />}
    </div>
  );
}

/** A wrong answer, with the reply that was served struck through. */
function Wrong({ row }: { row: ReplayRow }) {
  const { request, from } = row;
  if (!from || row.served === "hit" || row.served === "miss") return null;
  return (
    <div className="rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-2 text-sm">
      <p className="flex items-center gap-1.5 font-semibold text-[#a5262f]">
        <AlertTriangle aria-hidden className="size-4 shrink-0" />
        An answer that {WRONG_LABELS[row.served]}
      </p>
      <p className="mt-1">
        <span className="font-mono">{request.tenant}</span> / <span className="font-mono">{request.user}</span> asked &ldquo;{request.question.trim()}&rdquo; and was served the reply stored for{" "}
        <span className="font-mono">{from.tenant}</span> / <span className="font-mono">{from.user}</span>:
      </p>
      <p className="mt-1 line-through decoration-2">{from.reply}</p>
      <p className="mt-1">
        <span className="font-semibold">Right answer:</span> {request.reply}
      </p>
    </div>
  );
}

function Keys({ onDone }: { onDone: (score: number) => void }) {
  const [index, setIndex] = useState(0);
  const [chips, setChips] = useState<KeyChip[]>([]);
  const [off, setOff] = useState(false);
  const [verdict, setVerdict] = useState<KeyVerdict | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const endpoint = ENDPOINTS[index];
  const last = index === ENDPOINTS.length - 1;

  const toggle = (chip: KeyChip) => setChips((c) => (c.includes(chip) ? c.filter((x) => x !== chip) : [...c, chip]));

  const lock = () => {
    const next = judgeKey(endpoint, off ? null : chips);
    setVerdict(next);
    announce(`${next.points} of 2 points.`);
  };

  const keyText = chips.length ? KEY_CHIPS.filter((c) => chips.includes(c)).join(" + ") : "nothing yet";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 2)} total={ENDPOINTS.length} label="Endpoint" />
        <p className="text-sm text-soft">
          Round 1 of 2 · endpoint {index + 1} of {ENDPOINTS.length}
        </p>
      </div>
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="text-lg font-semibold">{endpoint.title}</p>
        <p className="font-mono text-xs text-soft">{endpoint.path}</p>
        <p className="mt-1">{endpoint.about}</p>
      </div>

      {verdict === null ? (
        <>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-semibold">What goes in the cache key?</legend>
            <div className="flex flex-wrap gap-2">
              {KEY_CHIPS.map((chip) => (
                <GameButton key={chip} state={!off && chips.includes(chip) ? "selected" : "idle"} aria-pressed={!off && chips.includes(chip)} disabled={off} onClick={() => toggle(chip)}>
                  {CHIP_LABELS[chip]}
                </GameButton>
              ))}
            </div>
            <GameButton state={off ? "selected" : "idle"} aria-pressed={off} className="self-start" onClick={() => setOff((o) => !o)}>
              Don&apos;t cache this endpoint
            </GameButton>
          </fieldset>
          <p className="text-sm text-soft">
            Key: <span className="font-mono">{off ? "no cache" : keyText}</span>
          </p>
          <Button className="self-start" disabled={!off && chips.length === 0} onClick={lock}>
            Replay {endpoint.log.length} requests with this key
          </Button>
        </>
      ) : (
        <>
          <Feedback tone={verdict.points === 2 ? "good" : verdict.points === 1 ? "info" : "bad"} title={`${verdict.points} of 2 points`}>
            {verdict.result === null ? (
              <p>Nothing is cached, so nobody gets a wrong answer and nobody gets a fast one. Safe, but every request pays for the model.</p>
            ) : verdict.points === 0 ? (
              <p>
                {verdict.result.wrongTotal} of {endpoint.log.length} requests got a wrong answer from the cache.
              </p>
            ) : (
              <p>
                No wrong answers. {percent(verdict.result.hitRate)} of requests hit the cache
                {verdict.points === 2 ? ", the most any safe key reaches." : `, but a safe key can reach ${percent(verdict.best.hitRate)}: this one splits requests that could share an entry.`}
              </p>
            )}
            {verdict.result && verdict.result.savedUsd > 0 && (
              <p className="mt-1 text-sm">
                Saved about {verdict.result.savedSeconds.toFixed(0)} s of waiting and {money(verdict.result.savedUsd)} (Illustrative prices).
              </p>
            )}
          </Feedback>
          {verdict.firstWrong && <Wrong row={verdict.firstWrong} />}
          <p className="text-sm text-soft">
            A best key here: <span className="font-mono">{KEY_CHIPS.filter((c) => endpoint.best.includes(c)).join(" + ")}</span>. For the first request it builds{" "}
            <span className="font-mono wrap-anywhere">{buildKey(endpoint.log[0], endpoint.best as KeyChip[])}</span>
          </p>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...scores, verdict.points];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setScores(all);
              setIndex(index + 1);
              setChips([]);
              setOff(false);
              setVerdict(null);
            }}
          >
            {last ? "Start round 2" : "Next endpoint"}
          </Button>
        </>
      )}
    </div>
  );
}

function Fresh({ onDone }: { onDone: (score: number) => void }) {
  const [step, setStep] = useState(2);
  const [invalidate, setInvalidate] = useState(false);
  const [result, setResult] = useState<FreshResult | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 2;
  const ttl = TTL_HOURS[step];
  const label = (hours: number) => (hours >= 24 ? `${hours / 24} day${hours === 24 ? "" : "s"}` : `${hours} hour${hours === 1 ? "" : "s"}`);

  const change = (action: () => void) => {
    action();
    setResult(null);
  };

  const replayWeek = () => {
    const next = runWeek(ttl, invalidate);
    setResult(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(`${next.noStale ? "Met" : "Missed"}: no stale answers. ${next.hitRateMet ? "Met" : "Missed"}: hit rate ${percent(next.result.hitRate)}.`);
  };

  const stale = result ? firstStale(result.result) : null;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · a week of simulated help-centre traffic</p>
      <p>
        The returns policy changes on day 4, at noon. Keep the help-centre answers fresh without giving the hits away. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Slider label="Expiry (TTL)" value={step} min={0} max={TTL_HOURS.length - 1} step={1} display={label(ttl)} onChange={(v) => change(() => setStep(v))} />
        <div className="flex flex-wrap gap-2">
          <GameButton state={invalidate ? "selected" : "idle"} aria-pressed={invalidate} onClick={() => change(() => setInvalidate((i) => !i))}>
            Invalidate on a policy update: {invalidate ? "on" : "off"}
          </GameButton>
        </div>
        <p className="text-sm text-soft">{invalidate ? "The policy version is part of the key, so the old entries can't be reached." : "Entries stay until their time is up."}</p>
        {/* Removed, not disabled, when there is nothing left to try: focus then moves to the result button. */}
        {!spent && !finished && (
          <Button className="self-start" onClick={replayWeek}>
            Replay the week
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 2 targets
        </p>
      </div>

      {result && (
        <>
          <TargetList
            items={[
              {
                met: result.noStale,
                text: result.noStale ? "No stale answer was served" : `${result.result.wrong.stale} stale answers served`,
                target: "none",
              },
              { met: result.hitRateMet, text: `Hit rate ${percent(result.result.hitRate)}`, target: `at least ${percent(FRESH_HIT_TARGET)}` },
            ]}
          />
          {stale?.from && (
            <div className="rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-2 text-sm">
              <p className="flex items-center gap-1.5 font-semibold text-[#a5262f]">
                <AlertTriangle aria-hidden className="size-4 shrink-0" />
                The first stale answer
              </p>
              <p className="mt-1">
                On day {Math.floor(stale.request.at / 86_400) + 1}, after the change, someone asked &ldquo;{stale.request.question.trim()}&rdquo; and got:
              </p>
              <p className="mt-1 line-through decoration-2">{stale.from.reply}</p>
              <p className="mt-1">
                <span className="font-semibold">Now it should say:</span> {stale.request.reply}
              </p>
            </div>
          )}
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
