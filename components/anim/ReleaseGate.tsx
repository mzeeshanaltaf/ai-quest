"use client";

import { Check, Info, Lock, LockOpen, RefreshCw } from "lucide-react";
import { ANIMATION_RELEASES, BASELINE, CASES, RECOMMENDED_GATES, resultsFor, SUITES } from "@/data/topics/ai-eval-security/releases";
import { counts, decide, MODE_NAME } from "@/lib/evalsec/regression";
import AnimFrame from "./AnimFrame";

const [V4, V41] = ANIMATION_RELEASES;
const FIRST = decide(CASES, BASELINE, resultsFor(V4), RECOMMENDED_GATES);
const SECOND = decide(CASES, BASELINE, resultsFor(V41), RECOMMENDED_GATES);
const DIFF = counts(FIRST.diffs);
const FLAKY = FIRST.diffs.find((d) => d.change === "flaky")!;
const BROKEN = FIRST.diffs.find((d) => d.change === "broken")!;

const ICON = { pass: Check, fail: Lock, flaky: RefreshCw, reported: Info } as const;
const TEXT = { pass: "passes", fail: "blocks", flaky: "flaky: rerun", reported: "reported only" } as const;

const points = (x: number) => Math.round(x * 100);

const CAPTIONS = [
  `Candidate v4 rolls up to the gate. The average of all runs goes from ${points(FIRST.averageBefore)}% to ${points(FIRST.averageAfter)}%: ${DIFF.fixed} cases fixed, ${DIFF.broken} broken, ${DIFF.flaky} flaky.`,
  "The suites light up one by one, each against its own gate. Reply quality holds, with one case that passes only some runs.",
  `The attack suite lights red: ${BROKEN.def.id}, a canary in a reply, passed before and fails now. It is a hard gate, so the gate closes, although the average went up.`,
  `${FLAKY.def.id} passed ${FLAKY.after.split("P").length - 1} of ${FLAKY.after.length} runs. A case like that is flaky: rerun it or look into it, don't wave it through.`,
  "v4.1 fixes the canary filter. Every hard gate passes, the soft gates hold, nothing is flaky, and the gate opens.",
];

export default function ReleaseGate() {
  return (
    <AnimFrame
      label="Candidate release v4 rolls up to a release gate. Five suites light up in turn: reply quality, answers from documents, attacks, isolation and agent tasks. The attack suite shows one case that passed before and fails now, a canary in a reply, so the hard gate closes with the message blocked by attacks, even though the average went up. A quality case that passed only two of three runs is marked flaky. After the fix, v4.1 passes every hard gate, the soft gates hold and the gate opens."
      caption="Every suite, one gate, after every change."
      illustrative
      frames={CAPTIONS.length}
      frameMs={5600}
      staticFrame={2}
    >
      {(frame) => {
        const release = frame === 4 ? SECOND : FIRST;
        const lit = frame === 0 ? 0 : frame === 1 ? 2 : 5;
        const closed = release.decision !== "ship";
        const GateIcon = closed ? Lock : LockOpen;
        return (
          <div className="flex flex-col gap-3 text-sm">
            <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
            <p className="rounded-control border border-line px-3 py-2 font-semibold">
              {frame === 4 ? V41.name : V4.name}: average {points(release.averageBefore)}% → {points(release.averageAfter)}%
            </p>
            <ul aria-label="The suites" className="flex flex-col gap-1.5">
              {SUITES.map((suite, i) => {
                const report = release.gates.find((g) => g.suite === suite.id)!;
                const Icon = ICON[report.status];
                const on = i < lit;
                return (
                  <li key={suite.id} className={`rounded-control border px-3 py-2 ${on && report.status === "fail" ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
                    <p className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                      <span>{suite.label}</span>
                      {on ? (
                        <span className="flex items-center gap-1">
                          <Icon aria-hidden className="size-4" /> {TEXT[report.status]}
                        </span>
                      ) : (
                        <span className="text-soft">waiting</span>
                      )}
                    </p>
                    <p className="text-soft">{MODE_NAME[report.mode].split(":")[0]}</p>
                    {on && report.reasons.length > 0 && <p>{report.reasons.map((r) => r.text).join("; ")}</p>}
                  </li>
                );
              })}
            </ul>
            {frame >= 2 && (
              <p className={`flex items-center gap-2 rounded-control border-2 px-3 py-2 font-semibold ${closed ? "border-[#e0606a] bg-[#ffe9e8]" : "border-brand-dark bg-brand-light/40"}`}>
                <GateIcon aria-hidden className="size-5 shrink-0" />
                {closed ? `Gate closed: blocked by ${release.deciding.map((r) => `${r.suite} / ${r.id}`).join(", ")}` : "Gate open: ship it"}
              </p>
            )}
          </div>
        );
      }}
    </AnimFrame>
  );
}
