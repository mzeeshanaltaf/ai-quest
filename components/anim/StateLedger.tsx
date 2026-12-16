"use client";

import { CircleCheck, Circle, Save, Unplug } from "lucide-react";
import StateCard from "@/components/agents/StateCard";
import { RETURN_CHECK, runTask, specFor } from "@/data/topics/ai-agents/tasks";
import { requestTokens } from "@/lib/agents/tokens";
import { initialState } from "@/lib/agents/state";
import AnimFrame from "./AnimFrame";

const TRACE = runTask(RETURN_CHECK);
const SPEC = specFor(RETURN_CHECK);
const CRASH_AT = 3;

/** How many steps are done in each frame, and whether the server is down. */
const SCRIPT = [
  { done: 0 },
  { done: 1 },
  { done: 2 },
  { done: 3 },
  { done: CRASH_AT, crashed: true },
  { done: CRASH_AT, resumed: true },
  { done: TRACE.steps.length, resumed: true },
];

const LABELS = TRACE.steps.map((step) => (step.calls.length ? step.calls.map((c) => c.name).join(", ") : "Answer"));

export default function StateLedger() {
  return (
    <AnimFrame
      label={`A run for "${RETURN_CHECK.goal}". After each step, code fills in the state: order ID, delivery date, days since, eligible, and ticks a to-do list, while the message history grows. After step ${CRASH_AT} the server crashes. The run resumes from the saved state and finishes the same way.`}
      caption="State lives in code, saved after every step, so a run can pick up where it left off."
      illustrative
      frames={SCRIPT.length}
      frameMs={(f) => (f === SCRIPT.length - 1 ? 3500 : 1500)}
    >
      {(frame) => {
        const { done, crashed, resumed } = SCRIPT[frame];
        const state = done === 0 ? initialState(RETURN_CHECK.goal, RETURN_CHECK.todo) : TRACE.checkpoints[done - 1].state;
        const tokens = requestTokens(SPEC.system, SPEC.goal, SPEC.tools, TRACE.steps.slice(0, done));

        return (
          <div className="flex flex-col gap-3">
            <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">“{RETURN_CHECK.goal}”</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold">Steps</p>
                <ol className="mt-1 flex flex-col gap-1">
                  {LABELS.map((label, i) => (
                    <li key={i} className="flex items-center gap-2 rounded-control border border-line-strong px-2 py-1 font-mono text-xs">
                      {i < done ? (
                        <CircleCheck aria-hidden className="size-4 shrink-0 text-brand-ink" />
                      ) : (
                        <Circle aria-hidden className="size-4 shrink-0 text-soft" />
                      )}
                      {label}
                    </li>
                  ))}
                </ol>
                <p className="mt-2 text-sm tabular-nums">Next request, history and tools: about {tokens.toLocaleString("en-US")} tokens</p>
                <p className="mt-2 flex min-h-12 items-start gap-1.5 text-sm font-semibold">
                  {crashed ? (
                    <>
                      <Unplug aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                      The server crashed.
                    </>
                  ) : resumed ? (
                    <>
                      <Save aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                      Resumed from the state saved after step {CRASH_AT}.
                    </>
                  ) : done > 0 ? (
                    <>
                      <Save aria-hidden className="mt-0.5 size-4 shrink-0 text-soft" />
                      State saved.
                    </>
                  ) : null}
                </p>
              </div>
              <StateCard state={state} fields={["order_id", "delivered_at", "days_since", "eligible"]} />
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
