/**
 * A small state-graph runner modelled on LangGraph's ideas (lesson A12): nodes return updates,
 * reducers say how updates combine, conditional edges choose what runs next, a checkpoint is saved
 * after every node, an interrupt pauses before a node until a person answers, and a recursion limit
 * stops runaway loops. It is deliberately simple: one node at a time, and not the framework itself.
 */

export const START = "START";
export const END = "END";
export const SIMPLIFIED_GRAPH_LABEL = "Simplified: modelled on LangGraph's concepts, not the framework itself.";

/** Well above what any correct graph here needs. */
export const RECURSION_LIMIT = 12;

/** `when` names a condition. Without one, the edge is the plain "then" edge. */
export interface GraphEdge {
  from: string;
  to: string;
  when?: string;
}

export interface Condition<S> {
  id: string;
  label: string;
  holds: (state: S) => boolean;
}

export type Reducers<S> = { [K in keyof S]?: (current: S[K], update: S[K]) => S[K] };

export interface GraphDef<S> {
  nodes: Readonly<Record<string, (state: S) => Partial<S>>>;
  /** In priority order: from one node, the first condition that holds decides. */
  conditions: readonly Condition<S>[];
  /** A field with no reducer is overwritten. */
  reducers?: Reducers<S>;
  /** Nodes that wait for a person before they run. */
  interrupts?: readonly string[];
}

export function applyUpdate<S extends object>(state: S, update: Partial<S>, reducers: Reducers<S> = {}): S {
  const next = { ...state };
  for (const key of Object.keys(update) as (keyof S)[]) {
    const reduce = reducers[key];
    next[key] = (reduce ? reduce(state[key], update[key] as S[keyof S]) : update[key]) as S[keyof S];
  }
  return next;
}

/** A conditional edge whose condition holds, else the plain edge, else nowhere. */
export function nextNode<S>(def: GraphDef<S>, edges: readonly GraphEdge[], from: string, state: S): string | null {
  const out = edges.filter((e) => e.from === from);
  for (const condition of def.conditions) {
    const edge = out.find((e) => e.when === condition.id);
    if (edge && condition.holds(state)) return edge.to;
  }
  return out.find((e) => e.when === undefined)?.to ?? null;
}

export type GraphStatus = "end" | "interrupted" | "recursion-limit" | "dead-end";

/** The state after a node, and where to go from it. Plain data, so it could be saved as JSON. */
export interface GraphCheckpoint<S> {
  next: string | null;
  state: S;
  /** The nodes run so far. */
  path: string[];
}

export interface GraphRun<S> {
  status: GraphStatus;
  state: S;
  path: string[];
  checkpoints: GraphCheckpoint<S>[];
  /** Set when the run is waiting: resume from it. */
  waiting?: GraphCheckpoint<S>;
}

export interface GraphOptions {
  recursionLimit?: number;
}

function walk<S extends object>(
  def: GraphDef<S>,
  edges: readonly GraphEdge[],
  from: GraphCheckpoint<S>,
  { recursionLimit = RECURSION_LIMIT }: GraphOptions,
  /** True when a person has just answered for the node at `from`. */
  resuming: boolean,
): GraphRun<S> {
  let { state, next: node } = from;
  const path = [...from.path];
  const checkpoints: GraphCheckpoint<S>[] = [];
  let answered = resuming;
  const stop = (status: GraphStatus, waiting?: GraphCheckpoint<S>): GraphRun<S> => ({ status, state, path, checkpoints, waiting });

  for (;;) {
    if (node === null || (node !== END && !def.nodes[node])) return stop("dead-end");
    if (node === END) return stop("end");
    if (path.length >= recursionLimit) return stop("recursion-limit");
    if (def.interrupts?.includes(node) && !answered) return stop("interrupted", { next: node, state, path: [...path] });
    answered = false;

    state = applyUpdate(state, def.nodes[node](state), def.reducers);
    path.push(node);
    node = nextNode(def, edges, node, state);
    checkpoints.push({ next: node, state, path: [...path] });
  }
}

export const runGraph = <S extends object>(def: GraphDef<S>, edges: readonly GraphEdge[], input: S, options: GraphOptions = {}) =>
  walk(def, edges, { next: nextNode(def, edges, START, input), state: input, path: [] }, options, false);

/** Carries a waiting run on. The person's answer is merged into the state first. */
export const resumeGraph = <S extends object>(
  def: GraphDef<S>,
  edges: readonly GraphEdge[],
  saved: GraphCheckpoint<S>,
  answer: Partial<S>,
  options: GraphOptions = {},
) => walk(def, edges, { ...saved, state: applyUpdate(saved.state, answer, def.reducers) }, options, true);

/** Runs to the end, with the same answer for every pause. */
export function runWithAnswer<S extends object>(
  def: GraphDef<S>,
  edges: readonly GraphEdge[],
  input: S,
  answer: Partial<S>,
  options: GraphOptions = {},
): GraphRun<S> & { pauses: number } {
  let run = runGraph(def, edges, input, options);
  let pauses = 0;
  const checkpoints = [...run.checkpoints];
  while (run.status === "interrupted" && run.waiting) {
    pauses++;
    run = resumeGraph(def, edges, run.waiting, answer, options);
    checkpoints.push(...run.checkpoints);
  }
  return { ...run, checkpoints, pauses };
}
