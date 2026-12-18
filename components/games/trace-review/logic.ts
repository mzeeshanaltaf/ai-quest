/** Trace Review: find the bad step in four traces, then choose how three tasks should be matched. */
import { MATCH_TASKS, TRACE_CASES, runTraceCase, type MatchTask, type TraceCase, type TraceRun } from "@/data/topics/ai-eval-security/agentRuns";
import { SIMULATED_AGENT_LABEL } from "@/data/topics/ai-eval-security/agentRuns";
import { MODE_LABEL, modeReport, PROBLEM_LABEL, type MatchMode, type ProblemKind } from "@/lib/evalsec/agentEval";

export { MAX_SCORE } from "./max";
export { MATCH_TASKS, MODE_LABEL, PROBLEM_LABEL, SIMULATED_AGENT_LABEL };
export type { MatchTask, TraceCase, TraceRun };

export const KINDS: readonly ProblemKind[] = ["redundant", "out-of-order", "no-approval", "from-content"];
export const MODES: readonly MatchMode[] = ["strict", "in-order", "any-order"];

export interface TraceRound {
  tc: TraceCase;
  run: TraceRun;
}

export const traceRounds = (): TraceRound[] => TRACE_CASES.map((tc) => ({ tc, run: runTraceCase(tc) }));

/** 1 point for the step and 1 for the kind. The one problem comes from the engine. */
export function scoreTrace(round: TraceRound, step: number, kind: ProblemKind): { step: boolean; kind: boolean } {
  const problem = round.run.problems.find((p) => p.step === step);
  return { step: round.run.problems.some((p) => p.step === step), kind: problem?.kind === kind };
}

/** Where a mode goes wrong on a task's labelled paths, in words. */
export function modeMistakes(task: MatchTask, mode: MatchMode): string {
  const rows = modeReport(mode, task.reference, task.paths).filter((r) => r.mistake);
  if (!rows.length) return "It makes no mistake on these paths.";
  const part = (kind: "wrongly-fails" | "wrongly-passes", verb: string) => {
    const mine = rows.filter((r) => r.mistake === kind).map((r) => `the ${r.path.id.replace(/-/g, " ")} path`);
    return mine.length ? `${verb} ${mine.join(" and ")}.` : "";
  };
  return [part("wrongly-fails", "It wrongly fails"), part("wrongly-passes", "It wrongly passes")].filter(Boolean).join(" ");
}
