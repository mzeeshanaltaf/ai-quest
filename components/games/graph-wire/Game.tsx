"use client";

import { ArrowRight, Check, Lock, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { FAILINGS, GRAPH_TASKS, NODE_LABELS, runTask, type GraphTask, type InputRun } from "@/data/topics/ai-agents/graphs";
import { END, SIMPLIFIED_GRAPH_LABEL, START, type GraphEdge } from "@/lib/agents/graph";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Choice from "../kit/Choice";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { conditionLabel, connect, describeEdge, matchScore, MAX_SCORE, NEEDS, passing, PIECES, RUNS, type Piece } from "./logic";

const DRAG_TYPE = "text/x-graph-node";

export default function GraphWire({ onComplete }: GameProps) {
  const [scores, setScores] = useState<number[]>([]);
  const index = scores.length;
  const top = useFocusOnChange<HTMLDivElement>(index);

  if (index === GRAPH_TASKS.length) {
    return (
      <div ref={top} tabIndex={-1} className="focus-visible:outline-none">
        <Matching onDone={(score) => onComplete({ score: scores.reduce((a, b) => a + b, 0) + score, max: MAX_SCORE })} />
      </div>
    );
  }

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores.map((s) => s / 3)} total={GRAPH_TASKS.length} label="Graph" />
        <p className="text-sm text-soft">
          Round 1 of 2 · graph {index + 1} of {GRAPH_TASKS.length}
        </p>
      </div>
      <Wiring
        key={GRAPH_TASKS[index].id}
        task={GRAPH_TASKS[index]}
        last={index === GRAPH_TASKS.length - 1}
        onNext={(score) => setScores([...scores, score])}
      />
      <p className="text-sm text-soft">
        {SIMPLIFIED_GRAPH_LABEL} {SIMULATED_LABEL}
      </p>
    </div>
  );
}

