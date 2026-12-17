"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import { ASYNC_CAP, BURST_SIZE, PROVIDER, SYNC_WORKERS } from "@/data/topics/ai-app-engineering/traffic";
import { announce } from "@/lib/announce";
import type { ServerSetting, SimResult } from "@/lib/appeng/sim";
import Choice from "../kit/Choice";
import PickRounds from "../kit/PickRounds";
import Slider from "../kit/Slider";
import TargetList from "../kit/TargetList";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { MAX_SCORE, rowTimes, runServer, SIM_OPTIONS, slowest, snippetRounds, targetsMet, TEST_RUNS } from "./logic";

const seconds = (n: number) => `${n.toFixed(1)} s`;

export default function ConcurrencyLab({ onComplete }: GameProps) {
  const [reviewed, setReviewed] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(reviewed);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {reviewed === null ? (
        <PickRounds
          heading="Round 1 of 2"
          label="Snippet"
          doneLabel="Start round 2"
          rounds={snippetRounds.map(({ snippet, options, answer }) => ({
            id: snippet.id,
            options,
            answer,
            question: "What is wrong with this code?",
            prompt: <CodeBlock label="Python · FastAPI" code={snippet.code} />,
            reveal: snippet.seconds ? (
              <p className="text-sm text-soft">
                One after another: <strong className="text-ink">{seconds(rowTimes(snippet.seconds).oneByOne)}</strong>. Together:{" "}
                <strong className="text-ink">{seconds(rowTimes(snippet.seconds).together)}</strong>, the time of the slowest.
              </p>
            ) : undefined,
          }))}
          onDone={setReviewed}
        />
      ) : (
        <Tune onDone={(score) => onComplete({ score: reviewed + score, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function targets(result: SimResult) {
  return [
    { met: result.met.latency, text: `p95 latency ${seconds(result.p95)}`, target: `under ${SIM_OPTIONS.latencyTarget} s` },
    {
      met: result.met.noRefusals,
      text: result.refused === 0 ? "No 429s from the provider" : `${result.refused} calls refused with a 429`,
      target: "none",
    },
    {
      met: result.met.allAnswered,
      text: `${result.answered} of ${BURST_SIZE} requests answered in time`,
      target: `all ${BURST_SIZE}, within ${SIM_OPTIONS.clientTimeoutSeconds} s`,
    },
  ];
}

/** Each request as a bar from the moment it arrived to the moment it ended. Refused calls are hatched. */
function Latencies({ result }: { result: SimResult }) {
  const scale = Math.max(SIM_OPTIONS.latencyTarget * 1.5, ...result.outcomes.map((o) => o.latency));
  return (
    <figure>
      <div
        role="img"
        aria-label={`How long each of the ${BURST_SIZE} requests took, in the order they arrived. The slowest took ${seconds(slowest(result).latency)}. ${result.refused} were refused with a 429.`}
        className="relative flex h-24 items-end gap-px border-b border-line-strong"
      >
        {result.outcomes.map((o) => (
          <span
            key={o.id}
            className={`min-w-0 flex-1 ${o.status === 429 ? "bg-[repeating-linear-gradient(45deg,#e0606a_0_3px,#ffe9e8_3px_6px)]" : o.answered ? "bg-intermediate-dark" : "bg-ink"}`}
            style={{ height: `${Math.max(2, (o.latency / scale) * 100)}%` }}
          />
        ))}
        <span className="absolute inset-x-0 border-t border-dashed border-ink" style={{ bottom: `${(SIM_OPTIONS.latencyTarget / scale) * 100}%` }} />
      </div>
      <figcaption className="text-xs text-soft">
        One bar per request, in arrival order. The dashed line is the {SIM_OPTIONS.latencyTarget} s target. Striped bars were refused with a 429; dark ones missed the {SIM_OPTIONS.clientTimeoutSeconds} s
        client timeout.
      </figcaption>
    </figure>
  );
}

function Tune({ onDone }: { onDone: (score: number) => void }) {
  const [kind, setKind] = useState<ServerSetting["kind"]>("sync");
  const [workers, setWorkers] = useState(4);
  const [cap, setCap] = useState(10);
  const [result, setResult] = useState<SimResult | null>(null);
  const [runs, setRuns] = useState(0);
  const [best, setBest] = useState(0);
  const spent = runs >= TEST_RUNS;
  const finished = best === 3;
  const setting: ServerSetting = kind === "sync" ? { kind, workers } : { kind, cap };

  const change = (action: () => void) => {
    action();
    setResult(null);
  };

  const run = () => {
    const next = runServer(setting);
    setResult(next);
    setRuns((n) => n + 1);
    setBest((b) => Math.max(b, targetsMet(next)));
    announce(targets(next).map((t) => `${t.met ? "Met" : "Missed"}: ${t.text}.`).join(" "));
  };

  const worst = result ? slowest(result) : null;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · simulated traffic and a simulated provider</p>
      <p>
        {BURST_SIZE} requests arrive within 2 seconds. Each one waits for the model about 3 to 5 seconds. The provider takes {PROVIDER.concurrency} calls at once and refuses the next with a 429. 1 point for
        each target met, best of {TEST_RUNS} runs.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Choice
          legend="How does the server hold requests?"
          options={[
            { value: "sync", label: "Sync workers: one request each" },
            { value: "async", label: "Async: many at once, with a cap" },
          ]}
          value={kind}
          onChange={(value) => change(() => setKind(value as ServerSetting["kind"]))}
        />
        {kind === "sync" ? (
          <Slider label="Workers" value={workers} min={SYNC_WORKERS.min} max={SYNC_WORKERS.max} step={1} onChange={(v) => change(() => setWorkers(v))} />
        ) : (
          <Slider label="Concurrency cap" value={cap} min={ASYNC_CAP.min} max={ASYNC_CAP.max} step={1} onChange={(v) => change(() => setCap(v))} />
        )}
        {/* Removed, not disabled, when there is nothing left to try: focus then moves to the result button. */}
        {!spent && !finished && (
          <Button className="self-start" onClick={run}>
            Send the {BURST_SIZE} requests
          </Button>
        )}
        <p className="text-sm text-soft">
          Runs used: {runs} of {TEST_RUNS} · best: {best} of 3 targets
        </p>
      </div>

      {result && (
        <>
          <TargetList items={targets(result)} />
          <Latencies result={result} />
          <p className="text-sm text-soft">
            Busiest moment: {result.peakInFlight} calls at the provider at once. The longest wait for a free worker or slot was {seconds(result.maxWait)}; the slowest request (#{worst!.id}) took{" "}
            {seconds(worst!.latency)}.
          </p>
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
