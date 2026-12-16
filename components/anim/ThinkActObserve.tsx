"use client";

import { motion } from "motion/react";
import { TraceRow, type RowKind } from "@/components/agents/TraceView";
import { callText, resultText } from "@/components/agents/describe";
import { RETURN_CHECK, runTask } from "@/data/topics/ai-agents/tasks";
import AnimFrame from "./AnimFrame";

const TRACE = runTask(RETURN_CHECK);

const ROWS: { kind: RowKind; text: string }[] = TRACE.steps.flatMap((step) => [
  ...(step.thought ? [{ kind: "thought" as const, text: step.thought }] : []),
  ...step.calls.flatMap((call, i) => [
    { kind: "action" as const, text: callText(call) },
    { kind: "observation" as const, text: resultText(step.results[i]) },
  ]),
  ...(step.answer !== undefined ? [{ kind: "answer" as const, text: step.answer }] : []),
]);

const FRAMES = ROWS.length + 1;

export default function ThinkActObserve() {
  return (
    <AnimFrame
      label={`A ReAct trace for "${RETURN_CHECK.goal}". ${ROWS.map((r) => `${r.kind}: ${r.text}`).join(". ")}`}
      caption="Think, act, observe, and think again about what came back."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 4000 : 1300)}
    >
      {(frame, { isStatic }) => (
        <div className="flex flex-col gap-3">
          <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">“{RETURN_CHECK.goal}”</p>
          {/* The newest row sits at the bottom and older ones scroll out of the top. A still picture shows them all. */}
          <div className={`flex flex-col gap-1.5 ${isStatic ? "" : "h-80 justify-end overflow-hidden"}`}>
            {ROWS.slice(0, isStatic ? ROWS.length : frame).map((row, i) => (
              <motion.div key={i} className="shrink-0" initial={isStatic ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <TraceRow kind={row.kind} mono={row.kind === "action"}>
                  {row.text}
                </TraceRow>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </AnimFrame>
  );
}
