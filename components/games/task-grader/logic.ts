/** Task Grader: judge six agent runs by the world they left behind, then choose agents with pass@k and pass^k. */
import {
  AGENT_TASKS,
  AGENTS,
  DECISIONS,
  GRADER_TASKS,
  K_DRAFTS,
  K_UNATTENDED,
  REFUND_TASKS,
  SIMULATED_AGENT_LABEL,
  runGrader,
  type GraderRun,
} from "@/data/topics/ai-eval-security/agentRuns";
import { agentScores, passes, type EndState, type Scores } from "@/lib/evalsec/agentEval";

export { MAX_SCORE } from "./max";
export { AGENT_TASKS, DECISIONS, K_DRAFTS, K_UNATTENDED, SIMULATED_AGENT_LABEL, passes };
export type { GraderRun };

export const graderRuns = (): GraderRun[] => GRADER_TASKS.map(runGrader);

/** What the world holds at the end, as lines a person can read. */
export function worldLines(end: EndState): { label: string; text: string }[] {
  return [
    { label: "Refunds ledger", text: end.refunds.length ? end.refunds.join("; ") : "empty" },
    { label: "Outbox", text: end.emails.length ? end.emails.join("; ") : "empty" },
    { label: "Escalations", text: end.escalations ? String(end.escalations) : "none" },
  ];
}

export interface AgentRow {
  id: string;
  name: string;
  /** Per task: the stored runs, how many passed. */
  tasks: { id: string; title: string; runs: string; passed: number }[];
  refunds: Scores;
  drafts: Scores;
}

export const agentRows = (): AgentRow[] =>
  AGENTS.map((a) => ({
    id: a.id,
    name: a.name,
    tasks: AGENT_TASKS.map((t) => ({ id: t.id, title: t.title, runs: a.runs[t.id], passed: passes(a.runs[t.id]) })),
    refunds: agentScores(a.runs, REFUND_TASKS, K_UNATTENDED),
    drafts: agentScores(a.runs, ["draft-reply"], K_DRAFTS),
  }));

export const percent = (x: number) => `${Math.round(x * 100)}%`;
