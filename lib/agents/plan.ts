/**
 * Plans (lesson I6): steps with a tool, the facts they need and give, and what they depend on. Code
 * checks a plan before anything runs, finds what can run at the same time, and changes it when the
 * facts change.
 */

export interface StepCard {
  id: string;
  text: string;
  /** The tool the step uses, or a name such as `draft` for work the model does itself. */
  tool: string;
  /** Named facts the step needs before it can start. */
  needs: readonly string[];
  /** Named facts it produces. */
  gives: readonly string[];
}

export interface PlanStep extends StepCard {
  dependsOn: readonly string[];
}

export interface PlanContext {
  /** The tools a step may use. */
  tools: readonly string[];
  /** Facts the goal already states. */
  given: readonly string[];
  /** Facts that must exist at the end for the goal to be met. */
  wants: readonly string[];
}

export interface PlanProblem {
  kind: "unknown-tool" | "missing-input" | "too-early" | "cycle" | "goal-not-met";
  step?: string;
  input?: string;
  message: string;
}

export interface PlanCheck {
  problems: PlanProblem[];
  /** Steps that can run at the same time, in running order. Empty when there is a cycle. */
  groups: string[][];
  /** Steps the goal doesn't need. */
  unneeded: string[];
  valid: boolean;
}

/** Every step that has to finish before `id` can start. */
export function ancestors(plan: readonly PlanStep[], id: string, seen: Set<string> = new Set()): Set<string> {
  for (const dep of plan.find((s) => s.id === id)?.dependsOn ?? []) {
    if (seen.has(dep)) continue;
    seen.add(dep);
    ancestors(plan, dep, seen);
  }
  return seen;
}

/** The steps sorted into waves: each runs as soon as everything it depends on has finished. */
export function parallelGroups(plan: readonly PlanStep[]): string[][] {
  const known = new Set(plan.map((s) => s.id));
  const done = new Set<string>();
  const groups: string[][] = [];
  while (done.size < plan.length) {
    const ready = plan.filter((s) => !done.has(s.id) && s.dependsOn.every((d) => done.has(d) || !known.has(d))).map((s) => s.id);
    if (!ready.length) return []; // a cycle
    ready.forEach((id) => done.add(id));
    groups.push(ready);
  }
  return groups;
}

/** The steps the goal needs: whoever gives a wanted fact, then whoever gives what those need. */
function needed(plan: readonly PlanStep[], { wants, given }: PlanContext): Set<string> {
  const keep = new Set<string>();
  const facts = [...wants];
  while (facts.length) {
    const fact = facts.pop()!;
    if (given.includes(fact)) continue;
    const step = plan.find((s) => s.gives.includes(fact));
    if (!step || keep.has(step.id)) continue;
    keep.add(step.id);
    facts.push(...step.needs);
  }
  return keep;
}

export function checkPlan(plan: readonly PlanStep[], context: PlanContext): PlanCheck {
  const problems: PlanProblem[] = [];
  const name = (id: string) => `“${plan.find((s) => s.id === id)?.text ?? id}”`;

  for (const step of plan) {
    if (!context.tools.includes(step.tool)) {
      problems.push({ kind: "unknown-tool", step: step.id, message: `${name(step.id)} uses “${step.tool}”, which isn't a tool.` });
    }
  }

  const looped = plan.filter((s) => ancestors(plan, s.id).has(s.id));
  if (looped.length) {
    problems.push({
      kind: "cycle",
      message: `${looped.map((s) => name(s.id)).join(" and ")} wait for each other, so none of them can start.`,
    });
  }

  for (const step of plan) {
    const before = ancestors(plan, step.id);
    for (const input of step.needs) {
      if (context.given.includes(input)) continue;
      if (plan.some((s) => before.has(s.id) && s.gives.includes(input))) continue;
      const producer = plan.find((s) => s.id !== step.id && s.gives.includes(input));
      problems.push(
        producer
          ? {
              kind: "too-early",
              step: step.id,
              input,
              message: `${name(step.id)} needs the ${input}, so it has to wait for ${name(producer.id)}.`,
            }
          : { kind: "missing-input", step: step.id, input, message: `${name(step.id)} needs the ${input}, and no step in the plan gets it.` },
      );
    }
  }

  for (const want of context.wants) {
    if (!context.given.includes(want) && !plan.some((s) => s.gives.includes(want))) {
      problems.push({ kind: "goal-not-met", input: want, message: `Nothing in the plan gets the goal done: there is no “${want}”.` });
    }
  }

  const keep = needed(plan, context);
  return {
    problems,
    groups: looped.length ? [] : parallelGroups(plan),
    unneeded: plan.filter((s) => !keep.has(s.id)).map((s) => s.id),
    valid: problems.length === 0,
  };
}

/** A plan changed part way through. Finished steps stay; dropped ones are reported so they can be shown struck out. */
export function replan(
  plan: readonly PlanStep[],
  done: readonly string[],
  { remove = [], add = [] }: { remove?: readonly string[]; add?: readonly PlanStep[] },
): { plan: PlanStep[]; removed: PlanStep[]; added: string[] } {
  const removed = plan.filter((s) => remove.includes(s.id) && !done.includes(s.id));
  const gone = new Set(removed.map((s) => s.id));
  const kept = plan.filter((s) => !gone.has(s.id)).map((s) => ({ ...s, dependsOn: s.dependsOn.filter((d) => !gone.has(d)) }));
  return { plan: [...kept, ...add], removed, added: add.map((s) => s.id) };
}

/** What the last result means for the plan. */
export interface Surprise {
  /** The result is what the plan assumed. */
  asExpected: boolean;
  /** The user added something to do. */
  newGoal: boolean;
  /** Code can't tell what the user wants. */
  ambiguous: boolean;
}

export type NextMove = "continue" | "replan" | "ask";

export function afterSurprise({ asExpected, newGoal, ambiguous }: Surprise): NextMove {
  if (ambiguous) return "ask";
  return !asExpected || newGoal ? "replan" : "continue";
}
