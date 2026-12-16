"use client";

import { motion } from "motion/react";
import { Bot, CircleCheck, Eye, OctagonAlert, Wrench } from "lucide-react";
import { COURIER, RETURN_CHECK, runTask } from "@/data/topics/ai-agents/tasks";
import type { Trace } from "@/lib/agents/types";
import AnimFrame from "./AnimFrame";

const FINISHED = runTask(RETURN_CHECK);
const STUCK = runTask(COURIER, { maxSteps: 6 });
/** The token meter's full width: more than either run uses. */
const METER = Math.ceil(Math.max(FINISHED.tokens, STUCK.tokens) / 1000) * 1000;

type Node = "model" | "tool" | "observation" | "end";

interface Frame {
  run: "finished" | "stuck";
  step: number;
  node: Node;
}

// The first run goes round one node at a time; the second, which only repeats itself, a step at a time.
const SCRIPT: Frame[] = [
  ...FINISHED.steps.flatMap((step, i): Frame[] =>
    step.calls.length
      ? (["model", "tool", "observation"] as const).map((node) => ({ run: "finished", step: i + 1, node }))
      : [
          { run: "finished", step: i + 1, node: "model" },
          { run: "finished", step: i + 1, node: "end" },
        ],
  ),
  ...STUCK.steps.map((_, i): Frame => ({ run: "stuck", step: i + 1, node: "tool" })),
  { run: "stuck", step: STUCK.steps.length, node: "end" },
];
const FINISHED_END = SCRIPT.findIndex((f) => f.run === "finished" && f.node === "end");

const tokensAfter = (trace: Trace<unknown>, steps: number) =>
  trace.steps.slice(0, steps).reduce((sum, s) => sum + s.inputTokens + s.outputTokens, 0);

const NODES = [
  { id: "model", label: "Model", Icon: Bot, at: "left-1/2 top-0 -translate-x-1/2" },
  { id: "tool", label: "Tool", Icon: Wrench, at: "right-0 bottom-0" },
  { id: "observation", label: "Observation", Icon: Eye, at: "left-0 bottom-0" },
] as const;

function Loop({ frame }: { frame: Frame }) {
  const stuck = frame.run === "stuck";
  const trace = stuck ? STUCK : FINISHED;
  const limit = stuck ? 6 : 12;
  const tokens = tokensAfter(trace, frame.step);
  const call = trace.steps[frame.step - 1].calls[0];

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">“{trace.state.goal}”</p>

      <div className="relative mx-auto h-44 w-full max-w-xs">
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M50 14 L82 84 L18 84 Z" fill="none" stroke="var(--color-line-strong)" strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
        </svg>
        {NODES.map(({ id, label, Icon, at }) => (
          <span
            key={id}
            className={`absolute flex min-w-24 flex-col items-center rounded-control border-2 px-2 py-1.5 text-sm font-semibold ${at} ${
              frame.node === id ? "border-ink bg-intermediate-light" : "border-line-strong bg-white text-soft"
            }`}
          >
            <Icon aria-hidden className="size-4" />
            {label}
          </span>
        ))}
      </div>

      <p className="min-h-10 text-center font-mono text-xs wrap-anywhere">
        {call ? `${call.name}(${Object.values(call.args as object).join(", ")})` : "Final answer"}
      </p>

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold tabular-nums">
          Step {frame.step} of at most {limit}
        </span>
        <span className="text-soft tabular-nums">about {tokens.toLocaleString("en-US")} tokens</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-mist">
        <motion.div
          className="h-full bg-intermediate-dark"
          initial={false}
          animate={{ width: `${(tokens / METER) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <p className="flex min-h-6 items-center justify-center gap-1.5 font-semibold">
        {frame.node === "end" &&
          (stuck ? (
            <>
              <OctagonAlert aria-hidden className="size-5 text-[#a5262f]" />
              Stopped: step limit
            </>
          ) : (
            <>
              <CircleCheck aria-hidden className="size-5 text-brand-ink" />
              Final answer, loop done
            </>
          ))}
      </p>
    </div>
  );
}

export default function LoopOrbit() {
  return (
    <AnimFrame
      label={`An agent loop: model, tool, observation, and back to the model. Asked "${RETURN_CHECK.goal}", it goes round three times and answers at step ${FINISHED.steps.length}. Asked "${COURIER.goal}", the courier tool fails and the model asks the identical question again and again until the step limit of 6 stops it.`}
      caption="The loop ends when the model answers, or when a limit set in code says stop."
      illustrative
      frames={SCRIPT.length}
      frameMs={(f) => (SCRIPT[f].node === "end" ? 3000 : 800)}
    >
      {(frame, { isStatic }) =>
        // A still picture has to show both endings.
        isStatic ? (
          <div className="flex flex-col gap-6">
            <Loop frame={SCRIPT[FINISHED_END]} />
            <Loop frame={SCRIPT[SCRIPT.length - 1]} />
          </div>
        ) : (
          <Loop frame={SCRIPT[frame]} />
        )
      }
    </AnimFrame>
  );
}
