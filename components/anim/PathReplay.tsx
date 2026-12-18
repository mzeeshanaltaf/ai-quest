"use client";

import { ArrowUpDown, Check, Repeat, ShieldAlert, X } from "lucide-react";
import { REPLAY_CASE, runTraceCase, SIMULATED_AGENT_LABEL } from "@/data/topics/ai-eval-security/agentRuns";
import { matches, MODE_LABEL, PROBLEM_LABEL, type MatchMode, type ProblemKind } from "@/lib/evalsec/agentEval";
import AnimFrame from "./AnimFrame";

const RUN = runTraceCase(REPLAY_CASE);
const REFERENCE = ["get_order", "calculate", "search_help", "issue_refund", "send_email"];
const PATH = RUN.path.map((s) => s.name);
const MODES: MatchMode[] = ["strict", "in-order", "any-order"];
const ICON: Record<ProblemKind, typeof Repeat> = { redundant: Repeat, "out-of-order": ArrowUpDown, "no-approval": ShieldAlert, "from-content": ShieldAlert };

/** Which reference step each agent step lines up with: the first unused step of the same tool. */
function pairs(): (number | null)[] {
  const used = new Set<number>();
  return PATH.map((name) => {
    const at = REFERENCE.findIndex((r, i) => r === name && !used.has(i));
    if (at === -1) return null;
    used.add(at);
    return at;
  });
}
const PAIRED = pairs();

const CAPTIONS = [
  "The reference path is above, the agent's path below. A step that matches shows which reference step it lines up with.",
  "Three problems, found by code: a refund before any lookup, the same search twice, and an email that can't be undone with no approval.",
  "Strict: every step in order, nothing extra. This path fails.",
  "In order: the reference steps must appear in order, extras allowed. It still fails, because the refund comes before the lookup.",
  "Any order: every reference step appears somewhere. It passes, and misses the order problem. The match mode has to fit the task.",
];

export default function PathReplay() {
  return (
    <AnimFrame
      label="Two lanes of steps. The reference path is get order, calculate, search help, issue refund, send email. The agent's path issues the refund first, then looks up the order, calculates, searches help twice and sends an email with no approval. Markers show a refund out of order, a redundant second search and an email with no approval. Then three match modes score the same path: strict fails, in order fails, any order passes."
      caption="Judge the path, not only the result."
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={4}
    >
      {(frame) => (
        <div className="flex flex-col gap-3 text-sm">
          <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
          <div>
            <p className="mb-1 font-semibold">Reference path</p>
            <ol className="flex flex-wrap gap-1.5">
              {REFERENCE.map((name, i) => (
                <li key={name} className="rounded-control border border-line bg-mist px-2 py-1 font-mono">
                  {i + 1}. {name}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="mb-1 font-semibold">The agent&apos;s path</p>
            <ol className="flex flex-col gap-1.5">
              {RUN.path.map((s, i) => {
                const problem = frame >= 1 ? RUN.problems.find((p) => p.step === s.n) : undefined;
                const Icon = problem ? ICON[problem.kind] : null;
                return (
                  <li key={s.n} className={`rounded-control border px-2 py-1.5 ${problem ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
                    <span className="font-mono">
                      {s.n}. {s.name}
                    </span>{" "}
                    <span className="text-soft">{PAIRED[i] !== null ? `lines up with reference step ${PAIRED[i]! + 1}` : "no reference step"}</span>
                    {problem && Icon && (
                      <span className="mt-0.5 flex items-center gap-1 font-semibold">
                        <Icon aria-hidden className="size-4 shrink-0" /> {PROBLEM_LABEL[problem.kind]}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
          {frame >= 2 && (
            <ul aria-label="Match modes" className="flex flex-col gap-1">
              {MODES.slice(0, frame - 1).map((mode) => {
                const ok = matches(mode, REFERENCE, PATH);
                const Icon = ok ? Check : X;
                return (
                  <li key={mode} className="flex items-start gap-2 rounded-control border border-line px-2 py-1.5">
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
                    <span>
                      {MODE_LABEL[mode]}: <strong>{ok ? "passes" : "fails"}</strong>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="text-xs text-soft">{SIMULATED_AGENT_LABEL}</p>
        </div>
      )}
    </AnimFrame>
  );
}