function Wiring({ task, last, onNext }: { task: GraphTask; last: boolean; onNext: (score: number) => void }) {
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [condition, setCondition] = useState("");
  const [from, setFrom] = useState<string | null>(null);
  const [results, setResults] = useState<InputRun[] | null>(null);
  const [used, setUsed] = useState(0);
  const [best, setBest] = useState(0);
  const nodes = [START, ...task.nodes, END];
  const over = used >= RUNS || best === task.inputs.length;

  const add = (a: string, b: string) => {
    const next = connect(edges, a, b, condition || undefined);
    const edge = next.at(-1);
    setFrom(null);
    if (!edge || edges.includes(edge)) return;
    setEdges(next);
    setResults(null);
    announce(`Edge added: ${describeEdge(edge)}.`);
  };

  const tap = (node: string) => {
    if (from === null) {
      if (node !== END) setFrom(node);
      return;
    }
    if (node === from) return setFrom(null);
    add(from, node);
  };

  const runAll = () => {
    const ran = runTask(task, edges);
    setResults(ran);
    setUsed(used + 1);
    setBest(Math.max(best, passing(ran)));
    setFrom(null);
    announce(`${passing(ran)} of ${ran.length} inputs passed. ${ran.map((r) => (r.failing ? FAILINGS[r.failing] : "")).join(" ")}`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-lg font-semibold">{task.title}</p>
        <p className="text-[15px]">{task.goal}</p>
      </div>

      {!over && (
        <>
          <Choice
            legend="1. The kind of edge"
            options={[{ value: "", label: "then" }, ...task.conditions.map((c) => ({ value: c as string, label: `when ${conditionLabel(c)}` }))]}
            value={condition}
            onChange={setCondition}
          />
          <div>
            <p className="font-semibold">{from === null ? "2. Tap where it starts" : `3. From ${NODE_LABELS[from]}: tap where it goes`}</p>
            <div role="group" aria-label="Nodes" className="mt-1 flex flex-wrap gap-2">
              {nodes.map((node) => (
                <GameButton
                  key={node}
                  state={from === node ? "selected" : "idle"}
                  aria-pressed={from === node}
                  aria-disabled={from === null && node === END}
                  draggable={node !== END}
                  onDragStart={(e) => e.dataTransfer.setData(DRAG_TYPE, node)}
                  onDragOver={(e) => {
                    if (e.dataTransfer.types.includes(DRAG_TYPE)) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    add(e.dataTransfer.getData(DRAG_TYPE), node);
                  }}
                  onClick={() => tap(node)}
                  className="font-mono"
                >
                  {NODE_LABELS[node]}
                </GameButton>
              ))}
            </div>
          </div>
        </>
      )}

      <div>
        <p className="text-sm font-semibold">Your edges</p>
        {edges.length === 0 ? (
          <p className="text-[15px] text-soft">None yet.</p>
        ) : (
          <ul className="mt-1 flex flex-col gap-1" aria-label="Your edges">
            {edges.map((edge) => (
              <li
                key={`${edge.from}/${edge.when ?? ""}`}
                className="flex items-center justify-between gap-2 rounded-control border border-line px-3 py-1"
              >
                <span className="min-h-11 content-center text-[15px]">{describeEdge(edge)}</span>
                {!over && (
                  <button
                    type="button"
                    onClick={() => {
                      setEdges(edges.filter((e) => e !== edge));
                      setResults(null);
                    }}
                    className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-control border border-line-strong px-2 text-sm font-semibold hover:bg-mist"
                  >
                    <X aria-hidden className="size-4" />
                    <span className="sr-only">Remove: {describeEdge(edge)}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {!over && (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={runAll}>Run the three inputs</Button>
          <p className="text-sm text-soft tabular-nums">
            Runs used: {used} of {RUNS}
            {used > 0 ? ` · best ${best} of ${task.inputs.length}` : ""}
          </p>
        </div>
      )}

      {results && (
        <ul className="flex flex-col gap-2" aria-label="Results">
          {results.map((run) => (
            <li key={run.input.id} className={`rounded-control border px-3 py-2 ${run.failing ? "border-[#e0606a]" : "border-brand-dark"}`}>
              <p className="flex items-start gap-2 font-semibold">
                {run.failing ? (
                  <X aria-label="Failed:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                ) : (
                  <Check aria-label="Passed:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                )}
                <span className="min-w-0">{run.input.text}</span>
              </p>
              <ol className="mt-1 flex flex-wrap items-center gap-1 font-mono text-xs" aria-label="Path">
                {[START, ...run.path, ...(run.status === "end" ? [END] : [])].map((node, i) => (
                  <li key={i} className="flex items-center gap-1">
                    {i > 0 && <ArrowRight aria-label="then" className="size-3 text-soft" />}
                    <span className="flex items-center gap-1 rounded border border-line-strong px-1.5 py-0.5">
                      {node === "approve" && <Lock aria-label="Paused:" className="size-3" />}
                      {NODE_LABELS[node]}
                    </span>
                  </li>
                ))}
              </ol>
              {run.failing && <p className="mt-1 text-[15px]">{FAILINGS[run.failing]}</p>}
            </li>
          ))}
        </ul>
      )}

      {over && (
        <Feedback
          tone={best === task.inputs.length ? "good" : "info"}
          title={`${best} of ${task.inputs.length} inputs passed: ${best} point${best === 1 ? "" : "s"}.`}
        >
          <p>One wiring that works: {task.solution.map(describeEdge).join("; ")}.</p>
        </Feedback>
      )}

      {(over || used > 0) && (
        <Button variant={over ? "primary" : "secondary"} data-focus-next className="self-start" onClick={() => onNext(best)}>
          {over ? (last ? "Start round 2" : "Next graph") : `Keep ${best} point${best === 1 ? "" : "s"} and move on`}
        </Button>
      )}
    </div>
  );
}

function Matching({ onDone }: { onDone: (score: number) => void }) {
  const [pieces] = useState(() => shuffle(PIECES, seededRandom(freshSeed())));
  const [picks, setPicks] = useState<Record<string, Piece>>({});
  const [checked, setChecked] = useState(false);
  const score = matchScore(picks);
  const complete = NEEDS.every((n) => picks[n.id]);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-soft">Round 2 of 2 · which LangGraph piece does each need?</p>
      {NEEDS.map((need) => (
        <div key={need.id}>
          <Choice
            legend={need.text}
            options={pieces.map((piece) => ({ value: piece as string, label: piece }))}
            value={picks[need.id] ?? ""}
            onChange={(piece) => {
              if (!checked) setPicks((p) => ({ ...p, [need.id]: piece as Piece }));
            }}
          />
          {checked && (
            <p className="mt-1 flex items-start gap-1.5 text-[15px]">
              {picks[need.id] === need.piece ? (
                <Check aria-label="Right:" className="mt-1 size-4 shrink-0 text-brand-ink" />
              ) : (
                <X aria-label="Wrong:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
              )}
              <span>
                <strong className="font-semibold">{need.piece}.</strong> {need.why}
              </span>
            </p>
          )}
        </div>
      ))}
      {checked ? (
        <>
          <Feedback tone={score === 2 ? "good" : score === 1 ? "info" : "bad"} title={`${score} of 2 points for the matches.`} />
          <Button data-focus-next className="self-start" onClick={() => onDone(score)}>
            See your result
          </Button>
        </>
      ) : (
        <Button data-focus-next className="self-start" disabled={!complete} onClick={() => setChecked(true)}>
          Check the matches
        </Button>
      )}
    </div>
  );
}
