"use client";

import { useState } from "react";
import { classify } from "@/lib/obs/outcomes";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import AlarmTuner from "../kit/AlarmTuner";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CLASSES, explain, REQUESTS, RULES, runTuner } from "./logic";
import { MAX_SCORE } from "./max";

const roundOne = (): PickRound[] =>
  REQUESTS.map((request) => {
    const { cls } = classify(request.fields);
    return {
      id: request.id,
      prompt: (
        <dl className="flex flex-col gap-0.5 rounded-card border border-line px-4 py-3 font-mono text-sm">
          {request.shown.map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-x-3">
              <dt className="text-soft">{label}</dt>
              <dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      ),
      question: "How does this request count?",
      options: CLASSES.map((c) => ({ text: c.text, why: c.cls === cls ? explain(request) : "Read the status, then what the user actually got." })),
      answer: CLASSES.findIndex((c) => c.cls === cls),
    };
  });

export default function AlertDesk({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(roundOne);
  const top = useFocusOnChange<HTMLDivElement>(first === null ? 0 : 1);
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {first === null ? (
        <PickRounds key="one" rounds={one} label="Request" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <>
          <p className="text-sm text-soft">Round 2 of 2 · the traffic day</p>
          <p>
            Choose the alerts, then replay the day. It holds four problems, some of them silent, among ordinary noise. A tenant hitting its own rate limit doesn&apos;t count against the objective (95% success). 1 point for
            each target met.
          </p>
          <AlarmTuner rules={RULES} run={runTuner} runLabel="Replay the day" footnote={`${SIMULATED_TRAFFIC_LABEL} The judge's verdicts on the sample are stored, not live.`} onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
        </>
      )}
    </div>
  );
}
