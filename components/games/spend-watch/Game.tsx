"use client";

import { useState } from "react";
import { SPIKE_LABEL } from "@/lib/obs/spend";
import AlarmTuner from "../kit/AlarmTuner";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { CAUSES, RULES, runTuner, spikeViews } from "./logic";
import { MAX_SCORE } from "./max";

const roundOne = (): PickRound[] =>
  spikeViews().map((spike) => ({
    id: spike.id,
    prompt: (
      <div>
        <table className="w-full table-fixed rounded-card border border-line text-sm">
          <caption className="mb-1 text-left font-semibold">{spike.title}</caption>
          <thead>
            <tr className="text-left text-soft">
              <th scope="col" className="w-1/2 px-2 py-1 font-semibold">
                <span className="sr-only">Measure</span>
              </th>
              <th scope="col" className="px-2 py-1 font-semibold">
                Before
              </th>
              <th scope="col" className="px-2 py-1 font-semibold">
                Spike
              </th>
            </tr>
          </thead>
          <tbody>
            {spike.rows.map(([label, before, after]) => (
              <tr key={label} className="border-t border-line align-top">
                <th scope="row" className="px-2 py-1 text-left font-normal">
                  {label}
                </th>
                <td className="px-2 py-1 font-mono text-xs wrap-anywhere">{before}</td>
                <td className="px-2 py-1 font-mono text-xs font-semibold wrap-anywhere">{after}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1.5 text-xs text-soft">Simulated usage and Illustrative prices. The breakdown is computed.</p>
      </div>
    ),
    question: "Why did it cost more?",
    options: CAUSES.map((c) => ({ text: SPIKE_LABEL[c], why: c === spike.cause ? spike.why : "The breakdown doesn't show that." })),
    answer: CAUSES.indexOf(spike.cause),
  }));

export default function SpendWatch({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(roundOne);
  const top = useFocusOnChange<HTMLDivElement>(first === null ? 0 : 1);
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {first === null ? (
        <PickRounds key="one" rounds={one} label="Spike" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <>
          <p className="text-sm text-soft">Round 2 of 2 · two weeks of spend</p>
          <p>Set the spend alerts, then replay two weeks that hold three cost incidents and ordinary swings in traffic. 1 point for each target met.</p>
          <AlarmTuner rules={RULES} run={runTuner} runLabel="Replay two weeks" footnote="Simulated usage and Illustrative prices. The alarms are computed." onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
        </>
      )}
    </div>
  );
}
