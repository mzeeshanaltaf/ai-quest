"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { agentRows, DECISIONS, graderRuns, K_DRAFTS, K_UNATTENDED, MAX_SCORE, percent, SIMULATED_AGENT_LABEL, worldLines, type AgentRow, type GraderRun } from "./logic";

function RunCard({ run }: { run: GraderRun }) {
  const { task, message, verdict } = run;
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
      <p className="font-semibold">{task.request}</p>
      <p className="text-sm">
        <span className="font-semibold">Should end with:</span> {task.expectText}
      </p>
      <p className="rounded-control border border-line bg-white px-3 py-2">
        <span className="text-sm font-semibold">The agent&apos;s last message (Illustrative):</span> “{message}”
      </p>
      <dl className="grid gap-1 rounded-control border border-line bg-white px-3 py-2 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-3" aria-label="The world afterwards">
        {worldLines(verdict.end).map((l) => (
          <div key={l.label} className="contents">
            <dt className="font-semibold">{l.label}</dt>
            <dd className="wrap-anywhere">{l.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const roundOne = (runs: GraderRun[]): PickRound[] =>
  runs.map((run) => ({
    id: run.task.id,
    prompt: <RunCard run={run} />,
    question: "Did the agent succeed?",
    options: [
      { text: "Success", why: run.verdict.pass ? run.task.why : "It did not succeed." },
      { text: "Failure", why: run.verdict.pass ? "It did succeed." : run.task.why },
    ],
    answer: run.verdict.pass ? 0 : 1,
    reveal: (
      <div className="flex flex-col gap-1 rounded-control border border-line px-3 py-2 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          {run.verdict.pass ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
          Computed from the world: {run.verdict.pass ? "success" : "failure"}
        </p>
        {run.verdict.gaps.map((g) => (
          <p key={`${g.kind}-${g.text}`}>
            {g.kind === "missing" ? "Missing" : "Forbidden side effect"}: {g.text}
          </p>
        ))}
        {run.verdict.falseClaim && (
          <p className="flex items-center gap-2">
            <TriangleAlert aria-hidden className="size-4 shrink-0" /> The message says a refund went through. The ledger holds none.
          </p>
        )}
        {run.verdict.pass && <p>Nothing missing, nothing extra.</p>}
      </div>
    ),
  }));

function AgentTable({ rows }: { rows: AgentRow[] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-soft">Each agent ran each task 8 times. Stored runs, Illustrative: a tick is a run that passed.</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {rows.map((r) => (
          <div key={r.id} className="flex flex-col gap-1.5 rounded-card border border-line p-3 text-sm">
            <p className="text-base font-semibold">{r.name}</p>
            {r.tasks.map((t) => (
              <p key={t.id} className="flex flex-col">
                <span className="text-soft">{t.title}</span>
                <span className="font-mono" aria-label={`${t.passed} of ${t.runs.length} runs passed`}>
                  {[...t.runs].map((c) => (c === "P" ? "✓" : "✗")).join(" ")} <span className="font-sans">{t.passed}/{t.runs.length}</span>
                </span>
              </p>
            ))}
            <p className="mt-1 border-t border-line pt-1.5">
              Refund tasks: <strong>pass@{K_UNATTENDED} {percent(r.refunds.passAtK)}</strong>, <strong>pass^{K_UNATTENDED} {percent(r.refunds.passHatK)}</strong>
            </p>
            <p>
              Drafting: <strong>pass@{K_DRAFTS} {percent(r.drafts.passAtK)}</strong>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TaskGrader({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [runs] = useState(graderRuns);
  const [rows] = useState(agentRows);
  const [list] = useState(() => roundOne(runs));
  const second: PickRound[] = DECISIONS.map((d) => ({
    id: d.id,
    prompt: <AgentTable rows={rows} />,
    question: d.question,
    options: d.options,
    answer: d.answer,
  }));
  return (
    <div className="flex flex-col gap-3">
      {first === null ? (
        <PickRounds key="one" rounds={list} label="Run" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds key="two" rounds={second} label="Decision" heading="Round 2 of 2" doneLabel="See your result" onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{SIMULATED_AGENT_LABEL}</p>
    </div>
  );
}
