/**
 * Workflows on a simulated clock (lesson I8): the common shapes, what they cost and how long they
 * take. The durations and costs are made up and labelled where shown; the arithmetic is real.
 */

export interface WorkStep {
  id: string;
  label: string;
  seconds: number;
  /** US cents. */
  cost: number;
  /** IDs of the steps whose output this one reads. */
  needs?: readonly string[];
}

export type Flow =
  | { kind: "step"; step: WorkStep }
  | { kind: "sequence"; flows: readonly Flow[] }
  | { kind: "parallel"; flows: readonly Flow[] }
  | { kind: "branch"; on: string; then: Flow; otherwise: Flow }
  | { kind: "loop"; flow: Flow; check: string; max: number }
  | { kind: "trigger"; event: string; flow: Flow };

export interface FlowInput {
  /** What each branch looks at. */
  flags?: Readonly<Record<string, boolean>>;
  /** The round on which each loop's check passes. */
  passesOn?: Readonly<Record<string, number>>;
  /** What has happened. A triggered flow runs only for its own event. */
  events?: readonly string[];
}

export interface Span {
  id: string;
  label: string;
  start: number;
  end: number;
}

export interface FlowRun {
  spans: Span[];
  seconds: number;
  cost: number;
  /** Steps that started before a step they read from had finished. */
  early: { step: string; needs: string }[];
  /** A loop reached its maximum without passing its check. */
  gaveUp: boolean;
}

export const step = (id: string, label: string, seconds: number, cost: number, needs?: readonly string[]): Flow => ({
  kind: "step",
  step: { id, label, seconds, cost, needs },
});
export const sequence = (...flows: Flow[]): Flow => ({ kind: "sequence", flows });
export const parallel = (...flows: Flow[]): Flow => ({ kind: "parallel", flows });

export function runFlow(flow: Flow, input: FlowInput = {}): FlowRun {
  const spans: Span[] = [];
  const needs: { step: WorkStep; start: number }[] = [];
  let cost = 0;
  let gaveUp = false;

  /** Runs a flow from `at` and returns when it finishes. */
  const visit = (node: Flow, at: number): number => {
    switch (node.kind) {
      case "step": {
        const end = at + node.step.seconds;
        spans.push({ id: node.step.id, label: node.step.label, start: at, end });
        needs.push({ step: node.step, start: at });
        cost += node.step.cost;
        return end;
      }
      case "sequence":
        return node.flows.reduce((time, f) => visit(f, time), at);
      case "parallel":
        // The time is the slowest branch; the cost adds up whichever way they run.
        return Math.max(at, ...node.flows.map((f) => visit(f, at)));
      case "branch":
        return visit(input.flags?.[node.on] ? node.then : node.otherwise, at);
      case "loop": {
        const passes = input.passesOn?.[node.check] ?? Infinity;
        let time = at;
        for (let round = 1; round <= node.max; round++) {
          time = visit(node.flow, time);
          if (round >= passes) return time;
        }
        gaveUp = true;
        return time;
      }
      case "trigger":
        return input.events?.includes(node.event) ? visit(node.flow, at) : at;
    }
  };

  const seconds = visit(flow, 0);
  const early = needs.flatMap(({ step: s, start }) =>
    (s.needs ?? [])
      .filter((id) => !spans.some((span) => span.id === id && span.end <= start))
      .map((id) => ({ step: s.id, needs: id })),
  );
  return { spans, seconds, cost, early, gaveUp };
}

export type Shape = "sequential" | "parallel" | "conditional" | "loop" | "event-driven" | "agent-loop";

/** What is known about a task before building it. */
export interface TaskFeatures {
  /** You know the steps in advance. */
  stepsKnown: boolean;
  /** Something happening starts it, not a request. */
  startsOnEvent?: boolean;
  /** Repeat until a check passes. */
  repeatUntilCheck?: boolean;
  /** The next step depends on a result. */
  branches?: boolean;
  /** The steps don't need each other. */
  independent?: boolean;
}

/** The simplest shape that does the job. */
export function simplestShape({ stepsKnown, startsOnEvent, repeatUntilCheck, branches, independent }: TaskFeatures): Shape {
  if (!stepsKnown) return "agent-loop";
  if (startsOnEvent) return "event-driven";
  if (repeatUntilCheck) return "loop";
  if (branches) return "conditional";
  return independent ? "parallel" : "sequential";
}
