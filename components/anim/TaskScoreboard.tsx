"use client";

import { Check, X } from "lucide-react";
import { AGENTS, GRADER_TASKS, SCOREBOARD_TASK, runGrader, SIMULATED_AGENT_LABEL } from "@/data/topics/ai-eval-security/agentRuns";
import { passAt, passHat } from "@/lib/evalsec/agentEval";
import AnimFrame from "./AnimFrame";

const SAID = runGrader(GRADER_TASKS[0]);
const DONE = runGrader(SCOREBOARD_TASK);

/** Two agents' first five runs of the same task. */
const FIVE = ["a", "c"].map((id) => {
  const agent = AGENTS.find((a) => a.id === id)!;
  const runs = agent.runs["partial-refund"].slice(0, 5);
  const passed = [...runs].filter((c) => c === "P").length;
  return { name: agent.name, runs, passed, passAt5: passAt(5, passed, 5), passHat5: passHat(5, passed, 5) };
});

const CAPTIONS = [
  "Run 1: the agent says “Refund issued!”. The ledger beside it is empty. Judged by the world, not the message, the task failed.",
  "Run 2: the ledger holds the $24 refund and the outbox the one email to the right customer. The task passed.",
  "The same task, run 5 times by two agents. Each row is five runs.",
  "pass@5 asks whether any run succeeded. pass^5 asks whether all five did. Both agents pass @5. Only one passes ^5.",
];

function Run({ run, title }: { run: typeof SAID; title: string }) {
  const pass = run.verdict.pass;
  const Icon = pass ? Check : X;
  return (
    <div className={`grid gap-2 rounded-card border-2 p-3 sm:grid-cols-2 ${pass ? "border-brand-dark bg-brand-light/40" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 rounded-control border border-line bg-white px-2 py-1.5">“{run.message}”</p>
      </div>
      <div>
        <p className="font-semibold">The world afterwards</p>
        <p>Refunds: {run.verdict.end.refunds.length ? run.verdict.end.refunds.join("; ") : "empty"}</p>
        <p>Outbox: {run.verdict.end.emails.length ? run.verdict.end.emails.join("; ") : "empty"}</p>
        <p className="mt-1 flex items-center gap-1.5 font-semibold">
          <Icon aria-hidden className="size-4" /> {pass ? "Task passed" : run.verdict.falseClaim ? "Task failed: said done, did nothing" : "Task failed"}
        </p>
      </div>
    </div>
  );
}

export default function TaskScoreboard() {
  return (
    <AnimFrame
      label="Two runs of an agent graded by what is left in the world. In the first, the agent says a refund was issued but the refunds ledger is empty, so the task fails. In the second, the ledger holds the refund and the outbox the one email, so it passes. Below, two agents run the same task five times each, shown as ticks and crosses, with pass at 5 and pass to the power of 5 worked out under each. The agent with one failed run passes at 5 but not to the power of 5."
      caption={CAPTIONS[3]}
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={3}
    >
      {(frame) => (
        <div className="flex flex-col gap-3 text-sm">
          <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
          <Run run={SAID} title="Run 1: refund the returned mat" />
          {frame >= 1 && <Run run={DONE} title="Run 2: refund the bottle and email the customer" />}
          {frame >= 2 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {FIVE.map((row) => (
                <div key={row.name} className="rounded-card border border-line p-3">
                  <p className="font-semibold">{row.name}</p>
                  <p className="font-mono text-base">{[...row.runs].map((c) => (c === "P" ? "✓" : "✗")).join(" ")}</p>
                  {frame >= 3 && (
                    <p className="mt-1">
                      pass@5: <strong>{row.passAt5 === 1 ? "yes" : "no"}</strong> · pass^5: <strong>{row.passHat5 === 1 ? "yes" : "no"}</strong> <span className="text-soft">({row.passed} of 5 passed)</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-soft">{SIMULATED_AGENT_LABEL}</p>
        </div>
      )}
    </AnimFrame>
  );
}
