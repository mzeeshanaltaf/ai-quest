"use client";

import { motion } from "motion/react";
import { ArrowDown, Lock, LockOpen, Save } from "lucide-react";
import { callText } from "@/components/agents/describe";
import { GRAPH, GRAPH_TASKS, stateFor, type OpsState } from "@/data/topics/ai-agents/graphs";
import { END, resumeGraph, runGraph, SIMPLIFIED_GRAPH_LABEL } from "@/lib/agents/graph";
import AnimFrame from "./AnimFrame";

const TASK = GRAPH_TASKS[1];
const INPUT = TASK.inputs[1];
const PAUSED = runGraph(GRAPH, TASK.solution, stateFor(INPUT));
const DONE = resumeGraph(GRAPH, TASK.solution, PAUSED.waiting!, { approved: true });
const PROPOSED = PAUSED.state.call!;

interface Picture {
  /** The node that has the dot. */
  at: string;
  state: OpsState;
  /** Checkpoints saved so far. */
  saved: number;
  note: string;
}

const [asked] = PAUSED.checkpoints;
const [approved, ran, answered] = DONE.checkpoints;
const FRAMES: readonly Picture[] = [
  { at: "START", state: stateFor(INPUT), saved: 0, note: "The request goes in." },
  { at: "agent", state: asked.state, saved: 1, note: "The model asks for a refund." },
  { at: "approve", state: asked.state, saved: 1, note: "Over $100: the run pauses (interrupt)." },
  { at: "approve", state: approved.state, saved: 2, note: "A person approves. It resumes from the checkpoint." },
  { at: "tools", state: ran.state, saved: 3, note: "The refund runs." },
  { at: "agent", state: answered.state, saved: 4, note: "The model reads the result and answers." },
  { at: END, state: answered.state, saved: 4, note: "No more tool calls: the run ends." },
];

const NODES = [
  { id: "agent", label: "agent", does: "asks the model" },
  { id: "approve", label: "approve", does: "waits for a person" },
  { id: "tools", label: "tools", does: "runs the call" },
  { id: END, label: "END", does: "done" },
];

const rowsOf = (state: OpsState): [string, string][] => [
  ["call", state.call ? callText(state.call) : "none"],
  ["approved", state.approved ? "yes" : "no"],
  ["results", String(state.results.length)],
  ["answer", state.answer ?? "none yet"],
];

export default function GraphRun() {
  return (
    <AnimFrame
      label={`A graph with nodes agent, approve, tools and END handles “${INPUT.text}” The model asks for ${callText(PROPOSED)}. A conditional edge sends it to approve, where the run pauses. A person approves, the run resumes from the saved checkpoint, the tool runs, and the model answers.`}
      caption={`Nodes do the work, edges say what runs next, and the state is saved after every node. ${SIMPLIFIED_GRAPH_LABEL}`}
      illustrative
      frames={FRAMES.length}
      frameMs={(f) => (f === FRAMES.length - 1 ? 3500 : 1600)}
      staticFrame={3}
    >
      {(frame, { isStatic }) => {
        const { at, saved } = FRAMES[frame];
        const paused = frame === 2;
        const Gate = paused ? Lock : LockOpen;
        return (
          <div className="flex flex-col gap-3">
            <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">“{INPUT.text}”</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <ol className="flex flex-col items-center gap-0.5">
                {NODES.map((node, i) => {
                  const here = at === node.id;
                  return (
                    <li key={node.id} className="flex w-full max-w-64 flex-col items-center">
                      {i > 0 && <ArrowDown aria-hidden className="size-3.5 text-soft" />}
                      <motion.p
                        initial={false}
                        animate={{ scale: here ? 1.04 : 1 }}
                        transition={{ duration: isStatic ? 0 : 0.25 }}
                        className={`flex w-full items-center justify-between gap-2 rounded-control border-2 px-3 py-1 ${here ? "border-ink bg-advanced-light" : "border-line bg-white"}`}
                      >
                        <span className="flex items-center gap-1.5 font-mono text-sm font-semibold">
                          {node.id === "approve" && <Gate aria-hidden className="size-4" />}
                          {node.label}
                        </span>
                        <span className="text-xs text-soft">{here ? "● here" : node.does}</span>
                      </motion.p>
                    </li>
                  );
                })}
              </ol>
              <div className="min-w-0 rounded-card border border-line p-2.5">
                <p className="text-sm font-semibold">State</p>
                {/* Every frame's state sits in one cell, so the card is as tall as the tallest from the start. */}
                <div className="mt-1 grid text-[13px]">
                  {FRAMES.map((f, i) => (
                    <dl key={i} className={`flex flex-col gap-1 [grid-area:1/1] ${i === frame ? "" : "invisible"}`}>
                      {rowsOf(f.state).map(([name, value]) => (
                        <div key={name} className="flex gap-2">
                          <dt className="w-16 shrink-0 text-soft">{name}</dt>
                          <dd className="min-w-0 flex-1 font-mono wrap-anywhere">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ))}
                </div>
                <p className={`mt-1 flex items-center gap-1.5 text-sm ${saved ? "" : "invisible"}`}>
                  <Save aria-hidden className="size-4" />
                  Checkpoint {saved} saved
                </p>
              </div>
            </div>
            <p className="grid text-center text-sm font-semibold">
              {FRAMES.map((f, i) => (
                <span key={i} className={`[grid-area:1/1] ${i === frame ? "" : "invisible"}`}>
                  {f.note}
                </span>
              ))}
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
