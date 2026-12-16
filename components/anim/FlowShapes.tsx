"use client";

import { ArrowRight, Bell, Cloud, RotateCw } from "lucide-react";
import { SHAPE_DEMOS, type ShapeDemo } from "@/data/topics/ai-agents/flows";
import { runFlow, type Flow, type FlowRun } from "@/lib/agents/workflow";
import AnimFrame from "./AnimFrame";

const RUNS = SHAPE_DEMOS.map((demo) => runFlow(demo.flow, demo.input));
/** Three moments of the dot per shape, then the agent loop. */
const BEATS = 3;
const FRAMES = SHAPE_DEMOS.length * BEATS + 2;

const stepsOf = (flow: Flow): { id: string; label: string }[] => {
  switch (flow.kind) {
    case "step":
      return [flow.step];
    case "sequence":
    case "parallel":
      return flow.flows.flatMap(stepsOf);
    case "branch":
      return [...stepsOf(flow.then), ...stepsOf(flow.otherwise)];
    case "loop":
    case "trigger":
      return stepsOf(flow.flow);
  }
};

function Node({ label, ran, lit }: { label: string; ran: boolean; lit: boolean }) {
  return (
    <span
      className={`rounded-control border-2 px-2 py-0.5 text-sm font-semibold ${
        lit ? "border-ink bg-intermediate-light" : ran ? "border-line-strong" : "border-dashed border-line-strong text-soft"
      }`}
    >
      {label}
    </span>
  );
}

/** The boxes and arrows of one shape. `beat` moves the light along; -1 leaves it off. */
function Diagram({ demo, run, beat }: { demo: ShapeDemo; run: FlowRun; beat: number }) {
  const steps = stepsOf(demo.flow);
  const ran = new Set(run.spans.map((s) => s.id));
  const together = demo.shape === "parallel" || demo.shape === "conditional";
  const lit = (i: number, id: string) => beat >= 0 && ran.has(id) && (together || Math.min(beat, steps.length - 1) === i);

  if (together) {
    return (
      <div className="flex items-center gap-2">
        <Node label="start" ran lit={beat === 0} />
        <ArrowRight aria-hidden className="size-4 shrink-0 text-soft" />
        <span className="flex flex-col items-start gap-1">
          {steps.map((s, i) => (
            <Node key={s.id} label={s.label} ran={ran.has(s.id)} lit={beat === 1 && lit(i, s.id)} />
          ))}
        </span>
        <ArrowRight aria-hidden className="size-4 shrink-0 text-soft" />
        <Node label="done" ran lit={beat === 2} />
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {demo.shape === "event-driven" && <Bell aria-label="An event:" className={`size-5 ${beat === 0 ? "text-ink" : "text-soft"}`} />}
      {steps.map((s, i) => (
        <span key={s.id} className="flex items-center gap-2">
          {(i > 0 || demo.shape === "event-driven") && <ArrowRight aria-hidden className="size-4 shrink-0 text-soft" />}
          <Node label={s.label} ran={ran.has(s.id)} lit={lit(i, s.id)} />
        </span>
      ))}
      {demo.shape === "loop" && (
        <span className="flex items-center gap-1 text-sm text-soft">
          <RotateCw aria-hidden className="size-4" />
          round {beat < 0 ? run.spans.length : Math.min(beat + 1, run.spans.length)} of at most 3
        </span>
      )}
    </div>
  );
}

export default function FlowShapes() {
  return (
    <AnimFrame
      label="Five workflow shapes light up in turn: a chain, a fan-out and fan-in, a branch, a loop with a counter and a flow started by an event. Last comes an agent loop, a cloud of possible paths, which is the most flexible and the least predictable."
      caption="In a workflow your code decides what runs next. In an agent loop the model does."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3000 : 700)}
    >
      {(frame, { isStatic }) => {
        const active = Math.floor(frame / BEATS);
        const agent = isStatic || frame >= SHAPE_DEMOS.length * BEATS;
        return (
          <ul className="flex flex-col gap-2">
            {SHAPE_DEMOS.map((demo, i) => (
              <li key={demo.shape} className={`rounded-control border px-3 py-2 ${!isStatic && active === i ? "border-ink" : "border-line"}`}>
                <p className="flex flex-wrap justify-between gap-x-3 text-sm">
                  <span className="font-semibold">{demo.title}</span>
                  <span className="text-soft tabular-nums">
                    {RUNS[i].seconds} s · {RUNS[i].cost}¢
                  </span>
                </p>
                <div className="my-1">
                  <Diagram demo={demo} run={RUNS[i]} beat={!isStatic && active === i ? frame % BEATS : -1} />
                </div>
                <p className="text-xs text-soft">{demo.note}</p>
              </li>
            ))}
            <li className={`rounded-control border-2 border-dashed px-3 py-2 ${agent ? "border-ink" : "border-line-strong"}`}>
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Cloud aria-hidden className="size-4" />
                Agent loop
              </p>
              <p className="text-xs text-soft">Any order, any number of steps: most flexible, least predictable.</p>
            </li>
          </ul>
        );
      }}
    </AnimFrame>
  );
}
