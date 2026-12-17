"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { ROUTE_CASES } from "@/data/topics/ai-app-engineering/evalSet";
import { announce } from "@/lib/announce";
import type { Strategy } from "@/lib/appeng/modelRouter";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Choice from "../kit/Choice";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BASELINE, CASE_REQUESTS, EVAL_LABEL, isBest, MAX_SCORE, OPTIONS, ROUTE_TARGETS, runStrategy, TEST_RUNS, WHY, type CaseId, type StrategyRun } from "./logic";

const percent = (share: number) => `${Math.round(share * 100)}%`;
const seconds = (n: number) => `${n.toFixed(1)} s`;

const BASES = [
  { value: "large", label: "Everything to the large model" },
  { value: "small", label: "Small by default (rules send some requests to large)" },
  { value: "cascade", label: "Cascade: small first, check, escalate on a failed check" },
] as const;

export default function RoutePlanner({ onComplete }: GameProps) {
  const [stage, setStage] = useState<{ n: 1 | 2; points: number }>({ n: 1, points: 0 });
  const top = useFocusOnChange<HTMLDivElement>(stage.n);
  const [rounds] = useState<PickRound[]>(() => {
    const rng = seededRandom(freshSeed());
    return ROUTE_CASES.map((c) => {
      const id = c.id as CaseId;
      const options = shuffle(OPTIONS[id], rng);
      return {
        id,
        prompt: (
          <p className="rounded-card border-2 border-advanced bg-advanced-light/50 px-4 py-3">
            <span className="block text-lg font-semibold">{c.text}</span>
            <span className="block text-[15px]">{c.note}</span>
            <span className="mt-1 block text-xs text-soft">Request {CASE_REQUESTS[id].id} from the eval set. Its quality labels are Illustrative.</span>
          </p>
        ),
        question: "Which model answers it?",
        options: options.map((o) => ({ text: o.text, why: isBest(id, o) ? WHY[id].right : (WHY[id].wrong[OPTIONS[id].indexOf(o)] ?? "Not the best route.") })),
        answer: options.findIndex((o) => isBest(id, o)),
      };
    });
  });

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {stage.n === 1 ? (
        <PickRounds heading="Round 1 of 2" label="Request" doneLabel="Start round 2" rounds={rounds} onDone={(s) => setStage({ n: 2, points: s })} />
      ) : (
        <Strategies onDone={(s) => onComplete({ score: stage.points + s, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function targets(run: StrategyRun) {
  const { verdict, result } = run;
  return [
    { met: verdict.quality, text: `Quality ${percent(verdict.qualityOfBaseline)} of all-large's`, target: `at least ${percent(ROUTE_TARGETS.qualityShare)}` },
    { met: verdict.cost, text: `Cost ${percent(verdict.costOfBaseline)} of all-large's`, target: `at most ${percent(ROUTE_TARGETS.costShare)}` },
    { met: verdict.latency, text: `95th percentile ${seconds(result.p95)}`, target: `under ${ROUTE_TARGETS.latencySeconds} s` },
  ];
}

function Strategies({ onDone }: { onDone: (score: number) => void }) {
  const [strategy, setStrategy] = useState<Strategy>({ base: "cascade", image: false, classifier: false, short: false });
  const [run, setRun] = useState<StrategyRun | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;

  const change = (patch: Partial<Strategy>) => {
    setStrategy((s) => ({ ...s, ...patch }));
    setRun(null);
  };
  const go = () => {
    const next = runStrategy(strategy);
    setRun(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, next.met));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  const wrong = run?.result.answers.filter((a) => !a.acceptable) ?? [];
  const toggles: { key: "image" | "classifier" | "short"; label: string }[] = [
    { key: "image", label: "Rule: requests with an image go to a model that can read one" },
    { key: "classifier", label: "Classifier: requests it calls hard go straight to the large model" },
    { key: "short", label: "Rule: short chat turns go to the small model" },
  ];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · the 40-request evaluation set</p>
      <p>
        Choose a strategy for Acme Assist&apos;s reply feature. It is run on 40 requests with stored quality labels, against the all-large baseline. The tenant policy (EU-only data) always applies. 1 point for each
        target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Choice legend="The default route" options={BASES.map((b) => ({ value: b.value, label: b.label }))} value={strategy.base} onChange={(v) => change({ base: v as Strategy["base"] })} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-semibold">Rules</legend>
          {toggles.map((t) => (
            <GameButton key={t.key} state={strategy[t.key] ? "selected" : "idle"} aria-pressed={strategy[t.key]} className="w-full justify-start text-left font-medium" onClick={() => change({ [t.key]: !strategy[t.key] })}>
              {t.label}
            </GameButton>
          ))}
        </fieldset>
        {!spent && !finished && (
          <Button className="self-start" onClick={go}>
            Run the 40 requests
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>
      {run && (
        <>
          <TargetList items={targets(run)} />
          <p className="text-sm">
            {run.result.escalated} {run.result.escalated === 1 ? "request" : "requests"} escalated to the large model ·{" "}
            {wrong.length === 0 ? "every answer acceptable" : `${wrong.length} ${wrong.length === 1 ? "answer" : "answers"} not acceptable: ${wrong.slice(0, 3).map((a) => a.request.id).join(", ")}${wrong.length > 3 ? ", …" : ""}`} · all-large&apos;s
            95th percentile was {seconds(BASELINE.p95)}.
          </p>
        </>
      )}
      {runs > 0 && (
        <Button data-focus-next className="self-start" onClick={() => onDone(best)}>
          {finished || spent ? "See your result" : "Finish with this score"}
        </Button>
      )}
      <p className="text-sm text-soft">{EVAL_LABEL}</p>
    </div>
  );
}
