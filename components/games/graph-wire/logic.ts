/** Wiring a graph, and matching needs to LangGraph pieces. `data/topics/ai-agents/graphs.ts` runs it. */
import { CONDITIONS, NODE_LABELS, type ConditionId, type InputRun } from "@/data/topics/ai-agents/graphs";
import { END, START, type GraphEdge } from "@/lib/agents/graph";

export { MAX_SCORE } from "./max";

/** Runs allowed per graph. The best one counts. */
export const RUNS = 3;

/** Adds an edge, replacing any from the same node under the same condition. */
export function connect(edges: readonly GraphEdge[], from: string, to: string, when?: string): GraphEdge[] {
  if (from === END || to === START || from === to) return [...edges];
  // The start has no state to branch on, so its edge is always the plain one.
  const condition = from === START ? undefined : when;
  return [...edges.filter((e) => !(e.from === from && e.when === condition)), { from, to, when: condition }];
}

export const conditionLabel = (when?: string) => (when ? CONDITIONS[when as ConditionId].label : "then");

export const describeEdge = (edge: GraphEdge) =>
  `${NODE_LABELS[edge.from]} → ${NODE_LABELS[edge.to]}${edge.when ? `, when ${conditionLabel(edge.when)}` : ""}`;

export const passing = (runs: readonly InputRun[]) => runs.filter((r) => r.failing === null).length;

export const PIECES = ["Checkpointer", "Conditional edge", "Interrupt", "Reducer"] as const;
export type Piece = (typeof PIECES)[number];

export const NEEDS: readonly { id: string; text: string; piece: Piece; why: string }[] = [
  { id: "resume", text: "Resume a run after a crash", piece: "Checkpointer", why: "It saves the state after every step." },
  { id: "branch", text: "Branch on what the model returned", piece: "Conditional edge", why: "It chooses the next node from the state." },
  { id: "wait", text: "Wait for a person", piece: "Interrupt", why: "It pauses the run until someone answers." },
  { id: "combine", text: "Combine updates from steps", piece: "Reducer", why: "It says how a new value joins the old one." },
];

export const wrongMatches = (picks: Readonly<Record<string, Piece | undefined>>) => NEEDS.filter((n) => picks[n.id] !== n.piece).length;

/** 2 if all four are right, 1 with one mistake. */
export const matchScore = (picks: Readonly<Record<string, Piece | undefined>>) => Math.max(0, 2 - wrongMatches(picks));
