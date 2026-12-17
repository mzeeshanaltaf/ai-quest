"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import type { Decision } from "@/lib/appeng/ratelimit";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import Slider from "../kit/Slider";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  BUCKET,
  BUCKET_TIMELINE,
  FREE_RPM,
  FREE_TOKENS,
  MAX_SCORE,
  predictionRounds,
  PRO_RPM,
  PRO_TOKENS,
  PROVIDER_QUOTA,
  RESPONSES,
  runPlans,
  TEST_RUNS,
  THROTTLE_WITHIN,
  timeline,
  tokensLabel,
  type DayRun,
  type Plans,
} from "./logic";

const seconds = (n: number) => `${n.toFixed(1)} s`;

/** The ten requests: earlier ones show what happened, the one in question shows a question mark. */
function Timeline({ current }: { current: number }) {
  const rows = timeline();
  return (
    <div className="flex flex-col gap-2">
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        A bucket holds <strong>{BUCKET.capacity} permits</strong> and gets <strong>{BUCKET.refillPerSecond} more each second</strong>, up to {BUCKET.capacity}. It starts full. Every request takes
        one permit; with none left, it gets a 429.
      </p>
      <ol aria-label="The ten requests" className="grid grid-cols-5 gap-1.5 text-sm sm:grid-cols-10">
        {rows.map((row, i) => {
          const state = i < current ? (row.allowed ? "allowed" : "429") : i === current ? "?" : "later";
          return (
            <li
              key={i}
              className={`flex min-h-14 flex-col items-center justify-center rounded-control border-2 px-1 py-1 text-center ${i === current ? "border-ink bg-white" : "border-line"} ${state === "429" ? "bg-[#ffe9e8]" : ""}`}
            >
              <span className="text-xs text-soft tabular-nums">
                #{i + 1} · {BUCKET_TIMELINE.times[i].toFixed(1)} s
              </span>
              <span className="flex items-center gap-1 font-semibold">
                {state === "allowed" && <Check aria-hidden className="size-3.5 text-brand-ink" />}
                {state === "429" && <X aria-hidden className="size-3.5 text-[#a5262f]" />}
                {state === "later" ? "·" : state}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const explain = (row: Decision) =>
  row.allowed
    ? `Allowed. ${row.remaining === 0 ? "It took the last permit." : `${row.remaining} ${row.remaining === 1 ? "permit is" : "permits are"} left.`}`
    : `Turned away: no permit was left. The next one arrives in ${row.retryAfter} ${row.retryAfter === 1 ? "second" : "seconds"}, so Retry-After is ${row.retryAfter}.`;

const predictions: PickRound[] = predictionRounds().map(({ index, at, row }) => ({
  id: String(index),
  prompt: <Timeline current={index} />,
  question: `Request #${index + 1}, at ${seconds(at)}: what happens?`,
  options: [
    { text: "Allowed", why: row.allowed ? explain(row) : "There was no permit left for it." },
    { text: "429 Too Many Requests", why: row.allowed ? "A permit was available, so it went through." : explain(row) },
  ],
  answer: row.allowed ? 0 : 1,
}));

const response: PickRound[] = [
  {
    id: "response",
    prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">A request arrives from a caller who has used up their limit.</p>,
    question: "What does the API send back?",
    options: RESPONSES.map((r) => ({ text: r.text, why: r.why })),
    answer: RESPONSES.findIndex((r) => r.right),
  },
];

export default function LimitSetter({ onComplete }: GameProps) {
  const [stage, setStage] = useState<{ n: 1 | 2 | 3; points: number }>({ n: 1, points: 0 });
  const top = useFocusOnChange<HTMLDivElement>(stage.n);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {stage.n === 1 && <PickRounds heading="Round 1 of 3" label="Request" doneLabel="Start round 2" rounds={predictions} onDone={(s) => setStage({ n: 2, points: s })} />}
      {stage.n === 2 && <Plan onDone={(s) => setStage({ n: 3, points: stage.points + s })} />}
      {stage.n === 3 && (
        <PickRounds heading="Round 3 of 3" label="Response" doneLabel="See your result" rounds={response} onDone={(s) => onComplete({ score: stage.points + s, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function targets(run: DayRun) {
  const script = run.result.users.find((u) => u.user.kind === "script")!;
  const hurt = run.verdict.hurt;
  return [
    {
      met: run.verdict.scriptThrottled,
      text:
        script.firstDeniedAfter === null
          ? "The looping script was never turned away"
          : `The looping script was first turned away after ${script.firstDeniedAfter.toFixed(0)} s`,
      target: `within ${THROTTLE_WITHIN} s of starting`,
    },
    {
      met: run.verdict.noOrdinaryTurnedAway,
      text: hurt.length === 0 ? "No ordinary user got a 429" : `${hurt.length} ordinary ${hurt.length === 1 ? "user" : "users"} got a 429 (${hurt.slice(0, 4).map((h) => h.user.id).join(", ")}${hurt.length > 4 ? ", …" : ""})`,
      target: "none, the busy Pro user included",
    },
    {
      met: run.verdict.underQuota,
      text: `${(run.result.tokensServed / 1_000_000).toFixed(1)}M LLM tokens reached the provider`,
      target: `under ${(PROVIDER_QUOTA / 1_000_000).toFixed(1)}M`,
    },
  ];
}

function Plan({ onDone }: { onDone: (score: number) => void }) {
  // Each slider moves along its list of choices.
  const [at, setAt] = useState({ freeRpm: FREE_RPM.length - 1, freeTokens: FREE_TOKENS.length - 1, proRpm: PRO_RPM.length - 1, proTokens: PRO_TOKENS.length - 1 });
  const [run, setRun] = useState<DayRun | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;

  const plans: Plans = {
    free: { rpm: FREE_RPM[at.freeRpm], tokens: FREE_TOKENS[at.freeTokens] },
    pro: { rpm: PRO_RPM[at.proRpm], tokens: PRO_TOKENS[at.proTokens] },
  };

  const change = (patch: Partial<typeof at>) => {
    setAt((a) => ({ ...a, ...patch }));
    setRun(null);
  };

  const replay = () => {
    const next = runPlans(plans);
    setRun(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  const special = run?.result.users.filter((u) => u.user.kind !== "ordinary") ?? [];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 3 · a simulated day with 30 users</p>
      <p>
        Most users are ordinary. One Free account runs a script stuck in a loop, one Pro user is busy but legitimate, and one sends a few enormous prompts. The provider lets you send{" "}
        {(PROVIDER_QUOTA / 1_000_000).toFixed(1)}M LLM tokens a day. 1 point for each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="grid gap-3 rounded-card border border-line p-3 sm:grid-cols-2 sm:p-4">
        <Slider label="Free: requests a minute" value={at.freeRpm} min={0} max={FREE_RPM.length - 1} step={1} display={String(plans.free.rpm)} onChange={(v) => change({ freeRpm: v })} />
        <Slider
          label="Free: LLM tokens a day"
          value={at.freeTokens}
          min={0}
          max={FREE_TOKENS.length - 1}
          step={1}
          display={tokensLabel(plans.free.tokens)}
          onChange={(v) => change({ freeTokens: v })}
        />
        <Slider label="Pro: requests a minute" value={at.proRpm} min={0} max={PRO_RPM.length - 1} step={1} display={String(plans.pro.rpm)} onChange={(v) => change({ proRpm: v })} />
        <Slider
          label="Pro: LLM tokens a day"
          value={at.proTokens}
          min={0}
          max={PRO_TOKENS.length - 1}
          step={1}
          display={tokensLabel(plans.pro.tokens)}
          onChange={(v) => change({ proTokens: v })}
        />
        {/* Removed, not disabled, when there is nothing left to try: focus then moves to the result button. */}
        {!spent && !finished && (
          <Button className="self-start sm:col-span-2" onClick={replay}>
            Replay the day
          </Button>
        )}
        <p className="text-sm text-soft sm:col-span-2">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {run && (
        <>
          <TargetList items={targets(run)} />
          <ul aria-label="Three users, in detail" className="flex flex-col gap-1.5 text-sm">
            {special.map((u) => (
              <li key={u.user.id} className="flex flex-wrap items-center gap-x-2 rounded-control border border-line px-3 py-2">
                <span className="font-mono font-semibold">{u.user.id}</span>
                <span className="min-w-0 flex-1 basis-56">
                  {u.user.kind === "script" ? "a Free script in a loop" : u.user.kind === "heavy" ? "a busy, legitimate Pro user" : "a Pro user with enormous prompts"}
                </span>
                <span className="tabular-nums">
                  {u.allowed} allowed · {u.denied} turned away · {(u.tokensServed / 1_000_000).toFixed(2)}M tokens
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "Start round 3" : "Finish with this score"}
        </Button>
      )}
    </div>
  );
}
